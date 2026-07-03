/**
 * One-time helper: obtains the OneDrive refresh token for the photo wall.
 *
 * Usage (from the backend/ folder, with MS_CLIENT_ID and MS_CLIENT_SECRET
 * already set in .env):
 *
 *   node scripts/get-onedrive-token.js
 *
 * It prints a Microsoft sign-in URL — open it, sign in with the OneDrive
 * account that should receive the photos, and approve. The script catches
 * the redirect on http://localhost:5555/callback, exchanges the code, and
 * writes MS_REFRESH_TOKEN into .env automatically.
 */

import 'dotenv/config';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const clientId = process.env.MS_CLIENT_ID;
const clientSecret = process.env.MS_CLIENT_SECRET;
const tenant = process.env.MS_TENANT || 'common';

if (!clientId || !clientSecret) {
  console.error('Set MS_CLIENT_ID and MS_CLIENT_SECRET in backend/.env first.');
  process.exit(1);
}

const PORT = 5555;
const REDIRECT_URI = `http://localhost:${PORT}/callback`;
const SCOPE = 'offline_access Files.ReadWrite';

const authUrl =
  `https://login.microsoftonline.com/${tenant}/oauth2/v2.0/authorize` +
  `?client_id=${encodeURIComponent(clientId)}` +
  `&response_type=code&response_mode=query` +
  `&redirect_uri=${encodeURIComponent(REDIRECT_URI)}` +
  `&scope=${encodeURIComponent(SCOPE)}` +
  `&prompt=consent`;

const envPath = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  '.env'
);

function saveRefreshToken(token) {
  let env = fs.existsSync(envPath) ? fs.readFileSync(envPath, 'utf8') : '';
  if (/^MS_REFRESH_TOKEN=.*$/m.test(env)) {
    env = env.replace(/^MS_REFRESH_TOKEN=.*$/m, `MS_REFRESH_TOKEN=${token}`);
  } else {
    env += `${env.endsWith('\n') || env === '' ? '' : '\n'}MS_REFRESH_TOKEN=${token}\n`;
  }
  fs.writeFileSync(envPath, env);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, REDIRECT_URI);
  if (url.pathname !== '/callback') {
    res.writeHead(404).end();
    return;
  }

  const code = url.searchParams.get('code');
  if (!code) {
    res.writeHead(400, { 'Content-Type': 'text/plain' });
    res.end(`Sign-in failed: ${url.searchParams.get('error_description') || 'no code returned'}`);
    return;
  }

  try {
    const tokenRes = await fetch(
      `https://login.microsoftonline.com/${tenant}/oauth2/v2.0/token`,
      {
        method: 'POST',
        body: new URLSearchParams({
          client_id: clientId,
          client_secret: clientSecret,
          grant_type: 'authorization_code',
          code,
          redirect_uri: REDIRECT_URI,
          scope: SCOPE,
        }),
      }
    );
    const data = await tokenRes.json();
    if (!tokenRes.ok || !data.refresh_token) {
      throw new Error(data.error_description || 'no refresh token returned');
    }

    saveRefreshToken(data.refresh_token);
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(
      '<h2 style="font-family:sans-serif">✅ All set!</h2>' +
        '<p style="font-family:sans-serif">MS_REFRESH_TOKEN was saved to backend/.env — you can close this tab.</p>'
    );
    console.log('\n✅ Refresh token saved to backend/.env (MS_REFRESH_TOKEN).');
    console.log('   Remember to add the same value to the Render env vars.');
  } catch (err) {
    res.writeHead(500, { 'Content-Type': 'text/plain' });
    res.end(`Token exchange failed: ${err.message}`);
    console.error('\n❌ Token exchange failed:', err.message);
  } finally {
    server.close();
    setTimeout(() => process.exit(0), 200);
  }
});

server.listen(PORT, () => {
  console.log('\n1. Open this URL in your browser:');
  console.log(`\n${authUrl}\n`);
  console.log('2. Sign in with the Microsoft account whose OneDrive should store the photos.');
  console.log('3. Approve the permissions — this window will finish the rest.\n');
});
