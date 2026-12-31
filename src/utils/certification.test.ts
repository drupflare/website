import { describe, expect, test } from 'bun:test';
import {
	certificationOf,
	latestCommit,
	latestCommitUrl,
	parseStatus,
	type StatusEntry
} from './certification';

const REPO = 'https://github.com/owner/project';
const C = 'a'.repeat(40);
const H = 'b'.repeat(40);

const entry = (over: Partial<StatusEntry> = {}): StatusEntry => ({
	cms: 'drupal',
	state: 'certified',
	sha: C,
	release: '1.0.0+abc1234',
	plan: 'free',
	date: '2026-12-29',
	at: '2026-12-29T03:00:00.000Z',
	source: 'scheduled',
	streak: 3,
	failing: [],
	last_certified_by: C,
	last_certified_date: '2026-12-29',
	branch: 'main',
	head: C,
	...over
});

const wire = {
	generated: '2026-12-30T00:00:00.000Z',
	intervalDays: 1.5,
	fixtures: {
		farmos: {
			cms: 'drupal',
			state: 'deployed',
			sha: '0d50db55aca98f95046b7dff9ea6d4b2945613ac',
			release: '1.1.0+9fd118a',
			plan: 'free',
			date: '2026-12-18',
			at: '2026-12-18T01:13:59.359Z',
			source: 'manual',
			expires: '2026-12-16',
			streak: 0,
			failing: ['install', 'anon render'],
			head: '7fc39f58e6ac006ec66feb849d708571ea35cd1c',
			tag: '4.1.1',
			tag_commit: '7fc39f58e6ac006ec66feb849d708571ea35cd1c'
		}
	}
};

describe('parseStatus', () => {
	test('reads a status file as the worker writes it, ignoring expires', () => {
		const s = parseStatus(wire);
		expect(s.intervalDays).toBe(1.5);
		expect(s.fixtures.farmos).toMatchObject({
			state: 'deployed',
			plan: 'free',
			streak: 0,
			failing: ['install', 'anon render'],
			tag: '4.1.1'
		});
		expect('expires' in s.fixtures.farmos!).toBe(false);
	});

	test('a file missing a required field throws, so the page reads it as unavailable', () => {
		expect(() => parseStatus({ ...wire, generated: undefined })).toThrow('generated');
		expect(() => parseStatus({ ...wire, intervalDays: '1.5' })).toThrow('intervalDays');
		expect(() => parseStatus({ ...wire, fixtures: [] })).toThrow('fixtures');
		const bad = structuredClone(wire);
		(bad.fixtures.farmos as { state: string }).state = 'expired';
		expect(() => parseStatus(bad)).toThrow('fixture farmos is not one of');
		const noFailing = structuredClone(wire);
		delete (noFailing.fixtures.farmos as { failing?: unknown }).failing;
		expect(() => parseStatus(noFailing)).toThrow('failing');
	});

	test('a fixture entry that is not an object throws', () => {
		expect(() => parseStatus({ ...wire, fixtures: { x: null } })).toThrow('is not an object');
	});
});

describe('the name a certified row shows', () => {
	test('a tagged release is named by its tag', () => {
		const e = entry({ tag: 'v1.2.0', tag_commit: C, branch: 'main' });
		expect(certificationOf(REPO, e, C)).toEqual({
			state: 'certified',
			ref: { kind: 'tag', name: 'v1.2.0', url: `${REPO}/releases/tag/v1.2.0` }
		});
	});

	test('an untagged commit that is still the branch head is named by the branch', () => {
		expect(certificationOf(REPO, entry(), C)).toEqual({
			state: 'certified',
			ref: { kind: 'branch', name: 'main', url: `${REPO}/tree/main` }
		});
	});

	test('a new push turns the branch name into the certified commit, and stays Certified', () => {
		const out = certificationOf(REPO, entry(), H);
		expect(out.state).toBe('certified');
		expect(out.ref).toEqual({ kind: 'commit', name: 'aaaaaaa', url: `${REPO}/commit/${C}` });
		expect(out.note).toBe(
			'Certified at aaaaaaa on 2026-12-29. Upstream has moved to bbbbbbb; the result stands until the next run.'
		);
	});

	test('a tag beats the branch even when the branch head is the same commit', () => {
		const out = certificationOf(REPO, entry({ tag: 'v1.2.0', tag_commit: C }), C);
		expect(out.ref?.kind).toBe('tag');
	});

	test('with no latest read, the status head stands in', () => {
		expect(certificationOf(REPO, entry(), null).ref?.kind).toBe('branch');
		expect(certificationOf(REPO, entry({ head: H }), null).ref).toEqual({
			kind: 'commit',
			name: 'aaaaaaa',
			url: `${REPO}/commit/${C}`
		});
	});

	test('without a branch or head the certified commit is named, with no note', () => {
		const out = certificationOf(REPO, entry({ branch: undefined, head: undefined }));
		expect(out).toEqual({
			state: 'certified',
			ref: { kind: 'commit', name: 'aaaaaaa', url: `${REPO}/commit/${C}` }
		});
	});

	test('a deployed or none entry shows its state with no name', () => {
		expect(certificationOf(REPO, entry({ state: 'deployed' }), C)).toEqual({ state: 'deployed' });
		expect(certificationOf(REPO, entry({ state: 'none' }), C)).toEqual({ state: 'none' });
	});
});

describe('latestCommitUrl and latestCommit', () => {
	test('GitHub and drupalcode are covered, other hosts are not', () => {
		expect(latestCommitUrl('https://github.com/owner/project', 'main')).toBe(
			'https://api.github.com/repos/owner/project/commits/main'
		);
		expect(latestCommitUrl('https://git.drupalcode.org/project/foo', '1.x')).toBe(
			'https://git.drupalcode.org/api/v4/projects/project%2Ffoo/repository/commits/1.x'
		);
		expect(latestCommitUrl('https://example.com/x/y', 'main')).toBeNull();
	});

	test('reads the sha from GitHub and the id from GitLab', async () => {
		const gh = (async () => Response.json({ sha: H })) as typeof fetch;
		expect(await latestCommit(REPO, 'main', gh)).toBe(H);
		const gl = (async () => Response.json({ id: H })) as typeof fetch;
		expect(await latestCommit('https://git.drupalcode.org/project/foo', '1.x', gl)).toBe(H);
	});

	test('a rate limit, an error, a network failure or a bad body gives null', async () => {
		const limited = (async () => new Response('{}', { status: 403 })) as typeof fetch;
		expect(await latestCommit(REPO, 'main', limited)).toBeNull();
		const down = (async () => {
			throw new TypeError('network');
		}) as typeof fetch;
		expect(await latestCommit(REPO, 'main', down)).toBeNull();
		const junk = (async () => Response.json({ sha: 'not a sha' })) as typeof fetch;
		expect(await latestCommit(REPO, 'main', junk)).toBeNull();
		expect(await latestCommit('https://example.com/x/y', 'main')).toBeNull();
	});
});
