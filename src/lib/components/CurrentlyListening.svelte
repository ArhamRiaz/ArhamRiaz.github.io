<script lang="ts">
	import { onMount, onDestroy } from 'svelte';

	// The Cloudflare Worker in /worker, which talks to Spotify
	const WORKER_URL = 'https://currently-listening.ntosee639.workers.dev/';

	const LASTFM_URL = 'https://www.last.fm/user/bangloo';

	type Track = {
		name: string;
		artist: string;
		albumArt: string;
		nowPlaying: boolean;
	};

	let track: Track | null = null;
	let error = false;
	let interval: ReturnType<typeof setInterval>;

	async function fetchTrack() {
		try {
			const res = await fetch(WORKER_URL);
			if (!res.ok) throw new Error(`Worker returned ${res.status}`);
			const data: { track: Track | null } = await res.json();
			if (!data.track) throw new Error('No recent tracks');

			track = data.track;
			error = false;
		} catch (e) {
			console.error('Failed to fetch latest track', e);
			error = true;
		}
	}

	onMount(() => {
		fetchTrack();
		// Re-fetch every 60 seconds so it stays live while the page is open
		interval = setInterval(fetchTrack, 60_000);
	});

	onDestroy(() => clearInterval(interval));
</script>

<div class="group w-40 xl:w-full">
	<p class="mb-3 text-xs text-stone-400 dark:text-zinc-500">
		Listening
		{#if track?.nowPlaying}
			<span
				class="ml-1 inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-green-400"
				title="Now playing"
			></span>
		{/if}
	</p>

	{#if track && !error}
		<a href={LASTFM_URL} target="_blank" rel="noopener noreferrer" class="block">
			<div
				class="overflow-hidden rounded-xl shadow-md transition-transform duration-300 group-hover:scale-105"
			>
				{#if track.albumArt}
					<img
						src={track.albumArt}
						alt="{track.name} by {track.artist}"
						class="w-full object-cover"
					/>
				{:else}
					<!-- Fallback if Spotify has no art (rare) -->
					<div
						class="flex h-40 w-full items-center justify-center rounded-xl bg-stone-200 dark:bg-zinc-800"
					>
						<span class="text-2xl">🎵</span>
					</div>
				{/if}
			</div>
			<p class="mt-2 truncate text-xs font-medium text-stone-700 dark:text-zinc-300">
				{track.name}
			</p>
			<p class="truncate text-xs text-stone-400 dark:text-zinc-500">{track.artist}</p>
		</a>
	{:else if error}
		<div
			class="flex h-40 w-full items-center justify-center rounded-xl bg-stone-200 dark:bg-zinc-800"
		>
			<span class="text-xs text-stone-400 dark:text-zinc-500">Unavailable</span>
		</div>
	{:else}
		<!-- Skeleton while loading -->
		<div class="h-40 w-full animate-pulse rounded-xl bg-stone-200 dark:bg-zinc-800"></div>
		<div class="mt-2 h-3 w-3/4 animate-pulse rounded bg-stone-200 dark:bg-zinc-800"></div>
		<div class="mt-1 h-3 w-1/2 animate-pulse rounded bg-stone-200 dark:bg-zinc-800"></div>
	{/if}
</div>
