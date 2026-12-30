export type Group = { name: string; words: string[] };

/** Easiest first: this order sets each group's colour. */
export const groups: Group[] = [
	{
		name: 'Countries on the Mediterranean',
		words: ['GREECE', 'MOROCCO', 'ISRAEL', 'MONACO']
	},
	{
		name: 'Countries with shared names',
		words: ['KOREA', 'CONGO', 'SUDAN', 'GUINEA']
	},
	{
		name: 'Countries whose suffix means land/territory',
		words: ['POLAND', 'UZBEKISTAN', 'BANGLADESH', 'PAKISTAN']
	},
	{
		name: 'Countries created in 1966',
		words: ['BARBADOS', 'BOTSWANA', 'GUYANA', 'LESOTHO']
	}
];

/** The order the words are first shown in. */
export const startingOrder = [
	...['SUDAN', 'MOROCCO', 'BOTSWANA', 'PAKISTAN'],
	...['GUYANA', 'POLAND', 'GUINEA', 'ISRAEL'],
	...['MONACO', 'BANGLADESH', 'CONGO', 'BARBADOS'],
	...['UZBEKISTAN', 'LESOTHO', 'GREECE', 'KOREA']
];
