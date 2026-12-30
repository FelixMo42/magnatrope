<script lang="ts">
	import { onMount } from 'svelte';
	import { dev } from '$app/env';
	import { resolve } from '$app/paths';
	import { games, today } from '#lib/games.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	// Start from the build date to match the prerendered page, then use the
	// visitor's date, so a new game appears even before the daily rebuild.
	let visitorDate = $state<string>();
	onMount(() => (visitorDate = today()));

	const released = $derived(
		games.filter((game) => dev || game.date <= (visitorDate ?? data.builtOn))
	);

	// Dates have no time, so format in UTC to keep the day the same everywhere.
	const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' });
</script>

<svelte:head>
	<title>Magnatrope</title>
	<link rel="alternate" type="application/rss+xml" title="Magnatrope" href={resolve('/rss.xml')} />
</svelte:head>

<main>
	<header>
		<h1>Magnatrope</h1>
		<a class="rss" href={resolve('/rss.xml')} rel="external">
			<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
				<circle cx="3" cy="13" r="2" fill="currentColor" />
				<path
					d="M1 6.5A8.5 8.5 0 0 1 9.5 15M1 1.5A13.5 13.5 0 0 1 14.5 15"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
				/>
			</svg>
			RSS
		</a>
	</header>

	{#if released.length > 0}
		<ul>
			{#each released as game (game.path)}
				<li>
					<a class="card" href={resolve(game.path)}>
						<h2>{game.title}</h2>
						<time datetime={game.date}>{dateFormat.format(new Date(game.date))}</time>
					</a>
				</li>
			{/each}
		</ul>
	{:else}
		<p>No games yet.</p>
	{/if}
</main>

<style>
	main {
		max-width: 60rem;
		margin: 0 auto;
		padding: 3rem 1.25rem;
	}

	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		margin-bottom: 1.5rem;
		padding-bottom: 1.5rem;
		border-bottom: 1px solid var(--border);
	}

	h1 {
		margin: 0;
		font-family: var(--serif);
		font-size: clamp(2.25rem, 8vw, 3.5rem);
		line-height: 1.1;
	}

	p,
	time {
		color: var(--muted);
	}

	.rss {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.5rem 1rem;
		border: 1px solid var(--border);
		border-radius: 999px;
		color: inherit;
		font-size: 0.875rem;
		font-weight: 600;
		text-decoration: none;
	}

	ul {
		display: grid;
		gap: 1rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.card {
		display: block;
		padding: 1.5rem;
		border: 1px solid var(--border);
		border-radius: 1rem;
		color: inherit;
		text-decoration: none;
	}

	.rss:hover,
	.card:hover {
		border-color: currentColor;
	}

	h2 {
		margin: 0 0 0.25rem;
		font-family: var(--serif);
		font-size: 1.25rem;
		line-height: 1.3;
		overflow-wrap: anywhere;
	}

	time {
		font-size: 0.875rem;
	}
</style>
