// Logs in to Spotify and saves the credentials as Cloudflare Worker secrets.
// Run from the worker folder with `node login.mjs`, and again every 6 months.

import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { createServer } from 'node:http';
import { createInterface } from 'node:readline/promises';
import { fileURLToPath } from 'node:url';

const REDIRECT_URI = 'http://127.0.0.1:8888/callback';

const rl = createInterface({ input: process.stdin, output: process.stdout });
const clientId = (await rl.question('Spotify Client ID: ')).trim();
const clientSecret = (await rl.question('Spotify Client Secret: ')).trim();
rl.close();

const state = randomBytes(16).toString('hex');
const authUrl = `https://accounts.spotify.com/authorize?${new URLSearchParams({
	client_id: clientId,
	response_type: 'code',
	redirect_uri: REDIRECT_URI,
	scope: 'user-read-currently-playing user-read-recently-played',
	state
})}`;

const code = await new Promise((resolve, reject) => {
	const server = createServer((req, res) => {
		const url = new URL(req.url, REDIRECT_URI);
		if (url.pathname !== '/callback' || url.searchParams.get('state') !== state) {
			res.writeHead(404).end();
			return;
		}
		res.setHeader('Connection', 'close');
		res.end('Done. You can close this tab and go back to the terminal.');
		server.close();
		const result = url.searchParams.get('code');
		if (result) resolve(result);
		else reject(new Error(`Spotify login failed: ${url.searchParams.get('error')}`));
	});
	server.on('error', reject);
	server.listen(8888, '127.0.0.1', () => {
		console.log(`\nOpen this link in your browser and approve access:\n\n${authUrl}\n`);
	});
});

const res = await fetch('https://accounts.spotify.com/api/token', {
	method: 'POST',
	headers: {
		Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`,
		'Content-Type': 'application/x-www-form-urlencoded'
	},
	body: new URLSearchParams({ grant_type: 'authorization_code', code, redirect_uri: REDIRECT_URI })
});
const data = await res.json();
if (!res.ok) throw new Error(`Spotify login failed: ${data.error_description ?? data.error}`);

console.log('Logged in. Saving the credentials to Cloudflare...');
const saved = spawnSync('npx wrangler secret bulk', {
	cwd: fileURLToPath(new URL('.', import.meta.url)),
	shell: true,
	input: JSON.stringify({
		SPOTIFY_CLIENT_ID: clientId,
		SPOTIFY_CLIENT_SECRET: clientSecret,
		SPOTIFY_REFRESH_TOKEN: data.refresh_token
	}),
	stdio: ['pipe', 'inherit', 'inherit']
});
if (saved.status !== 0) throw new Error('Could not save the secrets to Cloudflare (see above).');

const expires = new Date();
expires.setMonth(expires.getMonth() + 6);
console.log(`\nAll set. Run this again before ${expires.toDateString()}.`);
