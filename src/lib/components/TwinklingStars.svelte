<script lang="ts">
	import { onMount } from 'svelte';

	export let starImage = './single_star.png';
	export let numberOfStars = 50;
	export let minSize = 10;
	export let maxSize = 30;
	export let twinkleSpeed = 2;

	type Star = {
		id: number;
		top: number;
		side: 'left' | 'right';
		offset: number; // 0 = screen edge, 1 = edge of the content
		size: number;
		duration: number;
		delay: number;
		intensity: number;
	};

	let stars: Star[] = [];

	onMount(() => {
		stars = Array.from({ length: numberOfStars }, (_, i) => ({
			id: i,
			top: Math.random() * 100,
			side: i % 2 ? 'left' : 'right',
			offset: Math.random(),
			size: Math.random() * (maxSize - minSize) + minSize,
			duration: twinkleSpeed + Math.random() * 2,
			delay: Math.random() * 3,
			intensity: Math.random() * 0.5 + 0.5
		}));
	});
</script>

<div class="twinkling-stars-container">
	{#each stars as star (star.id)}
		<div
			class="twinkling-star"
			style="
				top: {star.top}%;
				{star.side}: calc((var(--margin) - {star.size}px) * {star.offset});
				width: {star.size}px;
				height: {star.size}px;
				animation-duration: {star.duration}s;
				animation-delay: {star.delay}s;
				opacity: {star.intensity};
			"
		>
			<img src={starImage} alt="" />
		</div>
	{/each}
</div>

<style>
	.twinkling-stars-container {
		/* Space beside the content. Matches the max width + padding in +layout.svelte */
		--margin: calc(max(0px, (100% - 48rem) / 2) + 1.5rem);
		position: fixed;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
		/* keep the stars behind page content */
		z-index: 0;
		overflow: hidden;
	}

	@media (min-width: 80rem) {
		.twinkling-stars-container {
			--margin: calc(max(0px, (100% - 90rem) / 2) + 3.5rem);
		}
	}

	.twinkling-star {
		position: absolute;
		animation: twinkle ease-in-out infinite;
	}

	.twinkling-star img {
		width: 100%;
		height: 100%;
		object-fit: contain;
		filter: drop-shadow(0 0 4px rgba(255, 255, 255, 0.8));
	}

	/* Twinkling animation - fades in and out */
	@keyframes twinkle {
		0%,
		100% {
			opacity: 0.3;
			transform: scale(1);
			filter: drop-shadow(0 0 2px rgba(255, 255, 255, 0.5));
		}
		50% {
			opacity: 1;
			transform: scale(1.1);
			filter: drop-shadow(0 0 8px rgba(255, 255, 255, 1));
		}
	}

	/* Alternative: Pulse animation for a different effect */
	@keyframes pulse {
		0%,
		100% {
			opacity: 0.5;
			filter: brightness(0.8);
		}
		50% {
			opacity: 1;
			filter: brightness(1.2);
		}
	}

	/* Shimmer animation - more subtle */
	@keyframes shimmer {
		0%,
		100% {
			opacity: 0.6;
			filter: brightness(1);
		}
		25% {
			opacity: 0.8;
			filter: brightness(1.1);
		}
		75% {
			opacity: 0.9;
			filter: brightness(1.15);
		}
	}
</style>
