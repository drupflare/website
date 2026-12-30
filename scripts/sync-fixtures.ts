import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import {
	addonLink,
	addonRunRows,
	anachronExtensionRow,
	anachronModuleRow,
	applyCertification,
	applyingRows,
	drops,
	headline,
	judgeCodebase,
	keepTier,
	loadStatus,
	type AddonRun,
	type AnachronRecord,
	type Run,
	type Snapshot
} from './fixtures-lib';

/**
 * Snapshots the worker's module census, fixture corpus and lane results into `src/data/fixtures.json`.
 *
 *   bun run sync:fixtures                 # reads ../worker
 *   WORKER_DIR=/path/to/worker bun run sync:fixtures
 *   bun run sync:fixtures --status=status.json   # or CERT_STATUS_FILE; else the CDN, else the snapshot's
 *
 * The site is static and built without the worker checked out, so the snapshot is committed and this
 * script is rerun whenever the worker's census or lane results move. Nothing here infers a state: a
 * module is verified only when its census entry says how, and a fixture row carries only what a lane
 * recorded.
 */

const ROOT = resolve(import.meta.dirname, '..');
const WORKER = resolve(process.env.WORKER_DIR ?? join(ROOT, '..', 'worker'));
const argOf = (flag: string) =>
	process.argv.find((a) => a.startsWith(`--${flag}=`))?.slice(flag.length + 3);
const OUT = argOf('out') ?? join(ROOT, 'src', 'data', 'fixtures.json');
// the anachron module lane's record; ANACHRON_MODULES names another file
const ANACHRON_MODULES = resolve(
	process.env.ANACHRON_MODULES ??
		join(
			ROOT,
			'..',
			'roadmap-evidence',
			'surveys',
			'anachron-d7-d10-module-verification-2026-12-16',
			'results.json'
		)
);
// WordPress and Joomla add-ons run through anachron on Drupflare; ANACHRON_EXTENSIONS overrides
const ANACHRON_EXTENSIONS = resolve(
	process.env.ANACHRON_EXTENSIONS ??
		join(
			ROOT,
			'..',
			'roadmap-evidence',
			'surveys',
			'anachron-cms-extensions-2026-12-26',
			'results.json'
		)
);
const COMMITTED = join(ROOT, 'src', 'data', 'fixtures.json');
// runs read from logs for codebases the worker's compatibility record does not yet carry
const RUN_RECORDS = resolve(process.env.RUN_RECORDS ?? join(ROOT, 'scripts', 'run-records.json'));
// add-ons seen in run logs and older records; ADDON_RUNS names another file
const ADDON_RUNS = resolve(
	process.env.ADDON_RUNS ??
		join(ROOT, '..', 'roadmap-evidence', 'surveys', 'addon-runs-2026-12-27', 'results.json')
);

type Census = { modules: Record<string, { why?: string; verified?: string; shipping?: boolean }> };
type Corpus = {
	rows: string[];
	repos: {
		id: string;
		repo: string;
		sha: string;
		shape: string;
		core: string;
		credential?: string;
	}[];
};
// the other CMS and framework corpora: a file-level `cms` and `not_verifiable`, and a version per fixture
type CmsCorpus = {
	cms: string;
	rows: string[];
	not_verifiable?: Record<string, string>;
	repos: {
		id: string;
		repo: string;
		sha: string;
		shape: string;
		wordpress?: string;
		joomla?: string;
		laravel?: string;
		symfony?: string;
		not_verifiable?: Record<string, string>;
	}[];
};
type Results = {
	repos: Record<
		string,
		{
			sha: string;
			date: string;
			run: string;
			/** a caveat the lane wants kept beside the result */
			note?: string;
			rows: Record<string, { state: string; note?: string }>;
			enabled?: string[];
			/** the same rows driven against a deployed Worker, kept beside the local run */
			deployed?: {
				sha: string;
				date: string;
				plan: string;
				note?: string;
				rows: Record<string, { state: string; note?: string }>;
			};
			/** composer packages of a Drupal type the lane delivered, any vendor */
			packages?: string[];
			/** the repository's own modules, themes and profiles */
			custom?: string[];
		}
	>;
};

const read = <T>(path: string): T | null =>
	existsSync(path) ? (Bun.YAML.parse(readFileSync(path, 'utf8')) as T) : null;

// the census notes are repo prose; the site shows them as sentences
const sentence = (note: string) => {
	const t = note.replace(/\s+/g, ' ').trim();
	return t.charAt(0).toUpperCase() + t.slice(1) + (/[.!?]$/.test(t) ? '' : '.');
};

const census = read<Census>(join(WORKER, 'config', 'modules.yml'));
if (!census) throw new Error(`no module census at ${WORKER}/config/modules.yml`);
const corpus = read<Corpus>(join(WORKER, 'config', 'corpus.yml'));
const wordpress = read<CmsCorpus>(join(WORKER, 'config', 'wp-corpus.yml'));
const joomla = read<CmsCorpus>(join(WORKER, 'config', 'joomla-corpus.yml'));
const laravel = read<CmsCorpus>(join(WORKER, 'config', 'laravel-corpus.yml'));
const symfony = read<CmsCorpus>(join(WORKER, 'config', 'symfony-corpus.yml'));
const resultsPath = join(WORKER, 'docs', 'compatibility.json');
const results: Results | null = existsSync(resultsPath)
	? JSON.parse(readFileSync(resultsPath, 'utf8'))
	: null;
// the same corpus run with anachron loaded, kept apart so the verified record is not touched
const anachronPath = join(WORKER, 'docs', 'compatibility-anachron.json');
const anachronResults: Results | null = existsSync(anachronPath)
	? JSON.parse(readFileSync(anachronPath, 'utf8'))
	: null;

const runRecords: Record<string, Run> = existsSync(RUN_RECORDS)
	? JSON.parse(readFileSync(RUN_RECORDS, 'utf8'))
	: {};
// the run at the pinned commit, from the worker's record or a log record; a record at another commit describes another codebase
const judgedRun = (id: string, sha: string) =>
	[results?.repos[id], runRecords[id]].find((r) => r?.sha === sha) ?? results?.repos[id];

// a drupal.org project is keyed by its machine name whether a lane wrote drupal/foo or foo
const projectKey = (name: string) => name.replace(/^drupal\//, '');

const modules = Object.entries(census.modules)
	.map(([pkg, m]) => ({
		name: projectKey(pkg),
		package: pkg,
		cms: 'drupal',
		state: m.verified ? 'verified' : 'untested',
		verified: m.verified ? sentence(m.verified) : null,
		shipping: m.shipping ?? false,
		custom: false,
		anachron: false,
		link: addonLink({ cms: 'drupal', name: pkg }),
		// the Verified codebases whose finished site enabled it, filled in below
		runsIn: [] as string[]
	}))
	.sort((a, b) => a.name.localeCompare(b.name));

// every run that tried a codebase on its pinned commit, whatever it found, with the arm it ran on
// every run that tried a codebase on its pinned commit, whatever it found, with the arm it ran on
const tried: { id: string; run: Run; arm: 'main' | 'anachron' }[] = [];
// pack entries are harness modes with no upstream repository; the three stock Drupal ones have recorded runs and are listed
const SHOWN_PACKS = new Set(['stock', 'stock-standard', 'stock-minimal']);
const upstream = (corpus?.repos ?? []).filter((r) => r.shape !== 'pack' || SHOWN_PACKS.has(r.id));
const fixtures = upstream.map((r) => {
	const judged = judgeCodebase(
		{ ...r, cms: 'drupal' },
		{
			base: judgedRun(r.id, r.sha),
			anachron: anachronResults?.repos[r.id],
			rowCount: corpus?.rows.length ?? 13
		}
	);
	for (const t of judged.tried) tried.push({ id: r.id, ...t });
	return judged.fixture;
});

// every other codebase is judged on the rows that apply to its platform; the rest are left out
for (const cc of [wordpress, joomla, laravel, symfony]) {
	for (const r of cc?.repos ?? []) {
		const applying = applyingRows(cc!.rows, { ...cc!.not_verifiable, ...r.not_verifiable });
		const judged = judgeCodebase(
			{
				id: r.id,
				repo: r.repo,
				sha: r.sha,
				shape: r.shape,
				core: r.wordpress ?? r.joomla ?? r.laravel ?? r.symfony ?? 'unknown',
				cms: cc!.cms
			},
			{
				base: judgedRun(r.id, r.sha),
				anachron: anachronResults?.repos[r.id],
				applying,
				rowCount: applying.length
			}
		);
		fixtures.push(judged.fixture);
	}
}

// evidence that a module runs in a real codebase, which is not the module's own enable-and-assert
// verification, so it is shown beside the state rather than changing it. A package or custom module
// outside the census is listed as tested: it ran, and nothing asserted it on its own
type Module = (typeof modules)[number];
const byKey = new Map<string, Module>(
	modules.map((m) => [m.package.startsWith('drupal/') ? projectKey(m.package) : m.package, m])
);
// the arms each entry ran on; a module is anachron-only when it never ran on the main arm
const arms = new Map<string, Set<string>>();
const ranIn = (key: string, fixture: string, arm: string, make: () => Module) => {
	const m = byKey.get(key) ?? make();
	byKey.set(key, m);
	arms.set(key, (arms.get(key) ?? new Set()).add(arm));
	if (!m.runsIn.includes(fixture)) m.runsIn.push(fixture);
};
const tested = (name: string, pkg: string, link: string, custom = false): Module => ({
	name,
	package: pkg,
	cms: 'drupal',
	state: 'tested',
	verified: null,
	shipping: false,
	custom,
	anachron: false,
	link,
	runsIn: []
});
// a codebase the lanes tried credits its modules whether or not it worked
for (const { id, run, arm } of tried) {
	const f = fixtures.find((x) => x.id === id)!;
	const customNames = new Set(run.custom ?? []);
	for (const name of run.enabled ?? []) {
		// an enabled module that the repository ships is the custom entry, not a drupal.org project
		if (customNames.has(name)) continue;
		const key = projectKey(name).toLowerCase();
		ranIn(key, f.name, arm, () =>
			tested(key, `drupal/${key}`, addonLink({ cms: 'drupal', name: key }))
		);
	}
	for (const pkg of run.packages ?? []) {
		const short = pkg.startsWith('drupal/') ? projectKey(pkg).toLowerCase() : null;
		ranIn(short ?? pkg, f.name, arm, () =>
			tested(short ?? pkg, pkg, addonLink({ cms: 'drupal', name: short ?? pkg }))
		);
	}
	for (const name of customNames) {
		ranIn(`${f.name}:${name}`, f.name, arm, () =>
			tested(`${f.name.split('/')[0]}/${name}`, `${f.name}:${name}`, f.repo, true)
		);
	}
}
// modules the anachron module lane ran on their own, one per record: it is verified when the lane
// checked that it ran, which is a route it owns or, for a module with none, a clean enable and a
// rendered site. A Drupal 7 module keeps its own entry, because its name can be a Drupal 11 core
// module's too
const anachronModules = existsSync(ANACHRON_MODULES)
	? (Object.values(JSON.parse(readFileSync(ANACHRON_MODULES, 'utf8'))) as AnachronRecord[])
	: [];
if (anachronModules.length === 0) console.error(`no anachron module record at ${ANACHRON_MODULES}`);
const forcedAnachron = new Set<string>();
for (const rec of anachronModules) {
	const row = anachronModuleRow(rec);
	if (!row) continue;
	const key = rec.era === 7 ? `${rec.project}:d7` : rec.project;
	const prior = byKey.get(key);
	if (prior?.state === 'verified') continue;
	byKey.set(key, { ...row, runsIn: prior?.runsIn ?? [] });
	forcedAnachron.add(key);
}
const anachronExtensions: Parameters<typeof anachronExtensionRow>[0][] = existsSync(
	ANACHRON_EXTENSIONS
)
	? JSON.parse(readFileSync(ANACHRON_EXTENSIONS, 'utf8'))
	: [];
if (anachronExtensions.length === 0)
	console.error(`no anachron extension record at ${ANACHRON_EXTENSIONS}`);
for (const rec of anachronExtensions) {
	const row = anachronExtensionRow(rec);
	if (byKey.has(row.package)) continue;
	byKey.set(row.package, { ...row, runsIn: [] });
	forcedAnachron.add(row.package);
}
for (const [key, m] of byKey) {
	m.anachron =
		forcedAnachron.has(key) ||
		(m.state !== 'verified' &&
			arms.get(key)?.has('anachron') === true &&
			!arms.get(key)?.has('main'));
}
// add-ons that ran or were tried and that no current record names, from run logs and older records
const addonRuns: AddonRun[] = existsSync(ADDON_RUNS)
	? JSON.parse(readFileSync(ADDON_RUNS, 'utf8'))
	: [];
if (addonRuns.length === 0) console.error(`no add-on run record at ${ADDON_RUNS}`);
for (const rec of addonRuns) {
	for (const { key, runsIn, module } of addonRunRows(rec, fixtures)) {
		const m = byKey.get(key) ?? module;
		byKey.set(key, m);
		for (const name of runsIn) if (!m.runsIn.includes(name)) m.runsIn.push(name);
		if (rec.anachron && m === module) forcedAnachron.add(key);
	}
}
// classic-editor is verified on its own, outside any codebase
const classicEditor: Module = {
	name: 'classic-editor',
	package: 'wordpress/classic-editor',
	cms: 'wordpress',
	state: 'verified',
	verified:
		'Installed from the pinned registry at 1.7.0, activated in a browser, updated to 1.6.7 and rolled back, in a local `wrangler dev` run, once. Not asserted: what the plugin does once active, or any other release.',
	shipping: false,
	custom: false,
	anachron: false,
	link: addonLink({ cms: 'wordpress', name: 'classic-editor' }),
	runsIn: []
};
byKey.set(classicEditor.package, classicEditor);
modules.splice(
	0,
	modules.length,
	...[...byKey.values()].sort((a, b) => a.name.localeCompare(b.name))
);

// #region certification
const previous: Snapshot | null = existsSync(COMMITTED)
	? JSON.parse(readFileSync(COMMITTED, 'utf8'))
	: null;
const { status, from } = await loadStatus({
	file: argOf('status') ?? process.env.CERT_STATUS_FILE
});
const certified = applyCertification(
	fixtures,
	status,
	new Map((previous?.fixtures ?? []).map((f) => [f.id, f.certification]))
);
// #endregion

// a fixture that reached Verified or Deployed keeps it; only Certified may fall, and to Deployed
const next = {
	generated: new Date().toISOString().slice(0, 10),
	modules,
	fixtures: keepTier(certified, previous?.fixtures ?? [])
};
const fell = previous ? drops(previous, next) : [];
if (fell.length) {
	console.error(`a headline count would fall:\n  ${fell.join('\n  ')}`);
	if (OUT === COMMITTED) {
		console.error(`refusing to write ${OUT}`);
		process.exit(1);
	}
}
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify(next, null, '\t') + '\n');
const h = headline(next);
console.log(
	`${h.verifiedModules} verified modules of ${h.modules}, ${h.fixtures} fixtures ` +
		`(${h.verifiedOrBetter} verified, ${h.deployedOrBetter} deployed, ${h.certified} certified; ` +
		`status from ${from}) -> ${OUT}`
);
