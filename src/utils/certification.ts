/** the state one fixture's status entry holds; `none` means no deployed run has passed */
export type CertState = 'certified' | 'deployed' | 'none';

/** one fixture's entry in the published status file, as `worker` writes it */
export type StatusEntry = {
	cms: string;
	state: CertState;
	sha: string;
	release: string;
	plan: 'free' | 'paid';
	date: string;
	at: string;
	source: 'manual' | 'scheduled';
	streak: number;
	failing: string[];
	head?: string;
	branch?: string;
	tag?: string;
	tag_commit?: string;
	last_certified_by?: string;
	last_certified_date?: string;
	moved_at?: string;
	anachron?: string;
};

/** the published status file; `expires` from older files is ignored */
export type StatusFile = {
	generated: string;
	intervalDays: number;
	fixtures: Record<string, StatusEntry>;
};

/** where the scheduled certification job publishes the status file */
export const STATUS_URL = 'https://cdn.drupflare.com/certified/status.json';

/** the name and link a row shows for what is certified */
export type FixtureRef = { kind: 'tag' | 'branch' | 'commit'; name: string; url: string };

const fail = (where: string, what: string): never => {
	throw new Error(`${where} ${what}`);
};
const text = (o: Record<string, unknown>, key: string, where: string): string => {
	const v = o[key];
	return typeof v === 'string' ? v : fail(where, `has no string ${key}`);
};
const optText = (o: Record<string, unknown>, key: string, where: string): string | undefined =>
	o[key] === undefined ? undefined : text(o, key, where);
const oneOf = <T extends string>(v: unknown, options: readonly T[], where: string): T =>
	options.find((x) => x === v) ?? fail(where, `is not one of ${options.join(', ')}`);

/**
 * Reads a status file as `status.json` is written. A file that does not match throws, so the page
 * shows the status as unavailable rather than a partial read.
 */
export function parseStatus(raw: unknown): StatusFile {
	if (typeof raw !== 'object' || raw === null) throw new Error('the status file is not an object');
	const top = raw as Record<string, unknown>;
	if (typeof top.generated !== 'string') throw new Error('the status file has no generated time');
	if (typeof top.intervalDays !== 'number') throw new Error('the status file has no intervalDays');
	if (typeof top.fixtures !== 'object' || top.fixtures === null || Array.isArray(top.fixtures))
		throw new Error('the status file has no fixtures');
	const fixtures: Record<string, StatusEntry> = {};
	for (const [id, v] of Object.entries(top.fixtures as Record<string, unknown>)) {
		const where = `fixture ${id}`;
		if (typeof v !== 'object' || v === null) fail(where, 'is not an object');
		const o = v as Record<string, unknown>;
		if (!Array.isArray(o.failing) || o.failing.some((x) => typeof x !== 'string'))
			fail(where, 'has no failing list of strings');
		if (typeof o.streak !== 'number') fail(where, 'has no streak');
		fixtures[id] = {
			cms: text(o, 'cms', where),
			state: oneOf<CertState>(o.state, ['certified', 'deployed', 'none'], where),
			sha: text(o, 'sha', where),
			release: text(o, 'release', where),
			plan: oneOf(o.plan, ['free', 'paid'], where),
			date: text(o, 'date', where),
			at: text(o, 'at', where),
			source: oneOf(o.source, ['manual', 'scheduled'], where),
			streak: o.streak,
			failing: o.failing as string[],
			head: optText(o, 'head', where),
			branch: optText(o, 'branch', where),
			tag: optText(o, 'tag', where),
			tag_commit: optText(o, 'tag_commit', where),
			last_certified_by: optText(o, 'last_certified_by', where),
			last_certified_date: optText(o, 'last_certified_date', where),
			moved_at: optText(o, 'moved_at', where),
			anachron: optText(o, 'anachron', where)
		};
	}
	return {
		generated: top.generated,
		intervalDays: top.intervalDays,
		fixtures
	};
}

/** reads the published status from the CDN; throws when it does not answer or does not parse */
export async function fetchStatus(fetcher: typeof fetch = fetch): Promise<StatusFile> {
	const res = await fetcher(STATUS_URL, { signal: AbortSignal.timeout(10_000) });
	if (!res.ok) throw new Error(`answered ${res.status}`);
	return parseStatus(await res.json());
}

/** the public API that names a branch's latest commit, or null for a host it does not cover */
export function latestCommitUrl(repo: string, branch: string): string | null {
	const gh = /^https:\/\/github\.com\/([^/]+)\/([^/]+?)(?:\.git)?$/.exec(repo);
	if (gh)
		return `https://api.github.com/repos/${gh[1]}/${gh[2]}/commits/${encodeURIComponent(branch)}`;
	const dc = /^https:\/\/git\.drupalcode\.org\/(.+?)(?:\.git)?\/?$/.exec(repo);
	if (dc)
		return `https://git.drupalcode.org/api/v4/projects/${encodeURIComponent(dc[1]!)}/repository/commits/${encodeURIComponent(branch)}`;
	return null;
}

/**
 * The newest commit on a branch, read from the upstream's public API in the browser. Null when the
 * host is not covered, the request fails, or it is rate limited; the caller then uses the status
 * file's `head`.
 */
export async function latestCommit(
	repo: string,
	branch: string,
	fetcher: typeof fetch = fetch
): Promise<string | null> {
	const url = latestCommitUrl(repo, branch);
	if (!url) return null;
	try {
		const res = await fetcher(url, {
			headers: { Accept: 'application/json' },
			signal: AbortSignal.timeout(8_000)
		});
		if (!res.ok) return null;
		const body = (await res.json()) as { sha?: unknown; id?: unknown };
		const sha =
			typeof body.sha === 'string' ? body.sha : typeof body.id === 'string' ? body.id : '';
		return /^[0-9a-f]{40}$/.test(sha) ? sha : null;
	} catch {
		return null;
	}
}

/**
 * What a row shows for a status entry. A certified row names the tag when the certified commit is a
 * tagged release, else the default branch while that commit is still the branch's latest, else the
 * short commit. `latest` is the branch's newest commit as the upstream reports it, or null when that
 * was not read; the status file's `head` stands in. A newer upstream commit never removes Certified.
 */
export function certificationOf(
	repo: string,
	e: StatusEntry,
	latest: string | null = null
): { state: CertState; ref?: FixtureRef; note?: string } {
	if (e.state !== 'certified') return { state: e.state };
	const certified = e.last_certified_by ?? e.sha;
	const upstream = latest ?? e.head;
	let ref: FixtureRef;
	if (e.tag !== undefined && e.tag_commit === certified)
		ref = { kind: 'tag', name: e.tag, url: `${repo}/releases/tag/${e.tag}` };
	else if (e.branch !== undefined && upstream === certified)
		ref = { kind: 'branch', name: e.branch, url: `${repo}/tree/${e.branch}` };
	else ref = { kind: 'commit', name: certified.slice(0, 7), url: `${repo}/commit/${certified}` };
	const when = e.last_certified_date ? ` on ${e.last_certified_date}` : '';
	const note =
		upstream !== undefined && upstream !== certified
			? `Certified at ${certified.slice(0, 7)}${when}. Upstream has moved to ${upstream.slice(0, 7)}; the result stands until the next run.`
			: undefined;
	return { state: 'certified', ref, ...(note ? { note } : {}) };
}
