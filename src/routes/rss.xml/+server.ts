import { resolve } from '$app/paths';
import { games, today } from '#lib/games.ts';
import type { RequestHandler } from './$types';

export const prerender = true;

const escape = (text: string) =>
	text.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]!);

export const GET: RequestHandler = ({ url }) => {
	const absolute = (path: string) => escape(new URL(path, url).href);

	const released = games.filter((game) => game.date <= today());
	const items = released.map((game) => {
		const link = absolute(resolve(game.path));
		return `
		<item>
			<title>${escape(game.title)}</title>
			<link>${link}</link>
			<guid>${link}</guid>
			<pubDate>${new Date(game.date).toUTCString()}</pubDate>
		</item>`;
	});

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
	<channel>
		<title>Magnatrope</title>
		<link>${absolute(resolve('/'))}</link>
		<description>Magnatrope</description>
		<atom:link href="${absolute(resolve('/rss.xml'))}" rel="self" type="application/rss+xml" />${items.join('')}
	</channel>
</rss>
`;

	return new Response(xml, { headers: { 'content-type': 'application/rss+xml' } });
};
