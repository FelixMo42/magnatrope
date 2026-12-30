import { today } from '#lib/games.ts';

export const load = () => ({ builtOn: today() });
