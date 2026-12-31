import { describe, expect, test } from 'bun:test';
import {
	addonLink,
	addonRunRows,
	anachronExtensionRow,
	anachronModuleRow,
	applyingRows,
	drops,
	judgeCodebase,
	keepTier,
	reason,
	type AnachronRecord,
	type FixtureRow,
	type Run
} from './fixtures-lib';

const fixture = (over: Partial<FixtureRow> = {}): FixtureRow => ({
	id: 'a',
	repo: 'https://github.com/owner/a',
	sha: 'aaaaaaaaaaaaaaaa',
	state: 'verified',
	total: 13,
	...over
});

describe('drops', () => {
	const snap = (fixtures: FixtureRow[], modules = 3) => ({
		modules: Array.from({ length: modules }, () => ({ state: 'tested', runsIn: [] })),
		fixtures
	});

	test('a fixture moving up is not a drop', () => {
		const before = snap([fixture({ state: 'partial' })]);
		expect(drops(before, snap([fixture()]))).toEqual([]);
	});

	test('a verified fixture never falls to partial', () => {
		expect(drops(snap([fixture()]), snap([fixture({ state: 'partial' })]))).toContain(
			'fixture a: verified -> partial'
		);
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
		expect(lost).toContain('verified: 1 -> 0');
	});
});

describe('keepTier', () => {
	const prev = (over: Partial<FixtureRow>) => [fixture(over)];

	test('keeps a verified fixture verified when the snapshot no longer lists it', () => {
		expect(keepTier([fixture({ state: 'partial' })], prev({ state: 'verified' }))[0]!.state).toBe(
			'verified'
		);
		expect(keepTier([fixture({ state: 'pending' })], prev({ state: 'verified' }))[0]!.state).toBe(
			'verified'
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
	// a deployed run is certification, which the snapshot no longer carries
	test('a deployed run that passed every row still reads verified, with no deployed date', () => {
		const rows = Object.fromEntries(ROWS13.map((r) => [r, cell('inline')]));
		const base = { sha: 'abc', date: '2026-12-01', run: 'r', rows } as Run;
		const deployed = { sha: 'abc', date: '2026-12-20', plan: 'free', run: 'd', rows };
		const { fixture } = judgeCodebase(drupalCodebase, {
			base: { ...base, deployed } as Run,
			rowCount: 13
		});
		expect(fixture.state).toBe('verified');
		expect('deployedDate' in fixture).toBe(false);
	});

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
