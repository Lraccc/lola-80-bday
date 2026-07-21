/**
 * Minimal Microsoft Graph client for storing guest photos in the host's
 * OneDrive. Auth model: a one-time interactive consent produces a refresh
 * token (see scripts/get-onedrive-token.js); this module exchanges it for
 * short-lived access tokens and rotates the refresh token in memory.
 */

import { open } from 'node:fs/promises';
import { supabase } from './supabase.js';

const GRAPH = 'https://graph.microsoft.com/v1.0';
const SCOPE = 'https://graph.microsoft.com/Files.ReadWrite offline_access';

const clientId = process.env.MS_CLIENT_ID;
const clientSecret = process.env.MS_CLIENT_SECRET;
const tenant = process.env.MS_TENANT || 'common';
const FOLDER = process.env.ONEDRIVE_FOLDER || 'Lola 80th Photos';

// The env var only bootstraps the very first authorization; once a token is
// persisted to Supabase, that becomes the source of truth (see loadPersistedTokens).
let currentRefreshToken = process.env.MS_REFRESH_TOKEN;
let cached = { accessToken: null, expiresAt: 0 };
let folderReady = false;
let pendingRefresh = null;

export const onedriveConfigured = () =>
  Boolean(clientId && clientSecret && currentRefreshToken);

export const msAppConfigured = () => Boolean(clientId && clientSecret);

// Microsoft rotates the refresh token on every use, so we persist the latest
// one (plus the current access token) to a single Supabase row. This survives
// the free tier's frequent restarts — otherwise the process would fall back to
// the stale env var and force the host to re-run the consent flow each time.
const TOKEN_ROW_ID = 1;

async function loadPersistedTokens() {
  if (!supabase) return;
  const { data, error } = await supabase
    .from('onedrive_tokens')
    .select('refresh_token, access_token, expires_at')
    .eq('id', TOKEN_ROW_ID)
    .maybeSingle();
  if (error) {
    console.warn('[onedrive] could not read persisted token:', error.message);
    return;
  }
  if (data?.refresh_token) currentRefreshToken = data.refresh_token;
  if (data?.access_token && data.expires_at) {
    cached = { accessToken: data.access_token, expiresAt: Number(data.expires_at) };
  }
}

async function persistTokens() {
  if (!supabase) return;
  const { error } = await supabase.from('onedrive_tokens').upsert({
    id: TOKEN_ROW_ID,
    refresh_token: currentRefreshToken,
    access_token: cached.accessToken,
    expires_at: cached.expiresAt,
    updated_at: new Date().toISOString(),
  });
  if (error) console.warn('[onedrive] could not persist token:', error.message);
}

/** Swap in a freshly minted refresh token (e.g. from the consent callback). */
export async function setRefreshToken(token) {
  currentRefreshToken = token;
  cached = { accessToken: null, expiresAt: 0 };
  await persistTokens();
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

/**
 * Load any persisted token from Supabase before serving traffic so
 * onedriveConfigured() reflects reality, then warn if the account still isn't
 * connected. Call this once at startup.
 */
export async function initOneDrive() {
  await loadPersistedTokens();
  if (!onedriveConfigured()) {
    console.warn(
      '[onedrive] not connected — the photo wall and uploads return 503. Visit ' +
        '/auth/onedrive?key=<ADMIN_KEY> to authorize the OneDrive account.'
    );
  }
}

async function getAccessToken() {
  if (cached.accessToken && Date.now() < cached.expiresAt - 60000) {
    return cached.accessToken;
  }
  // Collapse concurrent callers (e.g. a photo wall firing many image redirects
  // at once) onto a single refresh, so we don't race Microsoft's token
  // rotation against itself and invalidate the token we just minted.
  if (!pendingRefresh) {
    pendingRefresh = refreshAccessToken().finally(() => {
      pendingRefresh = null;
    });
  }
  return pendingRefresh;
}

async function refreshAccessToken() {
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
  // Microsoft rotates refresh tokens; keep the newest and persist it so a
  // restart doesn't fall back to a now-invalid token.
  if (data.refresh_token) currentRefreshToken = data.refresh_token;
  await persistTokens();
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

// Must be a multiple of Graph's required 320 KiB alignment; 5 MiB (16×320KiB)
// keeps each request small enough to retry cheaply on a flaky connection.
const CHUNK_SIZE = 5 * 1024 * 1024;

/**
 * Uploads a large file (video greetings) via Microsoft Graph's resumable
 * upload session instead of the simple PUT-content endpoint used by
 * uploadToOneDrive(). The simple endpoint only supports files up to 250MB
 * and is fragile for big transfers sent in one shot from this free-tier
 * backend's limited memory/bandwidth — so this streams the file from disk
 * in 5MB chunks instead, retrying an individual chunk rather than the whole
 * upload if one fails.
 */
export async function uploadLargeFileToOneDrive(filePath, size, filename) {
  const token = await getAccessToken();
  await ensureFolder(token);

  const path = `${encodeURIComponent(FOLDER)}/${encodeURIComponent(filename)}`;
  const sessionRes = await fetch(
    `${GRAPH}/me/drive/root:/${path}:/createUploadSession`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ item: { '@microsoft.graph.conflictBehavior': 'rename' } }),
    }
  );
  const session = await sessionRes.json();
  if (!sessionRes.ok || !session.uploadUrl) {
    throw new Error(
      `could not start upload session: ${session.error?.message || sessionRes.status}`
    );
  }

  const fh = await open(filePath, 'r');
  try {
    for (let start = 0; start < size; start += CHUNK_SIZE) {
      const end = Math.min(start + CHUNK_SIZE, size) - 1;
      const chunk = Buffer.alloc(end - start + 1);
      await fh.read(chunk, 0, chunk.length, start);

      const chunkRes = await putChunkWithRetry(session.uploadUrl, chunk, start, end, size);
      if (chunkRes.status === 200 || chunkRes.status === 201) {
        const data = await chunkRes.json();
        return data.id;
      }
      if (chunkRes.status !== 202) {
        const data = await chunkRes.json().catch(() => ({}));
        throw new Error(`chunk upload failed: ${data.error?.message || chunkRes.status}`);
      }
    }
    throw new Error('upload session ended without a completed file');
  } finally {
    await fh.close();
  }
}

// Graph's own guidance for a failed/interrupted chunk is to just retry the
// same byte range rather than restart the whole upload from byte zero.
async function putChunkWithRetry(uploadUrl, chunk, start, end, total, attempts = 3) {
  let lastErr;
  for (let i = 0; i < attempts; i++) {
    try {
      const res = await fetch(uploadUrl, {
        method: 'PUT',
        headers: {
          'Content-Length': String(chunk.length),
          'Content-Range': `bytes ${start}-${end}/${total}`,
        },
        body: chunk,
      });
      if (res.status < 500) return res;
      lastErr = new Error(`server error ${res.status}`);
    } catch (err) {
      lastErr = err;
    }
    await new Promise((resolve) => setTimeout(resolve, 1000 * (i + 1)));
  }
  throw lastErr;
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
