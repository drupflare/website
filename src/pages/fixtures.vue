<template>
	<div
		v-if="page"
		class="mx-auto max-w-4xl px-4 sm:px-6"
	>
		<header class="pt-16 pb-6 text-center sm:pt-20 sm:text-left">
			<h1 class="rise text-highlighted text-4xl font-black tracking-tight sm:text-6xl">
				{{ page.headline }}
			</h1>
			<p
				class="rise text-muted mt-5 text-lg leading-relaxed"
				style="animation-delay: 100ms"
			>
				{{ page.intro }}
			</p>
		</header>

		<ContentRenderer :value="page" />

		<section class="border-default mt-12 border-t pt-10">
			<div class="flex flex-wrap items-center justify-between gap-3">
				<h2 class="text-highlighted flex items-center text-2xl font-black">
					<IconTile icon="i-lucide-puzzle" />Add-ons
				</h2>
				<UButton
					color="neutral"
					variant="ghost"
					size="lg"
					class="min-h-11"
					:aria-expanded="showAddons"
					aria-controls="addon-results"
					:trailing-icon="showAddons ? 'i-lucide-chevron-up' : 'i-lucide-chevron-down'"
					:label="showAddons ? 'Hide Results' : 'Show Results'"
					@click="showAddons = !showAddons"
				/>
			</div>
			<p class="text-muted mt-2 text-sm">
				<span class="text-primary text-lg font-black">{{ formatCount(testedAddons) }}</span>
				add-ons tested,
				<span class="text-highlighted font-semibold">{{ formatCount(verifiedAddons) }}</span>
				verified.
			</p>
			<div class="mt-5 flex flex-col gap-3">
				<UInput
					v-model="query"
					icon="i-lucide-search"
					size="xl"
					placeholder="Search add-ons by name or package"
					aria-label="Search Add-ons"
					class="w-full"
				/>
				<div
					class="flex flex-wrap gap-2"
					role="group"
					aria-label="Filter Add-ons"
				>
					<UButton
						v-for="f in addonFilters"
						:key="f.key"
						:color="addonFilter === f.key ? 'primary' : 'neutral'"
						:variant="addonFilter === f.key ? 'solid' : 'outline'"
						size="lg"
						class="min-h-11"
						:aria-pressed="addonFilter === f.key"
						:label="`${f.label} ${formatCount(f.count)}`"
						@click="addonFilter = f.key"
					/>
				</div>
			</div>
			<div
				v-show="showAddons"
				id="addon-results"
			>
				<p
					class="text-muted mt-3 text-sm"
					aria-live="polite"
				>
					{{ formatCount(shownAddons.length) }} of {{ formatCount(addons.length) }} add-ons
				</p>
				<ul class="mt-3 grid items-start gap-2 sm:grid-cols-2 lg:grid-cols-3">
					<li
						v-for="m in shownAddons"
						:key="m.package"
						class="min-w-0"
					>
						<details class="group border-default open:border-primary/50 rounded-lg border">
							<summary class="flex min-h-11 cursor-pointer list-none items-center gap-3 px-4 py-3">
								<span
									class="size-2.5 shrink-0 rounded-full"
									:class="stateDot[m.status]"
									aria-hidden="true"
								/>
								<span class="min-w-0 flex-1">
									<a
										:href="m.link"
										:title="m.name"
										target="_blank"
										rel="noopener noreferrer"
										class="text-highlighted block truncate font-mono text-sm font-medium underline-offset-4 hover:underline"
										@click.stop
										>{{ m.name }}</a
									>
									<span class="mt-1 flex flex-wrap items-center gap-1">
										<CmsBadge :cms="m.cms" />
										<AnachronBadge v-if="m.anachron" />
										<UBadge
											v-if="m.shipping"
											color="neutral"
											variant="subtle"
											size="sm"
											>Ships</UBadge
										>
										<UBadge
											v-if="m.custom"
											color="neutral"
											variant="subtle"
											size="sm"
											>Custom</UBadge
										>
										<UBadge
											v-if="m.runsIn.length"
											color="primary"
											variant="subtle"
											size="sm"
											>In {{ m.runsIn.length }}
											{{ m.runsIn.length === 1 ? 'Codebase' : 'Codebases' }}</UBadge
										>
									</span>
								</span>
								<span
									class="shrink-0 text-xs font-medium"
									:class="stateText[m.status]"
									>{{ stateLabel[m.status] }}</span
								>
								<UIcon
									name="i-lucide-chevron-down"
									class="text-dimmed size-4 shrink-0 transition group-open:rotate-180"
								/>
							</summary>
							<p class="text-muted px-4 pb-2 text-sm">
								<a
									:href="m.link"
									target="_blank"
									rel="noopener noreferrer"
									class="text-highlighted font-mono wrap-anywhere underline-offset-4 hover:underline"
									>{{ m.custom ? m.name : m.package }}</a
								>
								on {{ hostOf(m.link) }}
							</p>
							<p class="text-muted px-4 pb-4 text-sm leading-relaxed wrap-anywhere">
								<template v-if="m.verified">
									<template
										v-for="(part, i) in m.verified.split('`')"
										:key="i"
									>
										<code
											v-if="i % 2"
											class="bg-muted rounded px-1 font-mono text-xs wrap-anywhere"
											>{{ part }}</code
										>
										<template v-else>{{ part }}</template>
									</template>
								</template>
								<template v-else-if="m.status === 'tested'"
									>Ran inside a codebase the lanes tried. No run of its own.</template
								>
								<template v-else>No run yet.</template>
								<template v-if="m.runsIn.length"> Tried in {{ m.runsIn.join(', ') }}.</template>
							</p>
						</details>
					</li>
				</ul>
				<p
					v-if="!shownAddons.length"
					class="text-muted mt-6 text-center text-sm"
				>
					No add-ons match.
				</p>
			</div>
		</section>

		<section class="border-default mt-12 border-t pt-10">
			<div class="flex flex-wrap items-baseline justify-between gap-3">
				<h2 class="text-highlighted flex items-center text-2xl font-black">
					<IconTile
						icon="i-lucide-landmark"
						tone="blue"
					/>Codebases
				</h2>
				<p class="text-muted text-sm">
					<span class="text-primary font-semibold">{{
						certStatus === 'loading' ? 'Loading...' : formatCount(verifiedFixtures)
					}}</span>
					of {{ formatCount(fixtures.length) }} verified<template
						v-if="certStatus === 'ready' && deployedFixtures"
						>, {{ formatCount(deployedFixtures) }} deployed</template
					><template v-if="certStatus === 'ready' && certifiedFixtures"
						>, {{ formatCount(certifiedFixtures) }} certified</template
					><template v-if="certStatus === 'unavailable'"
						>, certification status unavailable</template
					>. Snapshot {{ data.generated }}.
				</p>
			</div>
			<UButton
				color="neutral"
				variant="ghost"
				size="lg"
				class="mt-2 min-h-11"
				trailing-icon="i-lucide-arrow-up-right"
				label="How Codebases Are Scored"
				@click="showMore = true"
			/>
			<UModal
				v-model:open="showMore"
				title="How Codebases Are Scored"
				description="Thirteen capabilities, each recorded as it happened."
				:ui="{ content: 'max-w-2xl' }"
			>
				<template #body>
					<div class="text-muted text-sm leading-relaxed">
						<p>A site that edits content in production needs these:</p>
						<ul class="mt-1 list-disc space-y-1 pl-5">
							<li
								v-for="c in editorial"
								:key="c.key"
							>
								<span class="text-highlighted font-medium">{{ c.label }}</span>: {{ c.why }}
							</li>
						</ul>
						<p class="mt-3">Any site can run without these:</p>
						<ul class="mt-1 list-disc space-y-1 pl-5">
							<li
								v-for="c in optional"
								:key="c.key"
							>
								<span class="text-highlighted font-medium">{{ c.label }}</span>: {{ c.why }}
							</li>
						</ul>
						<p class="mt-3">
							A partial badge is amber when everything missing is on those lists, and red when
							install, container build, rendering or form submit is missing.
						</p>
					</div>
				</template>
			</UModal>
			<div class="mt-6 flex flex-wrap items-center justify-between gap-3">
				<h3 class="text-highlighted text-lg font-bold">Certification</h3>
				<UButton
					color="neutral"
					variant="ghost"
					size="lg"
					class="min-h-11"
					trailing-icon="i-lucide-circle-help"
					label="What is this?"
					@click="showCertification = true"
				/>
			</div>
			<p
				v-if="certStatus === 'unavailable'"
				class="text-error mt-2 text-sm"
			>
				The certification status is unavailable right now. Certified and Deployed results return
				when it loads.
			</p>
			<UModal
				v-model:open="showCertification"
				title="Certification"
				:ui="{ content: 'max-w-xl' }"
			>
				<template #body>
					<p class="text-muted text-sm leading-relaxed">
						A project is Certified when its last three deployed runs all passed. Every day CI runs
						five projects, once each, in this order: not run in the past seven days, never run,
						failed one of its last two runs, passed its last run, then failed its last three. Within
						each group the one run longest ago goes first. Nothing is declared in advance and nothing
						expires: a result stands until the next run. A run that never reached a site does not count
						toward either three.
					</p>
				</template>
			</UModal>
			<div class="mt-3 flex flex-col gap-3">
				<UInput
					v-model="fixtureQuery"
					icon="i-lucide-search"
					size="xl"
					placeholder="Search by name, shape, version or commit"
					aria-label="Search Codebases"
					class="w-full"
				/>
				<div
					class="flex flex-wrap gap-2"
					role="group"
					aria-label="Filter Codebases By Status"
				>
					<UButton
						v-for="f in fixtureFilters"
						:key="f.key"
						:color="fixtureFilter === f.key ? 'primary' : 'neutral'"
						:variant="fixtureFilter === f.key ? 'solid' : 'outline'"
						size="lg"
						class="min-h-11"
						:aria-pressed="fixtureFilter === f.key"
						:label="`${f.label} ${formatCount(f.count)}`"
						@click="fixtureFilter = f.key"
					/>
				</div>
				<div
					class="flex flex-wrap items-center gap-2"
					role="group"
					aria-label="Filter Codebases By Tag"
				>
					<span class="text-muted text-sm">Tags</span>
					<UButton
						v-for="t in tagFilters"
						:key="t.key"
						:color="tagFilter === t.key ? 'primary' : 'neutral'"
						:variant="tagFilter === t.key ? 'solid' : 'outline'"
						size="md"
						class="min-h-11"
						:aria-pressed="tagFilter === t.key"
						:label="`${t.label} ${formatCount(t.count)}`"
						@click="tagFilter = tagFilter === t.key ? '' : t.key"
					/>
				</div>
				<p
					class="text-muted text-sm"
					aria-live="polite"
				>
					{{ formatCount(shownFixtures) }} of {{ formatCount(fixtures.length) }} codebases
				</p>
			</div>
			<div
				id="fixture-list"
				class="border-default mt-3 overflow-x-auto rounded-lg border"
			>
				<table class="w-full text-sm">
					<thead class="bg-muted text-left">
						<tr>
							<th class="text-highlighted px-4 py-2 font-semibold">Codebase</th>
							<th class="text-highlighted px-4 py-2 font-semibold">Version</th>
							<th class="text-highlighted px-4 py-2 font-semibold">Status</th>
						</tr>
					</thead>
					<tbody class="divide-default divide-y">
						<template
							v-for="g in groups"
							:key="g.key"
						>
							<tr class="bg-muted">
								<th
									colspan="3"
									class="text-highlighted px-4 py-2 text-left text-xs font-semibold tracking-wide uppercase"
								>
									{{ g.label }}
									<span class="text-muted font-normal">{{ formatCount(g.rows.length) }}</span>
									<UButton
										v-if="g.key === 'pending' && !pendingAsked"
										color="neutral"
										variant="link"
										size="xs"
										class="ml-2"
										:label="showPending ? 'Hide' : 'Show'"
										:aria-expanded="showPending"
										@click="showPending = !showPending"
									/>
								</th>
							</tr>
							<tr
								v-for="f in g.key === 'pending' && !pendingAsked && !showPending ? [] : g.rows"
								:key="f.id"
							>
								<td class="px-4 py-2">
									<a
										:href="f.repo.startsWith('http') ? f.repo : undefined"
										target="_blank"
										rel="noopener noreferrer"
										class="text-highlighted font-medium underline-offset-4 hover:underline"
										>{{ f.name }}</a
									>
									<div class="mt-1 flex flex-wrap items-center gap-1">
										<CmsBadge :cms="f.cms" />
										<AnachronBadge v-if="f.anachron" />
										<span class="text-dimmed text-xs capitalize">{{ f.shape }}</span>
									</div>
								</td>

								<td class="text-muted px-4 py-2 font-mono text-xs">
									<UTooltip
										v-if="versionOf(f.core).note"
										:text="versionOf(f.core).note"
										:content="{ side: 'top' }"
										:ui="{ content: 'h-auto max-w-72 py-2 whitespace-normal' }"
									>
										<span
											tabindex="0"
											class="cursor-help underline decoration-dotted underline-offset-4"
											>{{ versionOf(f.core).text }}</span
										>
									</UTooltip>
									<template v-else>{{ f.core }}</template>
									<div>
										<a
											:href="
												f.ref?.url ??
												(f.repo.startsWith('http') ? `${f.repo}/commit/${f.sha}` : undefined)
											"
											target="_blank"
											rel="noopener noreferrer"
											class="text-dimmed hover:text-primary font-mono text-xs"
											>{{ f.ref?.name ?? f.sha.slice(0, 8) }}</a
										>
									</div>
								</td>

								<td class="px-4 py-2">
									<div class="flex flex-wrap items-center gap-1.5">
										<UPopover
											v-if="hasDetail(f)"
											:content="{ side: 'left', align: 'start' }"
											:ui="{
												content:
													'max-h-80 w-80 max-w-[calc(100vw-2rem)] overflow-y-auto p-3 whitespace-normal'
											}"
										>
											<button
												type="button"
												class="cursor-pointer rounded-md"
												:aria-label="`Details for ${f.name}`"
											>
												<UBadge
													:color="statusColor(f)"
													variant="subtle"
													size="sm"
													:leading-icon="f.certified ? 'i-lucide-award' : undefined"
													:ui="f.certified ? { base: 'bg-certified/10 text-certified' } : undefined"
													>{{ badgeText(f) }}</UBadge
												>
											</button>
											<template #content>
												<div class="space-y-1.5 text-xs leading-snug wrap-anywhere">
													<p v-if="f.certified">
														Three deployed runs in a row passed every capability on the
														{{ f.run?.plan }} plan. Last run
														{{ formatRunTime(f.run?.at, f.run?.date ?? '')
														}}{{ runSource(f.run) ? `, ${runSource(f.run)}` : '' }}.
													</p>
													<p v-else-if="f.state === 'deployed'">
														Passed on a Worker deployed to a Cloudflare account.
													</p>
													<p v-else-if="f.state === 'verified'">
														Passed in a local <code>wrangler dev</code>. Not yet run on a deployed
														Worker.
													</p>
													<p v-if="f.anachron">
														Run with anachron, which loads code written for an older core.
													</p>
													<p v-if="f.certNote">{{ f.certNote }}</p>
													<p v-if="f.run?.release">Last run on worker {{ f.run.release }}.</p>
													<p v-if="f.note">{{ f.note }}</p>
													<p v-if="f.baseOnly">Base site only: none of its add-ons were enabled.</p>
													<p v-if="f.tested.length">
														<span class="text-highlighted font-semibold">Passed:</span>
														{{ f.tested.join(', ') }}
													</p>
													<p
														v-for="m in f.missing"
														:key="m.reason"
													>
														<span class="text-highlighted font-semibold"
															>{{ m.caps.length === f.total ? 'All' : m.caps.join(', ') }}:</span
														>
														{{ m.reason }}
													</p>
													<p v-if="f.credential">
														<span class="text-highlighted font-semibold">*</span>
														Needs read access to {{ f.credential }}. The test rig has none.
													</p>
												</div>
											</template>
										</UPopover>
										<UBadge
											v-else
											:color="statusColor(f)"
											variant="subtle"
											size="sm"
											>{{ badgeText(f) }}</UBadge
										>
										<UTooltip
											v-if="f.certified && f.run?.plan === 'paid'"
											text="Certified on the paid plan. A pass on paid does not count toward free."
											:content="{ side: 'top' }"
											:ui="{ content: 'h-auto max-w-72 py-2 whitespace-normal' }"
										>
											<UBadge
												color="neutral"
												variant="outline"
												size="sm"
												tabindex="0"
												class="cursor-help"
												>Paid</UBadge
											>
										</UTooltip>
									</div>
									<details
										v-if="f.failing.length"
										class="text-error mt-1 max-w-64 text-xs"
									>
										<summary class="cursor-pointer">
											Failing in the latest run ({{ f.failing.length }})
										</summary>
										<p class="wrap-anywhere mt-1">{{ f.failing.join(', ') }}</p>
									</details>
								</td>
							</tr>
						</template>
					</tbody>
				</table>
			</div>
			<p
				v-if="!shownFixtures"
				class="text-muted mt-6 text-center text-sm"
			>
				No codebases match.
			</p>
		</section>
	</div>
</template>

<script setup lang="ts">
import data from '~/data/fixtures.json';
import {
	certificationOf,
	fetchStatus,
	latestCommit,
	type FixtureRef,
	type StatusEntry,
	type StatusFile
} from '../utils/certification';

const page = await usePageContent('/fixtures');

// verified, partial (most capabilities first), blocked, pending; certified and deployed come from the status file
const rank = (f: (typeof data.fixtures)[number]) =>
	f.state === 'verified'
		? 0
		: f.state === 'partial' && f.passed > 0
			? 1
			: f.state === 'partial'
				? 2
				: f.state === 'blocked' || f.state === 'needs-upgrade'
					? 3
					: 4;
const fixtures = [...data.fixtures].sort((a, b) => rank(a) - rank(b) || b.passed - a.passed);
type Status = 'verified' | 'tested' | 'untested';
const addons = data.modules.map((m) => ({
	...m,
	status: (m.state === 'verified'
		? 'verified'
		: m.state === 'tested' || m.runsIn.length
			? 'tested'
			: 'untested') as Status
}));
const verifiedAddons = addons.filter((m) => m.status === 'verified').length;
const testedAddons = addons.filter((m) => m.status !== 'untested').length;
const untestedAddons = addons.length - testedAddons;

// a lane records a version with its provenance in parentheses; the table shows the version and
// keeps the rest in a tooltip
const versionOf = (core: string) => {
	const m = /^(.*?)\s*\((.+)\)\s*$/.exec(core);
	if (!m) return { text: core, note: '' };
	const note = m[2]!;
	return { text: m[1]!, note: note.charAt(0).toUpperCase() + note.slice(1) };
};

const hostOf = (link: string) =>
	link.includes('drupal.org')
		? 'drupal.org'
		: link.includes('wordpress.org')
			? 'wordpress.org'
			: link.includes('extensions.joomla.org')
				? 'the Joomla Extensions Directory'
				: link.includes('github.com')
					? 'GitHub'
					: 'Packagist';
const stateLabel: Record<Status, string> = {
	verified: 'Verified',
	tested: 'Tested',
	untested: 'Untested'
};
const stateDot: Record<Status, string> = {
	verified: 'bg-primary',
	tested: 'bg-neutral-900 dark:bg-white',
	untested: 'bg-neutral-500'
};
const stateText: Record<Status, string> = {
	verified: 'text-primary',
	tested: 'text-neutral-900 dark:text-white',
	untested: 'text-dimmed'
};
const cmsLabels: Record<string, string> = {
	drupal: 'Drupal',
	wordpress: 'WordPress',
	joomla: 'Joomla',
	laravel: 'Laravel',
	symfony: 'Symfony'
};
const addonFilters = [
	{ key: 'all', label: 'All', count: addons.length },
	{ key: 'verified', label: 'Verified', count: verifiedAddons },
	{ key: 'tested', label: 'Tested', count: addons.filter((m) => m.status === 'tested').length },
	{ key: 'untested', label: 'Untested', count: untestedAddons },
	...Object.entries(cmsLabels).map(([key, label]) => ({
		key,
		label,
		count: addons.filter((m) => m.cms === key).length
	})),
	{ key: 'anachron', label: 'Anachron', count: addons.filter((m) => m.anachron).length },
	{ key: 'codebase', label: 'In a Codebase', count: addons.filter((m) => m.runsIn.length).length },
	{ key: 'custom', label: 'Custom', count: addons.filter((m) => m.custom).length }
].filter((f) => f.key === 'all' || f.count > 0);

const showMore = ref(false);
const showCertification = ref(false);
const showPending = ref(false);
const showAddons = ref(false);
const fixtureQuery = ref('');
const fixtureFilter = ref('all');
const tagFilter = ref('');
const addonFilter = ref('all');
const query = ref('');
// the results stay hidden until asked for, and a search or a filter asks for them
watch([query, addonFilter], ([q, f]) => {
	if (q.trim() || f !== 'all') showAddons.value = true;
});
const shownAddons = computed(() => {
	const q = query.value.trim().toLowerCase();
	return addons.filter(
		(m) =>
			(addonFilter.value === 'all' ||
				(addonFilter.value === 'codebase'
					? m.runsIn.length > 0
					: addonFilter.value === 'custom'
						? m.custom
						: addonFilter.value === 'anachron'
							? m.anachron
							: addonFilter.value in cmsLabels
								? m.cms === addonFilter.value
								: m.status === addonFilter.value)) &&
			(!q || m.name.toLowerCase().includes(q) || m.package.toLowerCase().includes(q))
	);
});
type Row = (typeof fixtures)[number] & {
	certified: boolean;
	failing: string[];
	run?: StatusEntry;
	ref?: FixtureRef;
	certNote?: string;
};
// undefined while the status file loads, null when it could not be read
const status = ref<StatusFile | null | undefined>(undefined);
// the newest commit of each certified branch as the upstream reports it; null when that read failed
const latest = ref<Record<string, string | null>>({});
const certStatus = computed(() =>
	status.value === undefined ? 'loading' : status.value === null ? 'unavailable' : 'ready'
);
onMounted(async () => {
	try {
		status.value = await fetchStatus();
	} catch {
		status.value = null;
		return;
	}
	const repos = new Map(data.fixtures.map((f) => [f.id, f.repo]));
	const branches = Object.entries(status.value.fixtures).filter(
		([id, e]) => e.state === 'certified' && e.branch && repos.has(id)
	);
	await Promise.all(
		branches.map(async ([id, e]) => {
			latest.value = { ...latest.value, [id]: await latestCommit(repos.get(id)!, e.branch!) };
		})
	);
});
// the status file decides Certified and Deployed; until it loads, or when it cannot be read, the snapshot's catalogue state stands
const live = computed<Row[]>(() =>
	fixtures.map((f) => {
		const e = status.value?.fixtures[f.id];
		if (!e) return { ...f, certified: false, failing: [] };
		const shown = certificationOf(f.repo, e, latest.value[f.id] ?? null);
		const deployed = shown.state === 'certified' || shown.state === 'deployed';
		return {
			...f,
			state: deployed ? 'deployed' : f.state,
			certified: shown.state === 'certified',
			failing: deployed ? e.failing : [],
			run: deployed ? e : undefined,
			ref: shown.ref,
			certNote: shown.note
		};
	})
);
// the text a status cell shows: the state once the file has answered, else Loading...
const badgeText = (f: Row) => (certStatus.value === 'loading' ? 'Loading...' : statusLabel(f));
const runSource = (run?: StatusEntry) =>
	run?.source === 'manual' ? 'run by hand' : run?.source === 'scheduled' ? 'scheduled run' : '';
// a codebase is in exactly one status group; the CMS and anachron are tags, not groups
const groupLabels: Record<string, string> = {
	certified: 'Certified',
	deployed: 'Deployed',
	verified: 'Verified',
	partial: 'Partial',
	blocked: 'Blocked',
	pending: 'Pending'
};
const groupOf = (f: Row) =>
	f.certified ? 'certified' : f.state === 'needs-upgrade' ? 'blocked' : f.state;
const hasTag = (f: Row, tag: string) => (tag === 'anachron' ? f.anachron : f.cms === tag);
const matchesQuery = (f: Row) => {
	const q = fixtureQuery.value.trim().toLowerCase();
	return (
		!q ||
		[f.name, f.id, f.shape, f.core, f.sha, statusLabel(f), cmsLabels[f.cms] ?? f.cms].some((v) =>
			v.toLowerCase().includes(q)
		)
	);
};
const groups = computed(() =>
	Object.entries(groupLabels)
		.map(([key, label]) => ({
			key,
			label,
			rows: live.value.filter(
				(f) =>
					groupOf(f) === key &&
					(fixtureFilter.value === 'all' || fixtureFilter.value === key) &&
					(!tagFilter.value || hasTag(f, tagFilter.value)) &&
					matchesQuery(f)
			)
		}))
		.filter((g) => g.rows.length)
);
const shownFixtures = computed(() => groups.value.reduce((n, g) => n + g.rows.length, 0));
// a search or a filter asks for pending rows, so they open on their own
const pendingAsked = computed(
	() => !!fixtureQuery.value.trim() || fixtureFilter.value !== 'all' || !!tagFilter.value
);
const fixtureFilters = computed(() => [
	{ key: 'all', label: 'All', count: live.value.length },
	...Object.entries(groupLabels)
		.map(([key, label]) => ({
			key,
			label,
			count: live.value.filter((f) => groupOf(f) === key).length
		}))
		.filter((f) => f.count)
]);
const tagFilters = computed(() =>
	[
		...Object.entries(cmsLabels).map(([key, label]) => ({
			key,
			label,
			count: live.value.filter((f) => hasTag(f, key)).length
		})),
		{ key: 'anachron', label: 'Anachron', count: live.value.filter((f) => f.anachron).length }
	].filter((t) => t.count)
);
const certifiedFixtures = computed(() => live.value.filter((f) => f.certified).length);
const deployedFixtures = computed(
	() => live.value.filter((f) => f.state === 'deployed' || f.certified).length
);
const verifiedFixtures = computed(
	() => live.value.filter((f) => f.state === 'verified').length + deployedFixtures.value
);

// needed by a site that edits content in production; one that does not is viable without them
const editorial = [
	{
		key: 'entity crud',
		label: 'Entity CRUD',
		why: 'creating, editing and deleting content through the admin.'
	},
	{
		key: 'file rw',
		label: 'File rw',
		why: 'storing uploads and reading them back.'
	},
	{
		key: 'queue cron',
		label: 'Queue cron',
		why: "cron maintenance and the queues editors' work feeds, such as search indexing."
	}
];
// capabilities any production site can do without; missing anything else is on the critical path
const optional = [
	{
		key: 'cache rebuild',
		label: 'Cache rebuild',
		why: "the admin's clear-caches button. Drupflare invalidates cached pages itself when content or configuration changes."
	},
	{
		key: 'outbound http',
		label: 'Outbound HTTP',
		why: 'only for a site that calls an outside service, such as update checks or a remote API.'
	},
	{
		key: 'update',
		label: 'Update',
		why: 'serving does not need it; upgrading add-ons safely does.'
	},
	{
		key: 'config import',
		label: 'Config import',
		why: 'only for a team that deploys through config sync.'
	},
	{
		key: 'module workflow',
		label: 'Add-on workflow',
		why: 'drangler can enable add-ons instead of the admin UI.'
	}
];
const optionalKeys = new Set([...editorial, ...optional].map((c) => c.key));
const critical = (f: Row) => f.missing.some((m) => m.caps.some((c) => !optionalKeys.has(c)));
const hasDetail = (f: Row) =>
	f.tested.length + f.missing.length > 0 ||
	!!f.credential ||
	!!f.note ||
	f.certified ||
	!!f.certNote ||
	f.anachron;

const statusColor = (f: Row) =>
	f.certified
		? 'neutral'
		: f.state === 'deployed'
			? 'success'
			: f.state === 'verified'
				? 'primary'
				: f.state === 'blocked' || f.state === 'needs-upgrade'
					? 'error'
					: f.state === 'partial'
						? f.passed === 0 || critical(f)
							? 'error'
							: 'warning'
						: 'neutral';

const statusLabel = (f: Row) =>
	f.certified
		? 'Certified'
		: f.state === 'deployed'
			? 'Deployed'
			: f.state === 'verified'
				? 'Verified'
				: f.state === 'partial'
					? f.passed === 0
						? 'Unsupported'
						: `${f.passed} of ${f.total} Capabilities`
					: f.state === 'needs-upgrade'
						? 'Needs Upgrade to 11'
						: f.state === 'blocked'
							? 'Blocked'
							: f.credential
								? 'Pending*'
								: 'Pending';
</script>
