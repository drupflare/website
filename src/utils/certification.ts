/** the commit fields a status entry carries; all absent on a status file CI has not written since they existed */
export type CertCommit = {
	state: 'certified' | 'deployed' | 'none';
	date: string;
	head?: string;
	branch?: string;
	tag?: string;
	tag_commit?: string;
	last_certified_by?: string;
	last_certified_date?: string;
	/** the day upstream was first seen past the certified commit */
	moved_at?: string;
};

/** how long a certification holds after upstream moves past it, so the rotation can reach it */
export const GRACE_DAYS = 7;

/** the name and link a fixture row shows in place of its commit */
export type FixtureRef = { kind: 'tag' | 'branch' | 'commit'; name: string; url: string };

/**
 * The state a fixture shows, with the ref and note that go with a certification whose newest commit is
 * not certified. A status without `head` or `last_certified_by` shows its state as it stands. Within
 * {@link GRACE_DAYS} of upstream moving it stays Certified and names the certified commit.
 */
export function displayCertification(
	repo: string,
	e: CertCommit,
	now: Date = new Date()
): { state: CertCommit['state']; ref?: FixtureRef; certNote?: string } {
	const { head, last_certified_by: by } = e;
	if (e.state !== 'certified' || head === undefined || by === undefined) return { state: e.state };
	if (by === head) {
		const ref: FixtureRef | undefined = e.tag
			? { kind: 'tag', name: e.tag, url: `${repo}/releases/tag/${e.tag}` }
			: e.branch
				? { kind: 'branch', name: e.branch, url: `${repo}/tree/${e.branch}` }
				: undefined;
		return ref ? { state: 'certified', ref } : { state: 'certified' };
	}
	const label = e.tag && e.tag_commit === by ? e.tag : by.slice(0, 7);
	const when = e.last_certified_date ? ` on ${e.last_certified_date}` : '';
	const moved = e.moved_at === undefined ? NaN : Date.parse(e.moved_at);
	if (now.getTime() - moved < GRACE_DAYS * 86_400_000)
		return {
			state: 'certified',
			ref: { kind: 'commit', name: by.slice(0, 7), url: `${repo}/commit/${by}` },
			certNote: `Certified at ${label}${when}. Upstream has newer commits, not yet run.`
		};
	return {
		state: 'deployed',
		ref: { kind: 'commit', name: head.slice(0, 7), url: `${repo}/commit/${head}` },
		certNote: `Certified at ${label}${when}. Commit ${head.slice(0, 7)} is newer and not certified yet.`
	};
}
