import { groups, startingOrder, type Group } from './puzzle.ts';

const STORAGE_KEY = 'magnatrope:2026-12-31';
const MAX_MISTAKES = 4;

export type Result = 'correct' | 'one-away' | 'wrong' | 'repeat';

const overlap = (a: string[], b: string[]) => a.filter((word) => b.includes(word)).length;
const groupFor = (guess: string[]) => groups.find((group) => overlap(group.words, guess) === 4);

const isGuess = (value: unknown): value is string[] =>
	Array.isArray(value) &&
	new Set(value).size === 4 &&
	value.every((word) => startingOrder.includes(word));

/** Everything about a playthrough follows from the guesses made so far. */
export class Play {
	guesses = $state<string[][]>([]);
	selected = $state<string[]>([]);
	order = $state([...startingOrder]);

	#solved = $derived(this.guesses.map(groupFor).filter((group) => group !== undefined));

	mistakesLeft = $derived(MAX_MISTAKES - (this.guesses.length - this.#solved.length));
	won = $derived(this.#solved.length === groups.length);
	lost = $derived(this.mistakesLeft <= 0);
	over = $derived(this.won || this.lost);

	/** Solved groups in the order found, then the rest if the game was lost. */
	shown: Group[] = $derived(
		this.lost
			? [...this.#solved, ...groups.filter((group) => !this.#solved.includes(group))]
			: this.#solved
	);
	remaining = $derived(
		this.order.filter((word) => !this.shown.some((group) => group.words.includes(word)))
	);

	toggle(word: string) {
		if (this.selected.includes(word)) {
			this.selected = this.selected.filter((other) => other !== word);
		} else if (this.selected.length < 4) {
			this.selected.push(word);
		}
	}

	clear() {
		this.selected = [];
	}

	shuffle() {
		const order = [...this.order];
		for (let i = order.length - 1; i > 0; i--) {
			const j = Math.floor(Math.random() * (i + 1));
			[order[i], order[j]] = [order[j], order[i]];
		}
		this.order = order;
	}

	submit(): Result | undefined {
		if (this.selected.length !== 4 || this.over) return;

		const guess = [...this.selected];
		if (this.guesses.some((past) => overlap(past, guess) === 4)) return 'repeat';

		this.guesses.push(guess);
		this.#save();

		if (groupFor(guess)) {
			this.clear();
			return 'correct';
		}
		if (this.over) this.clear();
		return groups.some((group) => overlap(group.words, guess) === 3) ? 'one-away' : 'wrong';
	}

	restart() {
		this.guesses = [];
		this.clear();
		this.shuffle();
		this.#save();
	}

	load() {
		try {
			const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
			if (Array.isArray(saved) && saved.every(isGuess)) this.guesses = saved;
		} catch {
			// Storage is blocked or unreadable: start fresh.
		}
	}

	#save() {
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(this.guesses));
		} catch {
			// Storage is blocked: the game still works, it just isn't remembered.
		}
	}
}
