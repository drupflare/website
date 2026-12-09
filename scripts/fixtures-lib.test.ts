import { describe, expect, test } from 'bun:test';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
	applyCertification,
	drops,
	keepTier,
	loadStatus,
	type Certification,
	type FixtureRow,
	type StatusEntry,
	type StatusFile
} from './fixtures-lib';

const entry = (over: Partial<StatusEntry> = {}): StatusEntry => ({
	state: 'certified',
	sha: 'aaaaaaaaaaaaaaaa',
	plan: 'paid',
	date: '2026-11-24',
	at: '2026-11-24T03:47:21.639Z',
	source: 'manual',
	expires: '2026-12-08',
	streak: 3,
	failing: [],
	...over
});
const file = (fixtures: Record<string, StatusEntry>): StatusFile => ({
	generated: '2026-11-24',
	intervalDays: 4,
	fixtures
});
const fixture = (over: Partial<FixtureRow> = {}): FixtureRow => ({
	id: 'a',
	repo: 'https://github.com/owner/a',
	sha: 'aaaaaaaaaaaaaaaa',
	state: 'verified',
	total: 13,
	deployedDate: null,
	...over
});
const kept: Certification = { ...entry(), state: 'certified', intervalDays: 4 };
const cdnOf = (body: unknown, ok = true) =>
	(async () => new Response(JSON.stringify(body), { status: ok ? 200 : 404 })) as typeof fetch;
const writeStatus = (s: StatusFile) => {
	const path = join(mkdtempSync(join(tmpdir(), 'status-')), 'status.json');
	writeFileSync(path, JSON.stringify(s));
	return path;
};

describe('loadStatus', () => {
	test('a named file wins and the CDN is never asked', async () => {
		let asked = false;
		const fetcher = (async () => {
			asked = true;
			return new Response('{}');
		}) as typeof fetch;
		const path = writeStatus(file({ a: entry() }));
		const { status, from } = await loadStatus({ file: path, fetcher });
		expect(asked).toBe(false);
		expect(from).toBe(path);
		expect(status?.fixtures.a?.state).toBe('certified');
	});

	test('the CDN is read when no file is named', async () => {
		const { status } = await loadStatus({ fetcher: cdnOf(file({ a: entry() })) });
		expect(status?.fixtures.a?.state).toBe('certified');
	});

	test('a CDN failure returns no status and warns', async () => {
		const warnings: string[] = [];
		const { status, from } = await loadStatus({
			fetcher: cdnOf({}, false),
			warn: (m) => warnings.push(m)
		});
		expect(status).toBeNull();
		expect(from).toBe('snapshot');
		expect(warnings[0]).toContain('answered 404');
	});

	test('a network error is a failure too', async () => {
		const fetcher = (async () => {
			throw new Error('offline');
		}) as typeof fetch;
		const { status } = await loadStatus({ fetcher, warn: () => {} });
		expect(status).toBeNull();
	});

	test('a named file that is missing is an error, not a fallback', async () => {
		await expect(loadStatus({ file: '/nonexistent/status.json' })).rejects.toThrow(
			'does not exist'
		);
	});
});

describe('applyCertification', () => {
	test('a CDN failure keeps the snapshot certified state', () => {
		const [f] = applyCertification([fixture({ state: 'certified' })], null, new Map([['a', kept]]));
		expect(f?.state).toBe('certified');
		expect(f?.certification).toEqual(kept);
	});

	test('the status file certifies a fixture and carries its interval and expiry', () => {
		const [f] = applyCertification([fixture()], file({ a: entry() }), new Map());
		expect(f?.state).toBe('certified');
		expect(f?.certification?.intervalDays).toBe(4);
		expect(f?.certification?.expires).toBe('2026-12-08');
	});

	test('a fixture missing from the status is never certified, whatever the snapshot held', () => {
		const [f] = applyCertification(
			[fixture({ state: 'certified' })],
			file({ other: entry() }),
			new Map([['a', kept]])
		);
		expect(f?.certification).toBeNull();
		expect(f?.state).toBe('certified');
	});

	test('an entry for another commit is not evidence for the pin', () => {
		const [f] = applyCertification(
			[fixture()],
			file({ a: entry({ sha: 'bbbbbbbbbbbbbbbb' }) }),
			new Map()
		);
		expect(f?.certification).toBeNull();
		expect(f?.state).toBe('verified');
	});

	test('a deployed entry makes the fixture deployed and never certified', () => {
		const [f] = applyCertification(
			[fixture()],
			file({ a: entry({ state: 'deployed' }) }),
			new Map()
		);
		expect(f?.state).toBe('deployed');
		expect(f?.deployedDate).toBe('2026-11-24');
	});
});

describe('the certified commit a row names', () => {
	const URL = 'https://github.com/owner/a';
	const C = 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa';
	const N = 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb';
	const status = (e: StatusEntry, sha = C) => file({ a: { ...e, sha } });
	const certified = (over: Partial<StatusEntry> = {}): StatusEntry =>
		entry({
			head: C,
			last_certified_by: C,
			last_certified_date: '2026-11-24',
			tag: 'v1.2.0',
			tag_commit: C,
			...over
		});

	test('a certified commit that is the newest names its tag and links the release', () => {
		const [f] = applyCertification([fixture()], status(certified()), new Map());
		expect(f).toMatchObject({
			state: 'certified',
			ref: { kind: 'tag', name: 'v1.2.0', url: `${URL}/releases/tag/v1.2.0` }
		});
		expect(f?.certNote).toBeUndefined();
	});

	test('without a tag it names the branch, and without one of those it names nothing', () => {
		const [b] = applyCertification(
			[fixture()],
			status(certified({ tag: undefined, branch: 'main' })),
			new Map()
		);
		expect(b?.ref).toEqual({ kind: 'branch', name: 'main', url: `${URL}/tree/main` });
		const [none] = applyCertification(
			[fixture()],
			status(certified({ tag: undefined })),
			new Map()
		);
		expect(none?.state).toBe('certified');
		expect(none?.ref).toBeUndefined();
	});

	test('a newer commit demotes the row to Deployed, names the commit and notes the certified one', () => {
		const [f] = applyCertification(
			[fixture()],
			status(certified({ head: N, tag: undefined, tag_commit: undefined })),
			new Map()
		);
		expect(f).toMatchObject({
			state: 'deployed',
			ref: { kind: 'commit', name: 'bbbbbbb', url: `${URL}/commit/${N}` },
			certNote: `Certified at aaaaaaa on 2026-11-24. Commit bbbbbbb is newer and not certified yet.`
		});
		expect(f?.certification?.state).toBe('certified');
	});

	test('the note names the tag when the certified commit is that tag', () => {
		const [f] = applyCertification(
			[fixture()],
			status(certified({ head: N, tag_commit: C })),
			new Map()
		);
		expect(f?.certNote).toBe(
			'Certified at v1.2.0 on 2026-11-24. Commit bbbbbbb is newer and not certified yet.'
		);
	});

	test('a demotion from the snapshot is applied too, with no status file', () => {
		const prev = new Map([['a', certified({ head: N }) as Certification]]);
		const [f] = applyCertification([fixture()], null, prev);
		expect(f).toMatchObject({ state: 'deployed', ref: { kind: 'commit' } });
	});

	test('a status without head or last_certified_by shows as it did before, with no ref', () => {
		const old = entry();
		delete old.last_certified_by;
		const [f] = applyCertification([fixture()], file({ a: old }), new Map());
		expect(f).toMatchObject({ state: 'certified' });
		expect(f?.ref).toBeUndefined();
		expect(f?.certNote).toBeUndefined();
	});

	test('a status with a head applies to any commit of the fixture, not only the pin', () => {
		const [f] = applyCertification(
			[fixture({ sha: 'zzzzzzzzzzzzzzzz' })],
			status(certified({ head: C })),
			new Map()
		);
		expect(f?.state).toBe('certified');
	});
});

describe('drops', () => {
	const snap = (fixtures: FixtureRow[], modules = 3) => ({
		modules: Array.from({ length: modules }, () => ({ state: 'tested', runsIn: [] })),
		fixtures
	});

	test('a fixture moving up is not a drop', () => {
		const before = snap([fixture()]);
		const after = snap([fixture({ state: 'certified' })]);
		expect(drops(before, after)).toEqual([]);
	});

	test('a falling module count is refused', () => {
		expect(drops(snap([fixture()], 5), snap([fixture()], 4))).toContain('modules: 5 -> 4');
	});

	test('a fixture that stops counting as run is refused', () => {
		const lost = drops(snap([fixture()]), snap([fixture({ state: 'pending', total: 0 })]));
		expect(lost.some((l) => l.startsWith('fixture a: ran -> not run'))).toBe(true);
		expect(lost.some((l) => l.startsWith('verifiedOrBetter'))).toBe(true);
	});
});

describe('keepTier', () => {
	const prev = (over: Partial<FixtureRow>) => [fixture(over)];

	test('keeps a deployed fixture deployed when the snapshot no longer lists it', () => {
		const out = keepTier(
			[fixture({ state: 'verified', deployedDate: null })],
			prev({
				state: 'deployed',
				deployedDate: '2026-11-24',
				certification: { ...kept, state: 'deployed' }
			})
		);
		expect(out[0]!.state).toBe('deployed');
		expect(out[0]!.deployedDate).toBe('2026-11-24');
		expect(out[0]!.certification?.state).toBe('deployed');
	});

	test('lets a certified fixture fall to deployed, and no further', () => {
		const before = prev({ state: 'certified', deployedDate: '2026-11-24', certification: kept });
		expect(keepTier([fixture({ state: 'deployed' })], before)[0]!.state).toBe('deployed');
		expect(keepTier([fixture({ state: 'verified' })], before)[0]!.state).toBe('deployed');
		expect(keepTier([fixture({ state: 'partial' })], before)[0]!.state).toBe('deployed');
	});

	test('keeps a verified fixture verified, and never lowers a rise', () => {
		expect(keepTier([fixture({ state: 'partial' })], prev({ state: 'verified' }))[0]!.state).toBe(
			'verified'
		);
		expect(keepTier([fixture({ state: 'deployed' })], prev({ state: 'verified' }))[0]!.state).toBe(
			'deployed'
		);
	});

	test('leaves a partial or pending fixture and a new one alone', () => {
		expect(keepTier([fixture({ state: 'pending' })], prev({ state: 'partial' }))[0]!.state).toBe(
			'pending'
		);
		expect(keepTier([fixture({ id: 'new', state: 'pending' })], prev({}))[0]!.state).toBe(
			'pending'
		);
	});
});
