<template>
	<div
		v-if="page"
		class="relative"
	>
		<div
			class="hero-glow pointer-events-none absolute inset-x-0 top-0 h-144"
			aria-hidden="true"
		/>

		<div class="relative mx-auto max-w-5xl px-4 sm:px-6">
			<section class="pt-16 pb-16 text-center sm:pt-24 sm:text-left">
				<NuxtImg
					src="/drupflare.png"
					alt="Drupflare"
					width="80"
					height="80"
					class="rise mx-auto size-16 sm:mx-0 sm:size-20"
				/>
				<h1
					class="rise text-highlighted mx-auto mt-8 max-w-4xl text-5xl sm:mx-0 leading-[1.05] font-black tracking-tight sm:text-7xl"
					style="animation-delay: 80ms"
				>
					{{ page.headline }}
					<span
						class="block bg-linear-to-r from-brand-600 to-[#5b8fd6] bg-clip-text pb-1 text-transparent"
						>{{ page.accent }}</span
					>
				</h1>
				<p
					class="rise text-muted mx-auto mt-6 max-w-2xl text-lg leading-relaxed sm:mx-0"
					style="animation-delay: 160ms"
				>
					{{ page.intro }}
				</p>
				<div
					class="rise mt-8 flex flex-wrap justify-center gap-3 sm:justify-start"
					style="animation-delay: 240ms"
				>
					<UButton
						:to="DEPLOY_URL"
						target="_blank"
						rel="noopener noreferrer"
						size="xl"
						icon="i-lucide-rocket"
						class="lift"
					>
						Deploy to Cloudflare
					</UButton>
					<UButton
						:to="DEMO_URL"
						target="_blank"
						rel="noopener noreferrer"
						size="xl"
						color="neutral"
						variant="outline"
						icon="i-lucide-mouse-pointer-click"
						class="lift"
					>
						Try the Demo
					</UButton>
					<UButton
						to="/why"
						size="xl"
						color="neutral"
						variant="ghost"
						trailing-icon="i-lucide-arrow-right"
						class="lift"
					>
						Why Drupflare
					</UButton>
				</div>
				<ul
					class="rise mt-6 flex flex-wrap justify-center gap-2 sm:justify-start"
					style="animation-delay: 320ms"
				>
					<li
						v-for="c in page.cms"
						:key="c.name"
					>
						<UBadge
							:color="c.status === 'In testing' ? 'neutral' : 'primary'"
							variant="subtle"
							size="md"
							>{{ c.name }} · {{ c.status }}</UBadge
						>
					</li>
				</ul>
			</section>

			<section class="stats-band grid grid-cols-2 sm:grid-cols-4">
				<NuxtLink
					v-for="(stat, i) in page.stats"
					:key="stat.value"
					to="/why"
					class="group hover:bg-muted/60 my-2 rounded-lg px-3 py-5 text-center sm:text-left transition-colors duration-200 sm:px-4"
				>
					<p class="wiggle inline-block text-2xl">{{ stat.emoji }}</p>
					<p
						class="font-display mt-2 text-4xl font-black transition-transform duration-200 group-hover:-translate-y-0.5 sm:text-5xl"
						:class="statTone[i % statTone.length]"
					>
						<CountUp :value="stat.value" />
					</p>
					<p class="text-muted group-hover:text-default mt-2 text-sm transition-colors">
						{{ stat.label }}
					</p>
				</NuxtLink>
			</section>

			<section class="mt-24">
				<p
					class="text-primary text-center text-sm font-semibold tracking-wide uppercase sm:text-left"
				>
					<span class="mr-2">☁️</span>Cloudflare-Native
				</p>
				<h2 class="text-highlighted mt-2 text-center text-3xl font-black sm:text-left sm:text-4xl">
					How It Runs
				</h2>
				<p
					class="text-muted mx-auto mt-3 max-w-2xl text-center leading-relaxed sm:mx-0 sm:text-left"
				>
					Every part of a CMS host is a Cloudflare product.
					<strong class="text-primary font-bold">No origin server. Anywhere.</strong>
				</p>
				<ul class="mt-8 grid gap-3 sm:grid-cols-3">
					<li
						v-for="part in primitives"
						:key="part.name"
						class="group border-default motion-safe:hover:-translate-y-1 rounded-xl border bg-linear-to-br p-4 transition duration-200 motion-safe:transition-transform"
						:class="part.wash"
					>
						<p class="flex items-center gap-3">
							<span
								class="grid size-10 shrink-0 place-items-center rounded-lg text-white shadow-md"
								:class="part.tile"
							>
								<UIcon
									:name="part.icon"
									class="size-5"
								/>
							</span>
							<span class="text-highlighted font-semibold">{{ part.name }}</span>
						</p>
						<p class="text-muted mt-2 text-sm">{{ part.blurb }}</p>
					</li>
				</ul>
			</section>

			<section class="mt-24">
				<p
					class="text-primary text-center text-sm font-semibold tracking-wide uppercase sm:text-left"
				>
					<span class="mr-2">🚚</span>Frictionless Conversion
				</p>
				<h2 class="text-highlighted mt-2 text-center text-3xl font-black sm:text-left sm:text-4xl">
					Bring the Site You Have
				</h2>
				<p
					class="text-muted mx-auto mt-3 max-w-2xl text-center leading-relaxed sm:mx-0 sm:text-left"
				>
					<strong class="text-primary font-bold">No rebuild.</strong> drangler reads your server,
					shows you what will change, moves the database and keeps the way back open.
				</p>
				<ol class="mt-8 grid gap-3 sm:grid-cols-4">
					<li
						v-for="(step, i) in steps"
						:key="step.name"
						class="group border-default motion-safe:hover:-translate-y-1 rounded-xl border p-4 transition duration-200 motion-safe:transition-transform"
					>
						<p class="flex items-center justify-between">
							<span
								class="grid size-10 place-items-center rounded-full text-white shadow-md"
								:class="step.tile"
							>
								<UIcon
									:name="step.icon"
									class="size-5"
								/>
							</span>
							<span class="text-dimmed font-mono text-sm">0{{ i + 1 }}</span>
						</p>
						<p class="text-highlighted mt-3 font-semibold">{{ step.name }}</p>
						<p class="text-muted mt-1 text-sm">{{ step.blurb }}</p>
					</li>
				</ol>
				<div
					class="border-brand-500 mt-6 rounded-lg border-l-4 bg-linear-to-r from-brand-500/15 to-transparent p-5"
				>
					<p class="text-highlighted font-semibold">
						<span class="mr-2">⚡</span>All Four in One Command
					</p>
					<p class="text-muted mt-1 text-sm leading-relaxed">
						<code class="text-primary">drangler preview</code> builds a working duplicate of your
						site you can click through.
						<strong class="text-primary font-bold">Read-only on the old server</strong>, so the live
						site never stops.
					</p>
					<pre
						class="bg-default border-default mt-4 overflow-x-auto rounded-md border px-4 py-3 text-sm"
					><code>drangler preview --host deploy@old.example --root /var/www/html</code></pre>
				</div>
				<div class="mt-6 text-center sm:text-left">
					<UButton
						to="/migrate"
						color="neutral"
						variant="outline"
						trailing-icon="i-lucide-arrow-right"
						class="lift"
					>
						How Migration Works
					</UButton>
				</div>
			</section>

			<section class="mt-24">
				<p
					class="text-primary text-center text-sm font-semibold tracking-wide uppercase sm:text-left"
				>
					<span class="mr-2">🔬</span>Evidence, Not Claims
				</p>
				<h2 class="text-highlighted mt-2 text-center text-3xl font-black sm:text-left sm:text-4xl">
					Tested Against Real Sites
				</h2>
				<div class="mt-8 grid gap-3 sm:grid-cols-2">
					<NuxtLink
						v-for="(proof, i) in proofs"
						:key="proof.label"
						to="/fixtures"
						class="group border-default rounded-xl border bg-linear-to-br p-5 transition duration-200 motion-safe:hover:-translate-y-1"
						:class="
							i === 0
								? 'from-[#5b8fd6]/15 hover:border-[#5b8fd6]'
								: 'from-brand-500/15 hover:border-brand-500'
						"
					>
						<p
							class="font-display text-5xl font-black"
							:class="i === 0 ? 'text-[#2a548e] dark:text-[#8db6ee]' : 'text-primary'"
						>
							<CountUp :value="String(proof.value)" />
						</p>
						<p class="text-highlighted mt-2 font-semibold">{{ proof.label }}</p>
						<p class="text-muted mt-1 text-sm">{{ proof.blurb }}</p>
					</NuxtLink>
				</div>
			</section>

			<section class="mt-24">
				<p
					class="text-primary text-center text-sm font-semibold tracking-wide uppercase sm:text-left"
				>
					<span class="mr-2">🔀</span>Compatibility
				</p>
				<h2 class="text-highlighted mt-2 text-center text-3xl font-black sm:text-left sm:text-4xl">
					Mix and Match Versions
				</h2>
				<p
					class="text-muted mx-auto mt-3 max-w-2xl text-center leading-relaxed sm:mx-0 sm:text-left"
				>
					<strong class="text-primary font-bold"
						>Compatibility across versions is a feature.</strong
					>
					Old modules, extensions and themes keep running beside current core, so you do not upgrade
					everything in one move.
				</p>
				<ul class="mt-8 grid gap-3 sm:grid-cols-3">
					<li
						v-for="item in versions"
						:key="item.title"
						class="group border-default motion-safe:hover:-translate-y-1 relative overflow-hidden rounded-xl border bg-linear-to-br p-5 transition duration-200"
						:class="item.wash"
					>
						<span
							class="mb-4 grid size-12 place-items-center rounded-xl text-white shadow-lg ring-1 ring-white/20"
							:class="item.tile"
						>
							<UIcon
								:name="item.icon"
								class="size-6 motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-110"
							/>
						</span>
						<p class="text-highlighted font-semibold">{{ item.title }}</p>
						<p class="text-muted mt-2 text-sm leading-relaxed">{{ item.blurb }}</p>
					</li>
				</ul>
				<p class="text-dimmed mt-4 text-sm leading-relaxed">
					Loading is not the same as working. Each result is one local run unless noted, and the
					known differences are listed in anachron's docs.
				</p>
			</section>

			<section
				class="border-default mt-24 grid gap-6 rounded-xl border bg-linear-to-br from-[#5b8fd6]/15 via-transparent to-brand-500/15 p-6 sm:grid-cols-5 sm:p-8"
			>
				<div class="text-center sm:col-span-2 sm:text-left">
					<p class="text-primary text-sm font-semibold tracking-wide uppercase">
						<span class="mr-2">🏰</span>Self-Hosted
					</p>
					<h2 class="text-highlighted mt-2 text-3xl font-black">Your Servers, Too</h2>
				</div>
				<div class="text-muted text-center leading-relaxed sm:col-span-3 sm:text-left">
					<p>
						Data-residency rules or a campus network? bastion runs
						<strong class="text-primary font-bold"
							>the same release on your own Linux servers</strong
						>
						as one binary, with the TLS, backups and metrics Cloudflare would have provided.
					</p>
					<div class="mt-4 flex flex-wrap justify-center gap-3 sm:justify-start">
						<UButton
							to="/how-to#on-your-own-servers"
							color="neutral"
							variant="outline"
							trailing-icon="i-lucide-arrow-right"
							class="lift"
						>
							Run It On-Premises
						</UButton>
						<UButton
							:to="`${GITHUB_ORG}/bastion`"
							target="_blank"
							rel="noopener noreferrer"
							color="neutral"
							variant="ghost"
							icon="uil:github"
							class="lift"
						>
							bastion
						</UButton>
					</div>
				</div>
			</section>

			<section class="mt-24 grid gap-10 sm:grid-cols-5">
				<div class="sm:col-span-2">
					<p
						class="text-primary text-center text-sm font-semibold tracking-wide uppercase sm:text-left"
					>
						<span class="mr-2">🧡</span>Coming Soon
					</p>
					<h2
						class="text-highlighted mt-2 text-center text-3xl font-black sm:text-left sm:text-4xl"
					>
						Managed Hosting
					</h2>
				</div>
				<div class="text-muted text-center leading-relaxed sm:col-span-3 sm:text-left">
					<ContentRenderer :value="page" />
					<div class="flex flex-wrap justify-center gap-3 pt-2 sm:justify-start">
						<UButton
							v-if="WAITLIST_URL"
							:to="WAITLIST_URL"
							external
							icon="i-lucide-mail"
							class="lift"
						>
							Join the Waitlist
						</UButton>
						<UButton
							to="/how-to"
							color="neutral"
							variant="outline"
							trailing-icon="i-lucide-arrow-right"
							class="lift"
						>
							Run It Yourself
						</UButton>
					</div>
				</div>
			</section>

			<section class="mt-24">
				<p
					class="text-primary text-center text-sm font-semibold tracking-wide uppercase sm:text-left"
				>
					<span class="mr-2">🧭</span>Supported
				</p>
				<h2 class="text-highlighted mt-2 text-center text-3xl font-black sm:text-left sm:text-4xl">
					More Than Drupal
				</h2>
				<p
					class="text-muted mx-auto mt-3 max-w-2xl text-center leading-relaxed sm:mx-0 sm:text-left"
				>
					WordPress and Joomla are stable today. nuxtpress, smoke and MyLoRA are next.
				</p>
				<div
					class="marquee mt-8"
					role="region"
					aria-label="Supported CMSs and projects"
				>
					<ul class="marquee-track flex w-max py-2">
						<li
							v-for="card in marquee"
							:key="card.key"
							class="mr-4 w-64 shrink-0 sm:w-72"
							:class="card.copy && 'motion-reduce:hidden'"
							:aria-hidden="card.copy || undefined"
						>
							<a
								:href="card.url"
								:target="card.url.startsWith('/') ? undefined : '_blank'"
								:rel="card.url.startsWith('/') ? undefined : 'noopener noreferrer'"
								:tabindex="card.copy ? -1 : undefined"
								class="group flex h-full flex-col justify-between rounded-xl p-5 text-white shadow-lg ring-1 ring-white/10 transition-transform duration-200 motion-safe:hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
								:style="{
									backgroundImage: `linear-gradient(150deg, ${card.from}, ${card.to})`
								}"
							>
								<span class="flex items-start justify-between gap-3">
									<span
										class="grid size-12 place-items-center rounded-lg bg-white/15 ring-1 ring-white/25"
									>
										<UIcon
											:name="cardIcons[card.name]"
											class="size-6 motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:rotate-6"
										/>
									</span>
									<span class="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-semibold">
										{{ card.status }}
									</span>
								</span>
								<span class="mt-10 block">
									<span class="block text-xl font-black">{{ card.name }}</span>
									<span class="mt-1 block text-sm leading-relaxed text-white/85">
										{{ card.blurb }}
									</span>
								</span>
							</a>
						</li>
					</ul>
				</div>
			</section>

			<section class="mt-24">
				<p
					class="text-primary text-center text-sm font-semibold tracking-wide uppercase sm:text-left"
				>
					<span class="mr-2">🛠️</span>Today
				</p>
				<h2 class="text-highlighted mt-2 text-center text-3xl font-black sm:text-left sm:text-4xl">
					Open Source, All of It
				</h2>
				<p
					class="text-muted mx-auto mt-3 max-w-2xl text-center leading-relaxed sm:mx-0 sm:text-left"
				>
					<strong class="text-primary font-bold">{{ page.repos.length }} open-source repos</strong>,
					from the interpreter to the CLI. MIT, except dashboard and buildsmith, which are AGPL-3.0.
				</p>
				<template
					v-for="group in repoGroups"
					:key="group.name"
				>
					<h3
						class="text-dimmed mt-8 text-center text-xs font-semibold tracking-wide uppercase sm:text-left"
					>
						{{ group.name }}
					</h3>
					<ul class="border-default divide-default mt-3 divide-y border-y">
						<li
							v-for="repo in group.repos"
							:key="repo.name"
						>
							<a
								:href="`${GITHUB_ORG}/${repo.name}`"
								target="_blank"
								rel="noopener noreferrer"
								class="group -mx-3 flex flex-wrap items-baseline gap-x-4 gap-y-1 rounded-lg px-3 py-4 transition-colors duration-200 hover:bg-linear-to-r hover:from-brand-500/15 hover:to-transparent"
							>
								<span class="w-6 shrink-0 text-lg">{{ repo.emoji }}</span>
								<span
									class="text-highlighted group-hover:text-primary shrink-0 font-mono text-sm font-medium transition duration-200 motion-safe:group-hover:translate-x-1 sm:w-32"
									>{{ repo.name }}</span
								>
								<span
									class="text-muted order-last basis-full pl-10 text-sm sm:order-none sm:flex-1 sm:basis-auto sm:pl-0"
									>{{ repo.blurb
									}}<UBadge
										v-if="repo.license"
										color="neutral"
										variant="outline"
										size="sm"
										class="ml-2 align-middle"
										>{{ repo.license }}</UBadge
									></span
								>
								<UIcon
									name="i-lucide-arrow-up-right"
									class="text-dimmed group-hover:text-primary ml-auto size-4 shrink-0 transition duration-200 motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5 sm:order-last sm:ml-0"
								/>
							</a>
						</li>
					</ul>
				</template>
			</section>

			<section
				id="built-by"
				class="border-default mt-24 grid scroll-mt-24 gap-6 border-t pt-12 sm:grid-cols-5"
			>
				<div
					class="flex flex-col items-center gap-4 text-center sm:col-span-2 sm:items-start sm:text-left"
				>
					<img
						:src="gravatarUrl(256)"
						:alt="PERSON_NAME"
						width="96"
						height="96"
						loading="lazy"
						class="border-default size-24 rounded-full border-2 border-brand-500 shadow-lg shadow-brand-500/20"
					/>
					<div>
						<p class="text-primary text-sm font-semibold tracking-wide uppercase">
							<span class="mr-2">👋</span>Built By
						</p>
						<h2 class="text-highlighted mt-1 text-3xl font-black">
							<a
								:href="PERSON_URL"
								target="_blank"
								rel="noopener noreferrer"
								class="hover:text-primary transition-colors"
								>{{ PERSON_NAME }}</a
							>
						</h2>
						<p class="text-muted mt-1 text-sm">Computer Science at Dartmouth</p>
					</div>
				</div>
				<div class="text-muted space-y-4 text-center leading-relaxed sm:col-span-3 sm:text-left">
					<p>
						<a
							:href="PERSON_URL"
							target="_blank"
							rel="noopener noreferrer"
							class="text-highlighted underline-offset-4 hover:underline"
							>Gregory</a
						>
						started writing code with Drupal and PHP in late 2018, building websites inside
						brightplum, his father's shop. Drupflare is that first framework coming back around: the
						goal is to
						<strong class="text-primary font-bold"
							>run the Drupal sites people already have, unchanged</strong
						>, without a server underneath them.
					</p>
					<p>
						He also built
						<a
							href="https://earth-app.com"
							target="_blank"
							rel="noopener noreferrer"
							class="text-highlighted underline-offset-4 hover:underline"
							>The Earth App</a
						>, a live mobile app aimed at loneliness, spent two summers teaching Computer Science to
						7th through 9th graders in Chicago, and is now at Dartmouth majoring in Computer Science
						with a minor in Quantitative Social Science.
					</p>
					<ul class="flex flex-wrap justify-center gap-2 pt-1 sm:justify-start">
						<li
							v-for="link in PERSON_LINKS"
							:key="link.url"
						>
							<UButton
								:to="link.url"
								:icon="link.icon"
								target="_blank"
								rel="noopener noreferrer"
								color="neutral"
								variant="outline"
								size="sm"
								class="lift"
							>
								{{ link.name }}
							</UButton>
						</li>
						<li>
							<UButton
								:to="`mailto:${PERSON_EMAIL}`"
								icon="i-lucide-mail"
								color="neutral"
								variant="outline"
								size="sm"
								class="lift"
							>
								{{ PERSON_EMAIL }}
							</UButton>
						</li>
					</ul>
				</div>
			</section>
		</div>
	</div>
</template>

<script setup lang="ts">
const page = await usePageContent('/');

useSchemaOrg([
	defineSoftwareApp({
		name: SITE_NAME,
		description: SITE_DESCRIPTION,
		applicationCategory: 'DeveloperApplication',
		operatingSystem: 'Cloudflare Workers',
		url: SITE_URL,
		downloadUrl: WORKER_REPO,
		offers: { price: 0, priceCurrency: 'USD' }
	})
]);

// tile: solid icon chip; wash: a faint gradient card. Full class names so the scanner keeps them.
const statTone = ['text-brand-600', 'text-[#2a548e] dark:text-[#8db6ee]'];

const primitives = [
	{
		icon: 'i-lucide-zap',
		name: 'Workers',
		blurb: 'The front door: routing, redirects, headers and the edge page cache.',
		tile: 'bg-linear-to-br from-brand-500 to-brand-600',
		wash: 'from-brand-500/15 to-transparent hover:border-brand-500'
	},
	{
		icon: 'i-lucide-box',
		name: 'Durable Objects',
		blurb: 'One per site, holding PHP 8.5 as WebAssembly and the site itself.',
		tile: 'bg-linear-to-br from-[#5b8fd6] to-[#2a548e]',
		wash: 'from-[#5b8fd6]/15 to-transparent hover:border-[#5b8fd6]'
	},
	{
		icon: 'i-lucide-database',
		name: 'Durable Object SQLite',
		blurb: "The site's database, inside the same object as PHP. No network hop.",
		tile: 'bg-linear-to-br from-violet-500 to-violet-700',
		wash: 'from-violet-500/15 to-transparent hover:border-violet-500'
	},
	{
		icon: 'i-lucide-package',
		name: 'Workers Assets',
		blurb: 'Core, themes and CSS, served without waking the site.',
		tile: 'bg-linear-to-br from-teal-600 to-teal-700',
		wash: 'from-teal-500/15 to-transparent hover:border-teal-500'
	},
	{
		icon: 'i-lucide-key-round',
		name: 'KV',
		blurb: 'Runtime settings, and stored pages shared across locations.',
		tile: 'bg-linear-to-br from-amber-600 to-amber-700',
		wash: 'from-amber-500/15 to-transparent hover:border-amber-500'
	},
	{
		icon: 'i-lucide-clipboard-list',
		name: 'D1',
		blurb: 'An inventory of every site, once you run more than one.',
		tile: 'bg-linear-to-br from-rose-500 to-rose-700',
		wash: 'from-rose-500/15 to-transparent hover:border-rose-500'
	}
];

const proofs = [
	{
		value: FIGURES.codebases,
		label: 'Real Codebases Tested',
		blurb: 'Government, university, non-profit and product sites, each pinned to a commit.'
	},
	{
		value: FIGURES.tested,
		label: 'Add-ons Tested',
		blurb: `Drupal modules, WordPress plugins and Joomla extensions. ${FIGURES.verified} verified one by one.`
	}
];

// literal names so the icon scanner bundles them
const cardIcons: Record<string, string> = {
	WordPress: 'i-simple-icons-wordpress',
	Joomla: 'i-simple-icons-joomla',
	nuxtpress: 'i-simple-icons-nuxt',
	smoke: 'i-lucide-life-buoy',
	MyLoRA: 'i-lucide-brain'
};

// the track repeats the cards once so the loop has no seam; the copy is hidden from assistive tech
const marquee = [
	...page.value.supported.map((c) => ({ ...c, key: c.name, copy: false })),
	...page.value.supported.map((c) => ({ ...c, key: `${c.name}-copy`, copy: true }))
];

const versions = [
	{
		icon: 'i-simple-icons-drupal',
		tile: 'bg-linear-to-br from-[#0678BE] to-[#024a7a]',
		wash: 'from-[#0678BE]/15 to-transparent hover:border-[#0678BE]',
		title: 'Drupal 7 to 10 on Drupal 11',
		blurb:
			'anachron supplies the hooks and APIs old modules call. In local runs on Drupal 11.4, 60 of 61 modules written for Drupal 7 to 10 installed and passed their module workflow.'
	},
	{
		icon: 'i-simple-icons-joomla',
		tile: 'bg-linear-to-br from-[#F44321] to-[#a52c14]',
		wash: 'from-[#F44321]/15 to-transparent hover:border-[#F44321]',
		title: 'Joomla 3 to 5 on Joomla 4 to 6',
		blurb:
			'Five test extensions install and render on Joomla 5.4 and 6.2. On Joomla 4.4, two of them hit limits in Joomla itself.'
	},
	{
		icon: 'i-simple-icons-wordpress',
		tile: 'bg-linear-to-br from-[#21759B] to-[#124a62]',
		wash: 'from-[#21759B]/15 to-transparent hover:border-[#21759B]',
		title: 'WordPress 4.7 to 7.2 on PHP 8.5',
		blurb:
			'Five WordPress versions run twice, on their original PHP and rewritten for PHP 8.5, and the visible text of their pages has to match.'
	}
];

const repoGroups = [...new Set(page.value.repos.map((r) => r.group ?? ''))].map((name) => ({
	name,
	repos: page.value.repos.filter((r) => (r.group ?? '') === name)
}));

const steps = [
	{
		icon: 'i-lucide-scan-search',
		tile: 'bg-linear-to-br from-brand-500 to-brand-600',
		name: 'Survey',
		blurb: 'Read the current server over SSH. Nothing is written.'
	},
	{
		icon: 'i-lucide-traffic-cone',
		tile: 'bg-linear-to-br from-amber-600 to-amber-700',
		name: 'Verdict',
		blurb: 'GO, GO WITH CHANGES or NO, with a reason for each.'
	},
	{
		icon: 'i-lucide-refresh-cw',
		tile: 'bg-linear-to-br from-[#5b8fd6] to-[#2a548e]',
		name: 'Convert',
		blurb: 'The database moves to SQLite, backed up first.'
	},
	{
		icon: 'i-lucide-rocket',
		tile: 'bg-linear-to-br from-violet-500 to-violet-700',
		name: 'Deploy',
		blurb: 'Cut over with a checklist, and move back any time.'
	}
];
</script>
