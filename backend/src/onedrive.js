/**
 * Minimal Microsoft Graph client for storing guest photos in the host's
 * OneDrive. Auth model: a one-time interactive consent produces a refresh
 * token (see scripts/get-onedrive-token.js); this module exchanges it for
 * short-lived access tokens and rotates the refresh token in memory.
 */

const GRAPH = 'https://graph.microsoft.com/v1.0';
const SCOPE = 'https://graph.microsoft.com/Files.ReadWrite offline_access';

const clientId = process.env.MS_CLIENT_ID;
const clientSecret = process.env.MS_CLIENT_SECRET;
const tenant = process.env.MS_TENANT || 'common';
const FOLDER = process.env.ONEDRIVE_FOLDER || 'Lola 80th Photos';

let currentRefreshToken = process.env.MS_REFRESH_TOKEN;
let cached = { accessToken: null, expiresAt: 0 };
let folderReady = false;

export const onedriveConfigured = () =>
  Boolean(clientId && clientSecret && currentRefreshToken);

export const msAppConfigured = () => Boolean(clientId && clientSecret);

/** Swap in a freshly minted refresh token (e.g. from the consent callback). */
export function setRefreshToken(token) {
  currentRefreshToken = token;
  cached = { accessToken: null, expiresAt: 0 };
}

const CONSENT_SCOPE = 'offline_access Files.ReadWrite';

/** Microsoft sign-in URL for the one-time OneDrive consent flow. */
export function buildConsentUrl(redirectUri, state) {
  const params = new URLSearchParams({
    client_id: clientId,
    response_type: 'code',
    response_mode: 'query',
    redirect_uri: redirectUri,
    scope: CONSENT_SCOPE,
    prompt: 'consent',
    state,
  });
  return `https://login.microsoftonline.com/${tenant}/oauth2/v2.0/authorize?${params}`;
}

/** Exchange an auth code for a refresh token. */
export async function exchangeCode(code, redirectUri) {
  const res = await fetch(
    `https://login.microsoftonline.com/${tenant}/oauth2/v2.0/token`,
    {
      method: 'POST',
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        grant_type: 'authorization_code',
        code,
        redirect_uri: redirectUri,
        scope: CONSENT_SCOPE,
      }),
    }
  );
  const data = await res.json();
  if (!res.ok || !data.refresh_token) {
    throw new Error(data.error_description || 'code exchange failed');
  }
  return data.refresh_token;
}

if (!onedriveConfigured()) {
  console.warn(
    '[onedrive] MS_CLIENT_ID / MS_CLIENT_SECRET / MS_REFRESH_TOKEN are not all ' +
      'set — photo upload and the photo wall will return 503 until they are.'
  );
}

async function getAccessToken() {
  if (cached.accessToken && Date.now() < cached.expiresAt - 60000) {
    return cached.accessToken;
  }

  const res = await fetch(
    `https://login.microsoftonline.com/${tenant}/oauth2/v2.0/token`,
    {
      method: 'POST',
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        grant_type: 'refresh_token',
        refresh_token: currentRefreshToken,
        scope: SCOPE,
      }),
    }
  );
  const data = await res.json();
  if (!res.ok) {
    throw new Error(
      `token refresh failed: ${data.error_description || data.error || res.status}`
    );
  }

  cached = {
    accessToken: data.access_token,
    expiresAt: Date.now() + data.expires_in * 1000,
  };
  // Microsoft rotates refresh tokens; keep the newest for this process's life.
  if (data.refresh_token) currentRefreshToken = data.refresh_token;
  return cached.accessToken;
}

async function ensureFolder(token) {
  if (folderReady) return;
  const res = await fetch(`${GRAPH}/me/drive/root/children`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name: FOLDER,
      folder: {},
      '@microsoft.graph.conflictBehavior': 'fail',
    }),
  });
  // 201 = created, 409 = already exists — both fine.
  if (res.ok || res.status === 409) {
    folderReady = true;
    return;
  }
  const data = await res.json().catch(() => ({}));
  throw new Error(`could not create folder: ${data.error?.message || res.status}`);
}

/** Upload a photo buffer; returns the OneDrive item id. */
export async function uploadToOneDrive(buffer, filename, contentType) {
  const token = await getAccessToken();
  await ensureFolder(token);

  const path = `${encodeURIComponent(FOLDER)}/${encodeURIComponent(filename)}`;
  const res = await fetch(
    `${GRAPH}/me/drive/root:/${path}:/content?@microsoft.graph.conflictBehavior=rename`,
    {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': contentType },
      body: buffer,
    }
  );
  const data = await res.json();
  if (!res.ok) {
    throw new Error(`upload failed: ${data.error?.message || res.status}`);
  }
  return data.id;
}

/** Short-lived (≈1h) direct download URL for an item — used for redirects. */
export async function getDownloadUrl(itemId) {
  const token = await getAccessToken();
  const res = await fetch(`${GRAPH}/me/drive/items/${itemId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(`item lookup failed: ${data.error?.message || res.status}`);
  }
  const url = data['@microsoft.graph.downloadUrl'];
  if (!url) throw new Error('item has no download URL');
  return url;
}

/** Best-effort cleanup when the metadata insert fails after an upload. */
export async function deleteFromOneDrive(itemId) {
  try {
    const token = await getAccessToken();
    await fetch(`${GRAPH}/me/drive/items/${itemId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
  } catch (err) {
    console.warn('[onedrive:cleanup]', err.message);
  }
}
