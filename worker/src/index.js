// Returns the track currently (or most recently) played on Spotify.
// Secrets, set by login.mjs: SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET, SPOTIFY_REFRESH_TOKEN

const PLAYER_URL = 'https://api.spotify.com/v1/me/player';
const CACHE_MS = 30_000;

// These live as long as the Worker instance does, which limits calls to Spotify
let accessToken = { value: '', expiresAt: 0 };
let cached = { track: null, expiresAt: 0 };

async function getAccessToken(env) {
	if (Date.now() < accessToken.expiresAt) return accessToken.value;

	const res = await fetch('https://accounts.spotify.com/api/token', {
		method: 'POST',
		headers: {
			Authorization: `Basic ${btoa(`${env.SPOTIFY_CLIENT_ID}:${env.SPOTIFY_CLIENT_SECRET}`)}`,
			'Content-Type': 'application/x-www-form-urlencoded'
		},
		body: new URLSearchParams({
			grant_type: 'refresh_token',
			refresh_token: env.SPOTIFY_REFRESH_TOKEN
		})
	});
	const data = await res.json();
	if (!res.ok) {
		// invalid_grant means the 6-month login has expired: run login.mjs again
		throw new Error(`Spotify token refresh failed: ${data.error}`);
	}

	// Renew a minute early so a token never expires mid-request
	accessToken = {
		value: data.access_token,
		expiresAt: Date.now() + (data.expires_in - 60) * 1000
	};
	return accessToken.value;
}

async function callPlayer(path, token) {
	const res = await fetch(`${PLAYER_URL}/${path}`, {
		headers: { Authorization: `Bearer ${token}` }
	});
	if (res.status === 204) return null; // Nothing is playing
	if (!res.ok) throw new Error(`Spotify ${path} returned ${res.status}`);
	return res.json();
}

async function getTrack(env) {
	const token = await getAccessToken(env);

	const current = await callPlayer('currently-playing', token);
	let item = current?.item; // Empty for ads and podcasts
	const nowPlaying = Boolean(item && current.is_playing);

	if (!item) {
		const recent = await callPlayer('recently-played?limit=1', token);
		item = recent?.items?.[0]?.track;
	}
	if (!item) return null;

	return {
		name: item.name,
		artist: item.artists.map((a) => a.name).join(', '),
		albumArt: item.album?.images?.[0]?.url ?? '',
		url: item.external_urls?.spotify ?? 'https://open.spotify.com',
		nowPlaying
	};
}

function json(body, status = 200) {
	return Response.json(body, {
		status,
		headers: { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' }
	});
}

export default {
	async fetch(request, env) {
		if (request.method !== 'GET') return json({ error: 'Method not allowed' }, 405);

		try {
			if (Date.now() >= cached.expiresAt) {
				cached = { track: await getTrack(env), expiresAt: Date.now() + CACHE_MS };
			}
			return json({ track: cached.track });
		} catch (e) {
			console.error(e);
			return json({ error: 'Could not reach Spotify' }, 502);
		}
	}
};
