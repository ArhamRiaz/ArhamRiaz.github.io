<script lang="ts">
	import ExperienceTimeline from '$lib/components/experience/ExperienceTimeline.svelte';
	import { experiences } from '$lib/components/experience/Experience';
	import CurrentlyListening from '$lib/components/CurrentlyListening.svelte';
	import FadeUp from '$lib/components/FadeUp.svelte';
	import { onMount } from 'svelte';
	import Projects from '$lib/components/projects/Projects.svelte';

	// Hero word-by-word animation
	const heroWords = ['Hi,', "I'm", 'Arham', '!!!'];
	let visibleWords = $state<boolean[]>(heroWords.map(() => false));
	let subtitleVisible = $state(false);
	let bioVisible = $state(false);

	onMount(() => {
		heroWords.forEach((_, i) => {
			setTimeout(
				() => {
					visibleWords[i] = true;
				},
				200 + i * 160
			);
		});
		setTimeout(
			() => {
				subtitleVisible = true;
			},
			200 + heroWords.length * 160 + 50
		);
		setTimeout(
			() => {
				bioVisible = true;
			},
			200 + heroWords.length * 160 + 150
		);
	});
</script>

<svelte:head>
	<title>Arham Riaz</title>
	<meta name="description" content="Software developer." />
</svelte:head>

<!-- Stacked by default. On wide (xl) screens: three columns, where the first two stay
     in place while the page scrolls through the projects -->
<div class="xl:grid xl:grid-cols-3 xl:gap-10 2xl:gap-14">
	<div
		class="min-w-0 xl:sticky xl:top-24 xl:-mx-3 xl:max-h-[calc(100vh-6rem)] xl:self-start xl:overflow-y-auto xl:px-3 xl:pt-4 xl:[scrollbar-width:none]"
	>
		<!-- ── Hero ── -->
		<section id="about" class="pt-16 pb-16 xl:pt-0 xl:pb-10">
			<div class="mb-6 flex flex-wrap items-baseline gap-x-4 gap-y-0 xl:gap-x-3">
				{#each heroWords as word, i}
					<span
						class="hero-word font-display text-6xl tracking-tight text-stone-900 md:text-6xl xl:text-[2.75rem] 2xl:text-5xl dark:text-zinc-50"
						class:visible={visibleWords[i]}
					>
						{word}
					</span>
				{/each}
			</div>

			<p
				class="subtitle mb-8 text-base font-medium tracking-widest text-stone-400 uppercase dark:text-zinc-500"
				class:visible={subtitleVisible}
			>
				Software Developer
			</p>

			<div class="bio max-w-xl space-y-4" class:visible={bioVisible}>
				<p class="text-lg leading-relaxed text-stone-600 xl:text-base dark:text-zinc-400">
					I'm a software developer just starting out my career, eager to explore more of the tech
					world and excited to expand my skills. I enjoy spending most of my time building projects
					that answer a question or need that I or others have, and that are functional and fun.
				</p>
				<p class="text-lg leading-relaxed text-stone-600 xl:text-base dark:text-zinc-400">
					My hobbies include: rock climbing, film, the NBA, reading manga and playing video games.
					Feel free to get in contact with me to talk about anything :)
				</p>
			</div>
		</section>

		<!-- ── Currently LAST PLAYED SONG ── -->
		<FadeUp delay={550}>
			<section id="currently" class="pb-16 xl:pb-6">
				<p
					class="mb-8 text-xl font-semibold tracking-widest text-stone-400 uppercase dark:text-zinc-500"
				>
					Currently
				</p>
				<div class="flex flex-wrap gap-6 xl:grid xl:grid-cols-3 xl:gap-4">
					<div class="group w-40 xl:w-full">
						<p class="mb-3 text-xs text-stone-400 dark:text-zinc-500">Playing</p>
						<div
							class="overflow-hidden rounded-xl shadow-md transition-transform duration-300 group-hover:scale-105"
						>
							<img src="./ds3.jpg" alt="Dark Souls III" class="w-full object-cover" />
						</div>
					</div>
					<div class="group w-40 xl:w-full">
						<p class="mb-3 text-xs text-stone-400 dark:text-zinc-500">Reading</p>
						<div
							class="overflow-hidden rounded-xl shadow-md transition-transform duration-300 group-hover:scale-105"
						>
							<img
								src="./malcolm-x-bio.jpg"
								alt="The Autobiography of Malcolm X"
								class="w-full object-cover"
							/>
						</div>
					</div>
					<CurrentlyListening></CurrentlyListening>
				</div>
			</section>
		</FadeUp>
	</div>

	<div
		class="min-w-0 xl:sticky xl:top-24 xl:-mx-3 xl:max-h-[calc(100vh-6rem)] xl:self-start xl:overflow-y-auto xl:px-3 xl:pt-4 xl:[scrollbar-width:none]"
	>
		<FadeUp delay={160}>
			<section id="experience" class="pb-16">
				<p
					class="mb-8 text-xl font-semibold tracking-widest text-stone-400 uppercase dark:text-zinc-500"
				>
					Work Experience
				</p>
				<ExperienceTimeline {experiences} />
			</section>
		</FadeUp>
	</div>

	<div class="min-w-0 xl:pt-4">
		<Projects></Projects>

		<!-- ── Footer ── (inside this column so the pinned columns stay put at the page bottom) -->
		<footer class="border-t border-stone-200 py-12 dark:border-zinc-800">
			<p class="text-xs text-stone-400 dark:text-zinc-600">
				Built with SvelteKit, TailwindCSS and my iPad
			</p>
		</footer>
	</div>
</div>

<style>
	.hero-word {
		opacity: 0;
		transform: translateY(24px);
		transition:
			opacity 0.55s cubic-bezier(0.22, 1, 0.36, 1),
			transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);
	}
	.hero-word.visible {
		opacity: 1;
		transform: translateY(0);
	}

	.subtitle {
		opacity: 0;
		transform: translateY(12px);
		transition:
			opacity 0.5s ease 0s,
			transform 0.5s ease 0s;
	}
	.subtitle.visible {
		opacity: 1;
		transform: translateY(0);
	}

	.bio {
		opacity: 0;
		transform: translateY(12px);
		transition:
			opacity 0.5s ease 0s,
			transform 0.5s ease 0s;
	}
	.bio.visible {
		opacity: 1;
		transform: translateY(0);
	}
</style>
