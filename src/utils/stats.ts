import fixtures from '~/data/fixtures.json';

const tested = fixtures.modules.filter(
	(m) => m.state === 'verified' || m.state === 'tested' || m.runsIn.length
);

/** the counts the pages quote, read from the synced fixtures so they never drift from the table */
export const FIGURES = {
	codebases: fixtures.fixtures.length,
	addons: fixtures.modules.length,
	tested: tested.length,
	verified: fixtures.modules.filter((m) => m.state === 'verified').length
};

/** a `$name` figure resolves to its live count; anything else is quoted as written */
export function figureOf(value: string): string {
	if (!value.startsWith('$')) return value;
	const n = FIGURES[value.slice(1) as keyof typeof FIGURES];
	return n === undefined ? value : n.toLocaleString('en-US');
}
