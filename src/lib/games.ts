import type { PageRouteId } from '$app/types';

/** What each game exports by default from src/routes/games/<YYYY-MM-DD>/game.ts */
export type GameInfo = {
	title: string;
};

export type Game = GameInfo & {
	/** Release date, as YYYY-MM-DD. Comes from the folder name. */
	date: string;
	path: PageRouteId;
};

const modules = import.meta.glob<GameInfo>('/src/routes/games/*/game.ts', {
	eager: true,
	import: 'default'
});

/** Every game, newest first. */
export const games: Game[] = Object.entries(modules)
	.map(([file, info]) => {
		const date = file.split('/').at(-2)!;
		return { ...info, date, path: `/games/${date}` as PageRouteId };
	})
	.sort((a, b) => b.date.localeCompare(a.date));

/** Today's date where this code is running, as YYYY-MM-DD. */
export const today = () => new Date().toLocaleDateString('en-CA');
