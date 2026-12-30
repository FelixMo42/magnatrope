<script lang="ts">
	import { onMount } from 'svelte';
	import { flip } from 'svelte/animate';
	import { prefersReducedMotion } from 'svelte/motion';
	import { scale } from 'svelte/transition';
	import { resolve } from '$app/paths';
	import info from './game.ts';
	import { Play, type Result } from './play.svelte.ts';
	import { groups } from './puzzle.ts';

	const messages: Record<Result, string> = {
		correct: 'Correct!',
		'one-away': 'One away…',
		wrong: 'Not a group',
		repeat: 'Already guessed'
	};

	const play = new Play();
	let message = $state('');
	let shaking = $state(false);

	const duration = $derived(prefersReducedMotion.current ? 0 : 350);

	// Saved progress only exists in the browser, not in the prerendered page.
	onMount(() => play.load());

	function toggle(word: string) {
		message = '';
		play.toggle(word);
	}

	function submit() {
		const result = play.submit();
		if (!result) return;
		message = messages[result];
		shaking = result !== 'correct' && !play.over;
	}

	function restart() {
		message = '';
		play.restart();
	}
</script>

<svelte:head>
	<title>{info.title} · Magnatrope</title>
</svelte:head>

<main>
	<a class="home" href={resolve('/')}>← All games</a>
	<h1>{info.title}</h1>
	<p>Find four groups of four.</p>

	<div class="board">
		{#each play.shown as group (group.name)}
			<section
				class="group"
				style:background="var(--group-{groups.indexOf(group)})"
				in:scale={{ duration, start: 0.9 }}
				animate:flip={{ duration }}
			>
				<h2>{group.name}</h2>
				<p>{group.words.join(', ')}</p>
			</section>
		{/each}

		{#each play.remaining as word (word)}
			<button
				class={['tile', shaking && play.selected.includes(word) && 'shake']}
				aria-pressed={play.selected.includes(word)}
				onclick={() => toggle(word)}
				onanimationend={() => (shaking = false)}
				animate:flip={{ duration }}
			>
				{word}
			</button>
		{/each}
	</div>

	<p class="message" role="status">
		{#if play.won}
			You got it!
		{:else if play.lost}
			Out of guesses
		{:else}
			{message}
		{/if}
	</p>

	{#if play.over}
		<div class="controls">
			<button onclick={restart}>Play again</button>
		</div>
	{:else}
		<p class="mistakes">
			Mistakes left: <strong>{play.mistakesLeft}</strong>
		</p>
		<div class="controls">
			<button onclick={() => play.shuffle()}>Shuffle</button>
			<button onclick={() => play.clear()} disabled={play.selected.length === 0}>Clear</button>
			<button class="submit" onclick={submit} disabled={play.selected.length !== 4}>Submit</button>
		</div>
	{/if}
</main>

<style>
	main {
		--tile: light-dark(#efefe6, #2c2c2e);
		--group-0: #f9df6d;
		--group-1: #a0c35a;
		--group-2: #b0c4ef;
		--group-3: #cd93cf;

		max-width: 40rem;
		margin: 0 auto;
		padding: 1.5rem 0.75rem 3rem;
		text-align: center;
	}

	.home {
		display: block;
		color: var(--muted);
		text-align: left;
		text-decoration: none;
	}

	h1 {
		margin: 1rem 0 0;
		font-family: var(--serif);
		font-size: 2.25rem;
		line-height: 1.2;
	}

	main > p {
		margin: 0.5rem 0 1rem;
	}

	.board {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		grid-auto-rows: 5rem;
		gap: 0.5rem;
	}

	.group {
		grid-column: 1 / -1;
		display: flex;
		flex-direction: column;
		justify-content: center;
		border-radius: 0.5rem;
		color: #121212;
	}

	.group h2,
	.group p {
		margin: 0;
		font-size: clamp(0.75rem, 3.6vw, 1rem);
	}

	button {
		border: 1px solid var(--text);
		border-radius: 999px;
		padding: 0.75rem 1.25rem;
		background: transparent;
		color: inherit;
		font: inherit;
		font-weight: 600;
		cursor: pointer;
		touch-action: manipulation;
	}

	button:disabled {
		opacity: 0.4;
		cursor: default;
	}

	.tile {
		padding: 0;
		border: 0;
		border-radius: 0.5rem;
		background: var(--tile);
		font-size: clamp(0.5rem, 2.7vw, 1rem);
		font-weight: 700;
		user-select: none;
	}

	.tile[aria-pressed='true'],
	.submit:enabled {
		background: var(--text);
		color: var(--bg);
	}

	main > .message {
		min-height: 1.5rem;
		font-weight: 600;
	}

	.controls {
		display: flex;
		justify-content: center;
		gap: 0.5rem;
	}

	/* Moves with left, because the flip animation already uses transform. */
	.shake {
		position: relative;
		animation: shake 0.35s;
	}

	@keyframes shake {
		25%,
		75% {
			left: -0.3rem;
		}
		50% {
			left: 0.3rem;
		}
	}
</style>
