import { describe, expect, test } from 'bun:test';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { displayCertification } from '../src/utils/certification';
import {
	addonLink,
	addonRunRows,
	anachronExtensionRow,
	anachronModuleRow,
	applyCertification,
	applyingRows,
	drops,
	judgeCodebase,
	keepTier,
	loadStatus,
	reason,
	type AnachronRecord,
	type Certification,
	type FixtureRow,
	type Run,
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

	test('for a week after upstream moves it stays Certified and names the certified commit', () => {
		const e = certified({ head: N, moved_at: '2026-12-20' });
		const at = (day: string) => displayCertification(URL, e, new Date(day));
		expect(at('2026-12-26')).toMatchObject({
			state: 'certified',
			ref: { kind: 'commit', name: C.slice(0, 7), url: `${URL}/commit/${C}` }
		});
		expect(at('2026-12-28').state).toBe('deployed');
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

	test('certified may fall to deployed and no further', () => {
		const certified = snap([fixture({ state: 'certified' })]);
		expect(drops(certified, snap([fixture({ state: 'deployed' })]))).toEqual([]);
		expect(drops(certified, snap([fixture({ state: 'verified' })]))).toContain(
			'fixture a: certified -> verified'
		);
		expect(
			drops(snap([fixture({ state: 'deployed' })]), snap([fixture({ state: 'verified' })]))
		).toContain('fixture a: deployed -> verified');
	});

	test('a verified fixture keeps every row, even when another is gained', () => {
		const before = snap([fixture({ tested: ['install', 'update'], passed: 2 })]);
		const after = snap([fixture({ tested: ['install', 'cron'], passed: 2 })]);
		expect(drops(before, after)).toEqual(['fixture a: lost update']);
	});

	test('a partial fixture may trade rows but not lose count', () => {
		const partial = (passed: number, tested: string[]) =>
			snap([fixture({ state: 'partial', passed, tested })]);
		const before = partial(2, ['install', 'update']);
		expect(drops(before, partial(2, ['install', 'cron']))).toEqual([]);
		expect(drops(before, partial(3, ['install', 'cron', 'file rw']))).toEqual([]);
		expect(drops(before, partial(1, ['install']))).toEqual(['fixture a: 2 -> 1 rows passing']);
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

describe('addonLink', () => {
	test('a Drupal project goes to drupal.org, with or without the vendor prefix', () => {
		expect(addonLink({ cms: 'drupal', name: 'views' })).toBe(
			'https://www.drupal.org/project/views'
		);
		expect(addonLink({ cms: 'drupal', name: 'drupal/token' })).toBe(
			'https://www.drupal.org/project/token'
		);
	});

	test('a package from another vendor goes to Packagist', () => {
		expect(addonLink({ cms: 'drupal', name: 'acme/thing' })).toBe(
			'https://packagist.org/packages/acme/thing'
		);
	});

	test('a WordPress plugin goes to the plugin directory', () => {
		expect(addonLink({ cms: 'wordpress', name: 'contact-form-7' })).toBe(
			'https://wordpress.org/plugins/contact-form-7/'
		);
	});

	test('a Joomla add-on goes to its Extensions Directory listing and refuses a guess', () => {
		const listing = 'https://extensions.joomla.org/extension/akeeba-backup/';
		expect(addonLink({ cms: 'joomla', name: 'akeeba', listing })).toBe(listing);
		expect(() => addonLink({ cms: 'joomla', name: 'akeeba' })).toThrow();
		expect(() =>
			addonLink({ cms: 'joomla', name: 'x', listing: 'https://example.com/x' })
		).toThrow();
	});

	test('a custom module goes to its repository, and one without a repository is an error', () => {
		expect(
			addonLink({ cms: 'drupal', name: 'mod', custom: true, repo: 'https://github.com/o/r' })
		).toBe('https://github.com/o/r');
		expect(() => addonLink({ cms: 'drupal', name: 'mod', custom: true })).toThrow();
	});

	test('a CMS with no rule is an error', () => {
		expect(() => addonLink({ cms: 'typo3', name: 'x' })).toThrow();
	});
});

describe('anachronExtensionRow', () => {
	test('carries the state the run earned, tagged anachron', () => {
		const row = anachronExtensionRow({
			name: 'wp-super-edit',
			cms: 'wordpress',
			state: 'tested',
			link: 'https://wordpress.org/plugins/wp-super-edit/',
			note: 'two pages warned'
		});
		expect(row.state).toBe('tested');
		expect(row.anachron).toBe(true);
		expect(row.package).toBe('wordpress/wp-super-edit');
		expect(row.verified).toBe('two pages warned');
	});
});

describe('anachronModuleRow', () => {
	const record = (over: Partial<AnachronRecord> = {}): AnachronRecord => ({
		project: 'views',
		era: 7,
		tag: '7.x-3.30',
		outcome: 'pass, module path asserted',
		modules: ['views', 'ctools'],
		checks: ['/views/ajax'],
		run: 'local:2026-12-16T23:18:36.188Z+anachron:unversioned',
		...over
	});

	test('a pass that asserted a path is verified, tagged anachron, and names the path and the dependency', () => {
		const row = anachronModuleRow(record())!;
		expect(row.state).toBe('verified');
		expect(row.anachron).toBe(true);
		expect(row.cms).toBe('drupal');
		expect(row.link).toBe('https://www.drupal.org/project/views');
		expect(row.package).toBe('drupal/views 7.x-3.30');
		expect(row.verified).toContain('`/views/ajax` answered 200');
		expect(row.verified).toContain('`ctools`');
		expect(row.verified).toContain('2026-12-16');
	});

	test('a pass that only enabled the module is verified too, and says no route was checked', () => {
		const row = anachronModuleRow(
			record({
				project: 'date',
				outcome: 'pass, enabled and rendered only',
				modules: ['date'],
				checks: []
			})
		)!;
		expect(row.state).toBe('verified');
		expect(row.verified).toContain('without error and the site rendered');
		expect(row.verified).toContain('No route of its own was checked');
		expect(row.verified).not.toContain('answered 200');
	});

	test('a module written for a later core keeps its plain package name', () => {
		expect(anachronModuleRow(record({ project: 'faq', era: 10, tag: '8.x-1.2' }))!.package).toBe(
			'drupal/faq'
		);
	});

	test('a failure is not a row, and a record with no run date is an error', () => {
		expect(anachronModuleRow(record({ outcome: 'fail' }))).toBeNull();
		expect(() => anachronModuleRow(record({ run: 'local' }))).toThrow();
	});
});

const ROWS13 = [
	'install',
	'container build',
	'anon render',
	'auth render',
	'entity crud',
	'form submit',
	'file rw',
	'queue cron',
	'outbound http',
	'update',
	'cache rebuild',
	'config import',
	'module workflow'
];

const cell = (state: string, note?: string) => (note ? { state, note } : { state });

const drupalCodebase = {
	id: 'site',
	repo: 'https://github.com/x/site',
	sha: 'abc',
	shape: 'project',
	core: '10',
	cms: 'drupal'
};

describe('judging a Drupal codebase', () => {
	test('counts the recorded rows by state and reads verified when every row passed', () => {
		const base = {
			sha: 'abc',
			date: '2026-12-01',
			run: 'r',
			rows: Object.fromEntries(ROWS13.map((r) => [r, cell('inline')]))
		} as Run;
		const { fixture } = judgeCodebase(drupalCodebase, { base, rowCount: 13 });
		expect(fixture.state).toBe('verified');
		expect(fixture.total).toBe(13);
		expect(fixture.passed).toBe(13);
		expect(fixture.date).toBe('2026-12-01');
	});

	test('reads partial with exact counts for a mixed run', () => {
		const rows = Object.fromEntries(ROWS13.map((r) => [r, cell('inline')]));
		rows['update'] = cell('unsupported', 'refused');
		rows['cache rebuild'] = cell('unknown');
		const { fixture } = judgeCodebase(drupalCodebase, {
			base: { sha: 'abc', date: 'd', run: 'r', rows } as Run,
			rowCount: 13
		});
		expect(fixture.state).toBe('partial');
		expect(fixture.passed).toBe(11);
		expect(fixture.unsupported).toBe(1);
		expect(fixture.unknown).toBe(1);
		expect(fixture.missing.map((m) => m.caps)).toEqual([['update'], ['cache rebuild']]);
	});

	test('reads pending, with no row and no date, when the run is for another commit', () => {
		const base = { sha: 'old', date: 'd', run: 'r', rows: { install: cell('inline') } } as Run;
		const { fixture } = judgeCodebase(drupalCodebase, { base, rowCount: 13 });
		expect(fixture.state).toBe('pending');
		expect(fixture.total).toBe(0);
		expect(fixture.date).toBeNull();
	});
});

describe('judging a WordPress or Joomla codebase', () => {
	const wp = { ...drupalCodebase, cms: 'wordpress', shape: 'project', core: '7.1.5' };
	const applying = applyingRows(ROWS13, {
		'container build': 'no container',
		'config import': 'no sync'
	});

	test('lists the applying rows as unknown and pending when nothing has run at its pin', () => {
		const { fixture, tried } = judgeCodebase(wp, { applying, rowCount: applying.length });
		expect(applying).toHaveLength(11);
		expect(fixture.state).toBe('pending');
		expect(fixture.cms).toBe('wordpress');
		expect(fixture.total).toBe(11);
		expect(fixture.unknown).toBe(11);
		expect(fixture.missing).toEqual([]);
		expect(tried).toEqual([]);
	});

	test('counts only the applying rows, and an applying row the run lacks reads unknown', () => {
		const base = {
			sha: 'abc',
			date: '2026-12-16',
			run: 'r',
			rows: { install: cell('inline') }
		} as Run;
		const { fixture } = judgeCodebase(wp, { base, applying, rowCount: 11 });
		expect(fixture.state).toBe('partial');
		expect(fixture.total).toBe(11);
		expect(fixture.passed).toBe(1);
		expect(fixture.unknown).toBe(10);
		expect(fixture.tested).toEqual(['install']);
	});

	test('ends pending on a run at its pin even when every row came back unknown', () => {
		const base = { sha: 'abc', date: 'd', run: 'r', rows: {} } as Run;
		const rows = Object.fromEntries(applying.map((r) => [r, { state: 'unknown' }]));
		const { fixture } = judgeCodebase(wp, { base: { ...base, rows }, applying, rowCount: 11 });
		expect(fixture.state).toBe('partial');
		expect(fixture.passed).toBe(0);
		expect(fixture.unknown).toBe(11);
		expect(fixture.date).toBe('d');
	});

	test('ends pending on a failed run, and a failure is never a pass', () => {
		const rows = Object.fromEntries(applying.map((r) => [r, cell('unsupported', '500 on /')]));
		const { fixture } = judgeCodebase(wp, {
			base: { sha: 'abc', date: 'd', run: 'r', rows } as Run,
			applying,
			rowCount: 11
		});
		expect(fixture.state).toBe('partial');
		expect(fixture.passed).toBe(0);
		expect(fixture.missing.length).toBeGreaterThan(0);
	});

	test('stays pending on a run at another commit', () => {
		const rows = Object.fromEntries(applying.map((r) => [r, cell('inline')]));
		const { fixture } = judgeCodebase(wp, {
			base: { sha: 'zzz', date: 'd', run: 'r', rows } as Run,
			applying,
			rowCount: 11
		});
		expect(fixture.state).toBe('pending');
	});

	test('reads verified only when every applying row passed', () => {
		const rows = Object.fromEntries(applying.map((r) => [r, cell('parked')]));
		const { fixture } = judgeCodebase(wp, {
			base: { sha: 'abc', date: 'd', run: 'r', rows } as Run,
			applying,
			rowCount: 11
		});
		expect(fixture.state).toBe('verified');
		expect(fixture.passed).toBe(11);
	});
});

describe('the rows a codebase is judged on', () => {
	test('leaves out the rows its corpus file exempts', () => {
		expect(applyingRows(ROWS13, { update: 'x', 'config import': 'y' })).toHaveLength(11);
		expect(applyingRows(ROWS13)).toHaveLength(13);
	});
});

describe('the reason a failed row shows', () => {
	test('restates a known lane note in plain words', () => {
		expect(reason('install profile minimal needs a fresh Drupal install; 3 rows')).toMatch(
			/^Built as the minimal install profile\./
		);
	});

	test('cuts an unknown note at its first separator and drops its markup', () => {
		expect(reason('<b>refused</b> by the host; page markup follows')).toBe('refused by the host');
	});
});

describe('an add-on seen only in run logs', () => {
	const fixtures = [{ id: 'a', name: 'owner/site', repo: 'https://github.com/owner/site' }];
	const rec = { name: 'woocommerce', cms: 'wordpress', link: '', custom: false, anachron: false };

	test('is listed as tested, linked to the codebase when it has no page', () => {
		const [row] = addonRunRows({ ...rec, fixtures: ['a', 'gone'] }, fixtures);
		expect(row!.key).toBe('wordpress/woocommerce');
		expect(row!.module.state).toBe('tested');
		expect(row!.module.link).toBe('https://github.com/owner/site');
		expect(row!.runsIn).toEqual(['owner/site']);
	});

	test('keys a codebase own add-on by its codebase', () => {
		const [row] = addonRunRows({ ...rec, custom: true, fixtures: ['a'] }, fixtures);
		expect(row!.key).toBe('owner/site:woocommerce');
		expect(row!.module.name).toBe('owner/woocommerce');
	});
});
