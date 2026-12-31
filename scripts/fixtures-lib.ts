/** a fixture row as the snapshot keeps it; certification is read from the CDN and never stored here */
export type FixtureRow = {
	id: string;
	repo: string;
	sha: string;
	state: string;
	total: number;
	passed?: number;
	/** the rows that passed */
	tested?: string[];
};

/** the parts of a module row the headline counts read */
export type ModuleRow = { state: string; runsIn: string[] };

/** a snapshot as `fixtures.json` holds it */
export type Snapshot = { modules: ModuleRow[]; fixtures: FixtureRow[] };

/**
 * A fixture that reached Verified keeps it: a run that passed once is not undone by a later snapshot
 * that no longer lists it.
 */
export function keepTier<T extends FixtureRow>(next: T[], before: FixtureRow[]): T[] {
	const verified = new Set(before.filter((f) => f.state === 'verified').map((f) => f.id));
	return next.map((f) =>
		verified.has(f.id) && f.state !== 'verified' ? { ...f, state: 'verified' } : f
	);
}

/**
 * Where an add-on's own page lives: drupal.org for a Drupal project, the WordPress plugin directory,
 * the Joomla Extensions Directory listing, or a custom module's repository. A package from another
 * vendor goes to Packagist. A Joomla add-on needs the listing URL, because its slug is not its name.
 */
export function addonLink(input: {
	cms: string;
	name: string;
	custom?: boolean;
	repo?: string;
	listing?: string;
}): string {
	if (input.custom) {
		if (!input.repo) throw new Error(`custom add-on ${input.name} has no repository`);
		return input.repo;
	}
	if (input.cms === 'wordpress') return `https://wordpress.org/plugins/${input.name}/`;
	if (input.cms === 'joomla') {
		if (!input.listing?.startsWith('https://extensions.joomla.org/')) {
			throw new Error(`Joomla add-on ${input.name} has no Joomla Extensions Directory listing`);
		}
		return input.listing;
	}
	if (input.cms !== 'drupal') throw new Error(`no link rule for CMS ${input.cms}`);
	return input.name.includes('/') && !input.name.startsWith('drupal/')
		? `https://packagist.org/packages/${input.name}`
		: `https://www.drupal.org/project/${input.name.replace(/^drupal\//, '')}`;
}

/** one module's record from the anachron module lane */
export type AnachronRecord = {
	project: string;
	era: number;
	tag: string;
	outcome: string;
	modules: string[];
	checks: string[];
	run: string;
};

/** the module row for one record of the anachron module lane, or null when the module did not pass */
export function anachronModuleRow(rec: AnachronRecord) {
	if (!rec.outcome.startsWith('pass')) return null;
	const asserted = rec.outcome === 'pass, module path asserted';
	const date = /(\d{4}-\d{2}-\d{2})/.exec(rec.run)?.[1];
	if (!date) throw new Error(`record for ${rec.project} has no run date: ${rec.run}`);
	const needs = rec.modules.filter((m) => m !== rec.project).map((m) => `\`${m}\``);
	const withNeeds = needs.length ? ` with ${needs.join(', ')}` : '';
	const lead = `Written for Drupal ${rec.era} (${rec.tag}) and run through anachron on Drupal 11.`;
	const note = asserted
		? `${lead} Enabled${withNeeds} on a local Drupflare site, and \`${rec.checks[0]}\` answered 200. Local run, ${date}, n=1. Not asserted: anything else the module does.`
		: `${lead} Enabled${withNeeds} on a local Drupflare site without error and the site rendered. Local run, ${date}, n=1. No route of its own was checked.`;
	return {
		name: rec.project,
		package: rec.era === 7 ? `drupal/${rec.project} ${rec.tag}` : `drupal/${rec.project}`,
		cms: 'drupal',
		state: 'verified',
		verified: note,
		shipping: false,
		custom: false,
		anachron: true,
		link: addonLink({ cms: 'drupal', name: rec.project })
	};
}

/** an old WordPress or Joomla add-on that a Drupflare site ran through anachron */
export function anachronExtensionRow(rec: {
	name: string;
	cms: string;
	state: 'verified' | 'tested';
	link: string;
	note: string;
}) {
	return {
		name: rec.name,
		package: `${rec.cms}/${rec.name}`,
		cms: rec.cms,
		state: rec.state,
		verified: rec.note,
		shipping: false,
		custom: false,
		anachron: true,
		link: rec.link
	};
}

/** an add-on a run installed or tried to install that no current record names */
export type AddonRun = {
	name: string;
	cms: string;
	/** empty when the add-on has no page of its own; the codebase's repository stands in */
	link: string;
	custom: boolean;
	anachron: boolean;
	/** corpus ids of the codebases it ran in */
	fixtures: string[];
};

/**
 * Where an add-on run lands in the list: one entry per codebase for a codebase's own add-on, one
 * entry otherwise. A codebase the site does not list is dropped from `runsIn`.
 */
export function addonRunRows(
	rec: AddonRun,
	fixtures: readonly { id: string; name: string; repo: string }[]
) {
	const found = fixtures.filter((f) => rec.fixtures.includes(f.id));
	const row = (key: string, name: string, link: string, runsIn: string[]) => ({
		key,
		runsIn,
		module: {
			name,
			package: key,
			cms: rec.cms,
			state: 'tested' as const,
			verified: null,
			shipping: false,
			custom: rec.custom,
			anachron: rec.anachron,
			link,
			runsIn: [] as string[]
		}
	});
	if (rec.custom)
		return found.map((f) =>
			row(`${f.name}:${rec.name}`, `${f.name.split('/')[0]}/${rec.name}`, f.repo, [f.name])
		);
	const key = rec.cms === 'drupal' ? rec.name : `${rec.cms}/${rec.name}`;
	return [
		row(
			key,
			rec.name,
			rec.link || (found[0]?.repo ?? ''),
			found.map((f) => f.name)
		)
	];
}

/** the states a lane counts as a pass */
export const passing = new Set(['inline', 'parked', 'degraded']);

// the lane's wording for the causes a reader meets most, restated for someone outside the project
const PLAIN: [RegExp, (m: RegExpMatchArray) => string][] = [
	[
		/^install profile (\S+) needs a fresh Drupal install/,
		(m) =>
			`Built as the ${m[1]} install profile. A Drupflare site starts from the standard profile, so this arrives as a migration from a native install, and that migration has not completed yet`
	],
	[
		/^needs upgrade: core (\S+) does not accept Drupal 11/,
		(m) => `Its core requirement (${m[1]}) does not allow Drupal 11`
	],
	[
		/^enabling (\S+) was refused: Unable to install modules \S+ due to missing modules (\S+?)\./,
		(m) => `Enabling ${m[1]} needs the module ${m[2]}, which is not on the registry`
	],
	[
		/^enabling (\S+) was refused: Class "[^"]*?(\w+)" does not exist/,
		(m) =>
			`Enabling ${m[1]} failed: its routing file names a class, ${m[2]}, that the module does not ship`
	],
	[
		/^installing (\S+) dev-main from the registry failed/,
		(m) => `Needs ${m[1]} at dev-main, which is only in a git repository, not on the registry`
	],
	[
		/^updb ended in phase halted: cold-interpreter/,
		() => 'The database update chain waited for a warm interpreter and halted'
	],
	[/^not a site: (.*)/, (m) => `Not a site: ${m[1]}`],
	[
		/^migrated: .*?(\d+)\/(\d+) registry packages.*?\d+ failed: (.*?)(?:; \d+ rows written|$)/,
		(m) => {
			const names = [...m[3]!.matchAll(/(?:^|\| )([\w-]+\/[\w-]+)/g)].map((n) => n[1]);
			return `Migrated from a native install; ${m[1]} of ${m[2]} registry packages installed, not ${names.join(', ')}`;
		}
	],
	[
		/^native install of project (\S+)/,
		(m) =>
			`The ${m[1]} project's own installer failed in the test rig, before anything reached Drupflare`
	],
	[
		/^native install of Drupal \d+ (\S+) failed/,
		(m) =>
			`The ${m[1]} codebase's own installer failed in the test rig, before anything reached Drupflare`
	],
	[
		/^native install of profile (\S+)/,
		(m) =>
			`The ${m[1]} distribution's own installer failed in the test rig, before anything reached Drupflare`
	],
	[
		/openy_features \S+ from the registry failed: drupal\/address: no version of drupal\/address matches \^1\.8/,
		() => "Open Y's openy_features 5.2 requires drupal/address ^1.8, which has no Drupal 11 release"
	]
];

// a lane note carries page markup and JSON after its first clause; a tooltip wants the clause
export const reason = (note = '') => {
	const flat = note
		.replace(/\s+/g, ' ')
		.replace(/^blocked by install: /, '')
		.trim();
	for (const [re, say] of PLAIN) {
		const m = flat.match(re);
		if (m) return say(m);
	}
	return note
		.replace(/<[^>]*>/g, '')
		.replace(/\s+/g, ' ')
		.split(/[;|{]/)[0]!
		.replace(/^blocked by install: /, '')
		.trim();
};

// capabilities that failed, grouped by the reason the lane gave, so a shared cause reads once
export const missingOf = (rows: [string, { state: string; note?: string }][]) => {
	const groups = new Map<string, string[]>();
	for (const [cap, row] of rows) {
		if (passing.has(row.state)) continue;
		const key = reason(row.note) || row.state;
		groups.set(key, [...(groups.get(key) ?? []), cap]);
	}
	return [...groups].map(([why, caps]) => ({ caps, reason: why }));
};

/** one run of one codebase, as the lane writes it to `docs/compatibility.json` */
export type Run = {
	sha: string;
	date: string;
	run: string;
	note?: string;
	rows: Record<string, { state: string; note?: string }>;
	enabled?: string[];
	packages?: string[];
	custom?: string[];
	deployed?: {
		sha: string;
		date: string;
		plan: string;
		note?: string;
		rows: Record<string, { state: string; note?: string }>;
	};
};

/**
 * The run that judges a codebase: the one at its pinned commit. Any run there ends pending, whatever
 * it found, because a run that failed or came back unknown is still a run. A run at another commit
 * describes a different codebase, so it does not count.
 */
export function runAt(base: Run | undefined, sha: string): Run | undefined {
	return base && base.sha === sha ? base : undefined;
}

/** the fields of a corpus entry the judgement reads */
export type CodebaseInput = {
	id: string;
	repo: string;
	sha: string;
	shape: string;
	core: string;
	credential?: string;
	cms: string;
};

/** the rows a codebase is judged on: the corpus list minus the rows its `not_verifiable` names */
export function applyingRows(rows: readonly string[], notVerifiable: Record<string, string> = {}) {
	return rows.filter((row) => !Object.hasOwn(notVerifiable, row));
}

/**
 * Judges one codebase from its recorded runs: its state, counts and the rows it passed or missed.
 *
 * `applying` names the rows the codebase is judged on. A row it names that the run lacks reads
 * unknown, and a codebase with no run at its pinned commit reads pending with every row unknown.
 * Without `applying` (Drupal) the recorded rows are the rows. `rowCount` is the number of rows a
 * whole run carries, which a deployed run must match before its rows replace the local ones.
 */
export function judgeCodebase(
	repo: CodebaseInput,
	src: { base?: Run; anachron?: Run; applying?: readonly string[]; rowCount: number }
) {
	const { base, anachron: withAnachron, applying, rowCount } = src;
	const tried: { run: Run; arm: 'main' | 'anachron' }[] = [];
	// a result for an older commit describes a different codebase, so it does not count
	const current = runAt(base, repo.sha);
	const own: [string, { state: string; note?: string }][] =
		applying !== undefined
			? applying.map((row) => [row, current?.rows[row] ?? { state: 'unknown' }])
			: current
				? Object.entries(current.rows)
				: [];
	// the lane records a core that does not accept Drupal 11 as unsupported on every row, naming it
	const refusedCore =
		own.length > 0 && own.every(([, row]) => row.note?.startsWith('needs upgrade:'));
	// such a codebase is judged by its anachron run when one exists for the same commit
	const viaAnachron =
		(refusedCore || current === undefined) &&
		withAnachron !== undefined &&
		withAnachron.sha === repo.sha &&
		Object.keys(withAnachron.rows).length > 0;
	const run = viaAnachron ? withAnachron : base;
	const localEntries = viaAnachron ? Object.entries(withAnachron.rows) : own;
	// a codebase judged by its anachron record follows that record's deployed run when it is newer
	// than the local one; it is Deployed only when every row it is judged on passed
	const deployedRun = run?.deployed && run.deployed.sha === repo.sha ? run.deployed : null;
	const newer =
		viaAnachron &&
		deployedRun !== null &&
		run !== undefined &&
		Object.keys(deployedRun.rows).length === rowCount &&
		deployedRun.date > run.date;
	const entries = newer ? Object.entries(deployedRun!.rows) : localEntries;
	const recorded = entries.map(([, row]) => row);
	const rows = recorded.map((row) => row.state);
	const pending =
		rows.length === 0 || (applying !== undefined && current === undefined && !viaAnachron);
	const upgrade = refusedCore && !viaAnachron;
	if (run && entries.length > 0 && !upgrade && !pending) {
		tried.push({ run, arm: viaAnachron ? 'anachron' : 'main' });
	}
	// a codebase judged on its own run can also have an anachron run at the same commit
	if (
		!viaAnachron &&
		withAnachron &&
		withAnachron.sha === repo.sha &&
		Object.keys(withAnachron.rows).length > 0
	) {
		tried.push({ run: withAnachron, arm: 'anachron' });
	}
	// a run that enabled none of the codebase's modules describes the base site, not the codebase
	const baseOnly = viaAnachron && /\b0\/0 modules enabled/.test(run?.rows['install']?.note ?? '');
	// the lane's first version refused a profile distribution outright, so no capability ran on Drupflare
	const notRun =
		recorded.length > 0 &&
		recorded.every((row) =>
			/^(?:blocked by install: )?(?:install profile \S+ needs a fresh Drupal install|native install of (?:profile|project|Drupal \d+ \S+))/.test(
				row.note ?? ''
			)
		);
	const count = (states: string[]) => rows.filter((s) => states.includes(s)).length;
	// a stale run's note describes another commit, so a codebase with no run at its pin shows none
	const noteRun = pending && applying !== undefined ? undefined : run;
	const fixture = {
		id: repo.id,
		repo: repo.repo,
		name:
			repo.repo === 'pack'
				? repo.id
				: repo.repo
						.replace(/^https:\/\/(?:github\.com|git\.drupalcode\.org\/project)\//, '')
						.replace(/\.git$/, ''),
		cms: repo.cms,
		sha: repo.sha,
		shape: repo.shape,
		core: repo.core,
		credential: repo.credential ?? null,
		date: pending ? null : newer ? deployedRun!.date : run!.date,
		passed: count([...passing]),
		degraded: count(['degraded']),
		unsupported: count(['unsupported']),
		unknown: count(['unknown']),
		total: rows.length,
		tested: entries.filter(([, row]) => passing.has(row.state)).map(([cap]) => cap),
		missing: pending ? [] : missingOf(entries),
		anachron: viaAnachron,
		baseOnly,
		note: ((newer ? deployedRun?.note : undefined) ?? noteRun?.note) || null,
		blockedCause: notRun
			? (recorded[0]?.note ?? '').replace(/^blocked by install: /, '').slice(0, 300)
			: null,
		state: pending
			? 'pending'
			: notRun
				? 'blocked'
				: upgrade
					? 'needs-upgrade'
					: rows.every((s) => passing.has(s))
						? 'verified'
						: 'partial'
	};
	return { fixture, tried };
}

/** the counts a headline quotes; each is cumulative so a fixture moving up never lowers one */
export function headline(s: Snapshot) {
	return {
		fixtures: s.fixtures.length,
		ran: s.fixtures.filter((f) => f.total > 0 && f.state !== 'pending').length,
		verified: s.fixtures.filter((f) => f.state === 'verified').length,
		modules: s.modules.length,
		verifiedModules: s.modules.filter((m) => m.state === 'verified').length,
		testedModules: s.modules.filter(
			(m) => m.state === 'verified' || m.state === 'tested' || m.runsIn.length > 0
		).length
	};
}

const ranOf = (f: FixtureRow) => f.total > 0 && f.state !== 'pending';

// lowest first; anything not listed (pending, blocked, needs-upgrade) ranks under partial
const RANK = ['partial', 'verified'];

/**
 * What one fixture would lose. Nothing may fall: a verified fixture keeps every passing row, and a
 * partial one keeps at least as many.
 */
function fixtureDrops(was: FixtureRow, now: FixtureRow): string[] {
	const from = RANK.indexOf(was.state);
	const lost: string[] = [];
	if (RANK.indexOf(now.state) < from) lost.push(`fixture ${was.id}: ${was.state} -> ${now.state}`);
	if (from >= RANK.indexOf('verified')) {
		const rows = (was.tested ?? []).filter((row) => !(now.tested ?? []).includes(row));
		if (rows.length > 0) lost.push(`fixture ${was.id}: lost ${rows.join(', ')}`);
	} else if (was.state === 'partial' && (now.passed ?? 0) < (was.passed ?? 0)) {
		lost.push(`fixture ${was.id}: ${was.passed} -> ${now.passed} rows passing`);
	}
	return lost;
}

/** every headline count and every fixture that would fall from `before` to `after` */
export function drops(before: Snapshot, after: Snapshot): string[] {
	const b = headline(before);
	const a = headline(after);
	const next = new Map(after.fixtures.map((f) => [f.id, f]));
	const lost = before.fixtures
		.filter((f) => ranOf(f) && next.has(f.id) && !ranOf(next.get(f.id)!))
		.map((f) => `fixture ${f.id}: ran -> not run (${f.state} -> ${next.get(f.id)!.state})`);
	return [
		...(Object.keys(b) as (keyof typeof b)[])
			.filter((k) => a[k] < b[k])
			.map((k) => `${k}: ${b[k]} -> ${a[k]}`),
		...lost,
		...before.fixtures.flatMap((f) => (next.has(f.id) ? fixtureDrops(f, next.get(f.id)!) : []))
	];
}
