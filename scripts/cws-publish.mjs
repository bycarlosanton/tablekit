// Uploads a zip to the Chrome Web Store (API v2) and submits it for review.
// Env: CWS_CLIENT_ID, CWS_CLIENT_SECRET, CWS_REFRESH_TOKEN, CWS_PUBLISHER_ID, CWS_EXTENSION_ID
import { readFileSync } from 'node:fs';

const env = (k) => {
  const v = process.env[k];
  if (!v) throw new Error(`missing ${k}`);
  return v;
};
const zipPath = process.argv[2];
if (!zipPath) throw new Error('usage: node scripts/cws-publish.mjs <zip>');

const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({
    client_id: env('CWS_CLIENT_ID'),
    client_secret: env('CWS_CLIENT_SECRET'),
    refresh_token: env('CWS_REFRESH_TOKEN'),
    grant_type: 'refresh_token',
  }),
});
const token = await tokenRes.json();
if (!token.access_token) {
  console.error('Could not get an access token. If the refresh token stopped working, create a new one (MAINTENANCE.md).', token.error);
  process.exit(1);
}
const auth = { Authorization: `Bearer ${token.access_token}` };
const item = `publishers/${env('CWS_PUBLISHER_ID')}/items/${env('CWS_EXTENSION_ID')}`;

const up = await fetch(`https://chromewebstore.googleapis.com/upload/v2/${item}:upload`, {
  method: 'POST',
  headers: { ...auth, 'Content-Type': 'application/zip' },
  body: readFileSync(zipPath),
});
const upJson = await up.json().catch(() => ({}));
console.log('upload:', up.status, JSON.stringify(upJson));
if (!up.ok) process.exit(1);

// Uploads can be processed asynchronously; wait until the item is ready.
for (let i = 0; i < 20; i++) {
  const st = await fetch(`https://chromewebstore.googleapis.com/v2/${item}:fetchStatus`, { headers: auth });
  const stJson = await st.json().catch(() => ({}));
  const state = JSON.stringify(stJson);
  if (!/IN_PROGRESS/.test(state)) break;
  await new Promise((r) => setTimeout(r, 5000));
}

const pub = await fetch(`https://chromewebstore.googleapis.com/v2/${item}:publish`, {
  method: 'POST',
  headers: { ...auth, 'Content-Type': 'application/json' },
  body: '{}',
});
const pubJson = await pub.json().catch(() => ({}));
console.log('publish:', pub.status, JSON.stringify(pubJson));
if (!pub.ok) process.exit(1);
console.log('Submitted for review.');
