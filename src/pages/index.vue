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
			<section class="pt-14 pb-10 text-center sm:pt-16 sm:text-left">
				<h1
					class="rise text-highlighted mx-auto max-w-4xl text-5xl leading-[1.05] font-black tracking-tight sm:mx-0 sm:text-7xl"
					style="animation-delay: 80ms"
				>
					{{ page.headline }}
					<span class="orange-steps block bg-clip-text pb-1 text-transparent">{{
						page.accent
					}}</span>
				</h1>
				<p
					class="rise text-highlighted mt-6 text-2xl font-bold sm:text-3xl"
					style="animation-delay: 140ms"
				>
					{{ page.mission }}
				</p>
				<p
					class="rise text-muted mx-auto mt-3 max-w-2xl text-lg leading-relaxed sm:mx-0"
					style="animation-delay: 200ms"
				>
					{{ page.intro }}
				</p>
				<div
					class="rise mt-8 flex flex-wrap justify-center gap-3 sm:justify-start"
					style="animation-delay: 260ms"
				>
					<UButton
						:to="DEPLOY_URL"
						target="_blank"
						rel="noopener noreferrer"
						size="xl"
						icon="i-lucide-rocket"
						class="lift"
					>
						Deploy Free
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
						See the Numbers
					</UButton>
				</div>
			</section>

			<section class="stats-band grid grid-cols-2 lg:grid-cols-4">
				<NuxtLink
					v-for="stat in page.stats"
					:key="stat.label"
					to="/why"
					class="group hover:bg-muted/60 my-2 flex flex-col items-center justify-end rounded-lg px-2 py-6 text-center transition-colors duration-200"
				>
					<span class="text-dimmed h-5 text-sm font-semibold tracking-wide uppercase">{{
						stat.kicker
					}}</span>
					<span
						class="font-display orange-steps bg-clip-text text-4xl leading-tight font-black tracking-tight text-transparent transition-transform duration-200 group-hover:-translate-y-1 sm:text-6xl lg:text-5xl"
					>
						<CountUp :value="stat.value" />
					</span>
					<span class="text-default mt-2 text-base font-semibold">{{ stat.label }}</span>
				</NuxtLink>
			</section>

			<section class="mt-24 text-center">
				<h2 class="text-highlighted text-3xl font-black sm:text-4xl">
					What 1,000 Sites Cost a Month
				</h2>
				<div class="mt-10 grid items-end gap-8 sm:grid-cols-2">
					<div class="border-default rounded-2xl border p-8">
						<p
							class="font-display text-dimmed decoration-brand-500 text-6xl font-black tracking-tight line-through decoration-4 sm:text-7xl"
						>
							$58,200
						</p>
						<p class="text-muted mt-3 text-lg">on traditional servers</p>
					</div>
					<div class="border-brand-500 wash-orange rounded-2xl border-2 p-8">
						<p class="font-display text-primary text-7xl font-black tracking-tight sm:text-8xl">
							<CountUp value="$5.80" />
						</p>
						<p class="text-highlighted mt-3 text-lg font-semibold">on Drupflare</p>
					</div>
				</div>
				<p class="text-highlighted mt-6 text-xl font-bold">Just one site? Start at $0.</p>
				<p class="text-dimmed mt-2 text-xs">
					10,000 views per site. Traditional means a small server in each of three regions.
				</p>
			</section>

			<section class="mt-24">
				<h2 class="text-highlighted text-center text-3xl font-black sm:text-left sm:text-4xl">
					Fast Wherever Your Visitors Are
				</h2>
				<p class="text-muted mt-3 text-center text-lg sm:text-left">
					How much faster than a single server, by where the visitor is.
				</p>
				<ul class="mt-8 space-y-3">
					<li
						v-for="place in distances"
						:key="place.where"
						class="grid grid-cols-[1fr_auto] items-center gap-x-4 sm:grid-cols-[14rem_1fr_9rem]"
					>
						<span class="text-default font-semibold">{{ place.where }}</span>
						<span
							class="bg-muted order-last col-span-2 mt-1 h-4 overflow-hidden rounded-full sm:order-none sm:col-span-1 sm:mt-0"
						>
							<span
								class="orange-steps block h-full rounded-full"
								:style="{ width: place.width }"
							/>
						</span>
						<span class="font-display text-primary text-right text-3xl font-black sm:text-4xl">
							<CountUp :value="place.faster" />
						</span>
					</li>
				</ul>
			</section>

			<section class="mt-24">
				<h2 class="text-highlighted text-center text-3xl font-black sm:text-left sm:text-4xl">
					Less to Worry About
				</h2>
				<ul class="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
					<li
						v-for="benefit in benefits"
						:key="benefit.name"
						class="group border-default rounded-xl border p-5 transition duration-200 motion-safe:hover:-translate-y-1"
						:class="`wash-${benefit.tone}`"
					>
						<IconTile
							:icon="benefit.icon"
							:tone="benefit.tone"
							size="lg"
						/>
						<p class="text-highlighted mt-4 text-lg font-bold">{{ benefit.name }}</p>
						<p class="text-muted mt-1 text-sm leading-relaxed">{{ benefit.blurb }}</p>
					</li>
				</ul>
			</section>

			<section class="mt-24">
				<h2 class="text-highlighted text-center text-3xl font-black sm:text-left sm:text-4xl">
					Mix and Match Versions
				</h2>
				<p class="text-muted mt-3 text-center text-lg leading-relaxed sm:text-left">
					Keep the old pieces and run the newest release. Upgrade one part at a time, or never.
					Powered by
					<a
						:href="`${GITHUB_ORG}/anachron`"
						target="_blank"
						rel="noopener noreferrer"
						class="font-bold text-[#2a548e] underline-offset-4 hover:underline dark:text-[#8db6ee]"
						>anachron</a
					>.
				</p>
				<ul class="mt-8 space-y-3">
					<li
						v-for="lane in lanes"
						:key="lane.name"
						class="wash-blue border-default rounded-2xl border p-5"
					>
						<div class="flex flex-col items-center gap-4 sm:flex-row">
							<p class="text-highlighted flex w-40 items-center gap-2 text-lg font-bold">
								<UIcon
									:name="lane.icon"
									class="size-6"
								/>
								{{ lane.name }}
							</p>
							<ul
								class="flex flex-1 flex-wrap justify-center gap-2 sm:justify-start"
								:aria-label="`Older ${lane.name} versions`"
							>
								<li
									v-for="old in lane.from"
									:key="old"
									class="font-display rounded-lg border border-[#5b8fd6] px-4 py-2 text-xl font-black text-[#2a548e] dark:text-[#8db6ee]"
								>
									{{ old }}
								</li>
							</ul>
							<UIcon
								name="i-lucide-arrow-right"
								class="text-dimmed size-7 shrink-0 rotate-90 sm:rotate-0"
							/>
							<p
								class="font-display from-brand-500 to-brand-700 w-40 shrink-0 rounded-xl bg-linear-to-br px-4 py-3 text-center text-2xl font-black text-white shadow-lg"
							>
								{{ lane.onto }}
							</p>
						</div>
						<p class="text-muted mt-3 text-center text-sm sm:text-left">{{ lane.proof }}</p>
					</li>
				</ul>
			</section>

			<section class="mt-24">
				<h2 class="text-highlighted text-center text-3xl font-black sm:text-left sm:text-4xl">
					Bring the Site You Have
				</h2>
				<p class="text-muted mt-3 text-center text-lg sm:text-left">
					<strong class="text-primary font-bold">No rebuild.</strong> Your live site stays up the
					whole time.
				</p>
				<ol class="mt-8 grid gap-3 sm:grid-cols-4">
					<li
						v-for="(step, i) in steps"
						:key="step.name"
						class="group border-default rounded-xl border p-4 transition duration-200 motion-safe:transition-transform motion-safe:hover:-translate-y-1"
					>
						<p class="flex items-center justify-between">
							<IconTile
								:icon="step.icon"
								:tone="step.tone"
							/>
							<span class="text-dimmed font-mono text-sm">0{{ i + 1 }}</span>
						</p>
						<p class="text-highlighted mt-3 font-semibold">{{ step.name }}</p>
						<p class="text-muted mt-1 text-sm">{{ step.blurb }}</p>
					</li>
				</ol>
				<div class="mt-6 text-center sm:text-left">
					<UButton
						to="/migrate"
						color="neutral"
						variant="outline"
						trailing-icon="i-lucide-arrow-right"
						class="lift"
					>
						How Moving Works
					</UButton>
				</div>
			</section>

			<section class="mt-24">
				<h2 class="text-highlighted text-center text-3xl font-black sm:text-left sm:text-4xl">
					Your Add-ons Come With You
				</h2>
				<div class="mt-8 grid gap-3 sm:grid-cols-3">
					<NuxtLink
						v-for="proof in proofs"
						:key="proof.label"
						to="/fixtures"
						class="group border-default wash-orange hover:border-brand-500 rounded-xl border p-6 text-center transition duration-200 motion-safe:hover:-translate-y-1"
					>
						<p class="font-display text-primary text-6xl font-black tracking-tight">
							<CountUp :value="proof.value" />
						</p>
						<p class="text-highlighted mt-3 font-semibold">{{ proof.label }}</p>
					</NuxtLink>
				</div>
			</section>

			<section class="mt-24">
				<h2 class="text-highlighted text-center text-3xl font-black sm:text-left sm:text-4xl">
					Host It Your Way
				</h2>
				<ul class="mt-8 grid gap-4 lg:grid-cols-3">
					<li
						v-for="plan in plans"
						:key="plan.name"
						class="border-default flex flex-col rounded-2xl border p-6"
						:class="[`wash-${plan.tone}`, plan.featured && 'border-brand-500 border-2']"
					>
						<p class="flex items-center gap-3">
							<IconTile
								:icon="plan.icon"
								:tone="plan.tone"
								size="lg"
							/>
							<span class="text-highlighted text-xl font-bold">{{ plan.name }}</span>
						</p>
						<p class="font-display text-highlighted mt-5 text-5xl font-black">{{ plan.price }}</p>
						<p class="text-muted mt-1">{{ plan.line }}</p>
						<ul class="mt-5 mb-6 space-y-2 text-sm">
							<li
								v-for="point in plan.points"
								:key="point"
								class="flex items-start gap-2"
							>
								<UIcon
									name="i-lucide-check"
									class="text-primary mt-0.5 size-4 shrink-0"
								/>
								<span class="text-default">{{ point }}</span>
							</li>
						</ul>
						<UButton
							:to="plan.to"
							external
							:target="plan.to.startsWith('/') ? undefined : '_blank'"
							rel="noopener noreferrer"
							:icon="plan.buttonIcon"
							:color="plan.featured ? 'primary' : 'neutral'"
							:variant="plan.featured ? 'solid' : 'outline'"
							size="lg"
							block
							class="lift mt-auto"
						>
							{{ plan.button }}
						</UButton>
					</li>
				</ul>
				<p class="text-dimmed mt-4 text-center text-sm">All three are coming to the dashboard.</p>
			</section>

			<section class="mt-24">
				<h2 class="text-highlighted text-center text-3xl font-black sm:text-left sm:text-4xl">
					Pick Your Poison
				</h2>
				<Marquee
					label="Supported systems and projects"
					class="mt-8"
				>
					<template #default="{ copy }">
						<li
							v-for="card in page.supported"
							:key="`${card.name}-${copy}`"
							class="mr-4 w-64 shrink-0 sm:w-72"
							:class="copy && 'motion-reduce:hidden'"
							:aria-hidden="copy || undefined"
						>
							<a
								:href="card.url"
								:target="card.url.startsWith('/') ? undefined : '_blank'"
								:rel="card.url.startsWith('/') ? undefined : 'noopener noreferrer'"
								:tabindex="copy ? -1 : undefined"
								draggable="false"
								class="group flex h-full flex-col justify-between rounded-xl p-5 text-white shadow-lg ring-1 ring-white/10 transition-transform duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-safe:hover:-translate-y-1"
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
									<span
										v-if="card.status"
										class="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-semibold"
									>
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
					</template>
				</Marquee>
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
						class="border-default border-brand-500 shadow-brand-500/20 size-24 rounded-full border-2 shadow-lg"
					/>
					<div>
						<p class="text-primary text-sm font-semibold tracking-wide uppercase">
							<UIcon
								name="i-lucide-hammer"
								class="mr-1 size-4 align-middle"
							/>
							Built By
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

// from the table on /why
const distances = [
	{ where: 'Next to the server', faster: '1.50x', width: '6.5%' },
	{ where: 'Same continent', faster: '6.35x', width: '27.5%' },
	{ where: 'Across an ocean', faster: '11.32x', width: '49%' },
	{ where: 'Other side of the world', faster: '23.09x', width: '100%' }
];

const benefits = [
	{
		icon: 'i-lucide-shield-check',
		name: 'Nothing to Patch',
		blurb: 'No server, operating system or PHP updates to chase.',
		tone: 'orange'
	},
	{
		icon: 'i-lucide-moon',
		name: 'Idle Costs Nothing',
		blurb: 'You pay when people visit, and up to 13.3 million views a month are free.',
		tone: 'blue'
	},
	{
		icon: 'i-lucide-globe',
		name: 'Close to Everyone',
		blurb: 'Pages come from the Cloudflare location nearest each visitor.',
		tone: 'orange'
	},
	{
		icon: 'i-lucide-leaf',
		name: '99.99% Less Energy',
		blurb: 'Nothing runs while nobody is asking for a page.',
		tone: 'green'
	}
] as const;

const lanes = [
	{
		name: 'Drupal',
		icon: 'i-simple-icons-drupal',
		from: ['7', '8', '9', '10'],
		onto: 'Drupal 11',
		proof: '60 of 61 older modules installed and passed their tests.'
	},
	{
		name: 'Joomla',
		icon: 'i-simple-icons-joomla',
		from: ['3', '4', '5'],
		onto: 'Joomla 6',
		proof: 'Five older test extensions install and render on Joomla 5.4 and 6.2.'
	},
	{
		name: 'WordPress',
		icon: 'i-simple-icons-wordpress',
		from: ['4.7', '5', '6', '7'],
		onto: 'PHP 8.5',
		proof: 'Older releases run on the newest PHP, with pages that match the originals.'
	}
];

const proofs = [
	{ value: FIGURES.tested.toLocaleString('en-US'), label: 'Plugins and Modules Tested' },
	{ value: String(FIGURES.verified), label: 'Verified One by One' },
	{ value: String(FIGURES.codebases), label: 'Real Codebases Listed' }
];

const plans = [
	{
		name: 'Self-Managed',
		icon: 'i-lucide-cloud',
		tone: 'orange',
		price: '$0',
		line: 'On your own Cloudflare account',
		points: ['Free and open source', 'One-click deploy', 'Up to 13.3M free views a month'],
		button: 'View on GitHub',
		buttonIcon: 'uil:github',
		to: GITHUB_ORG,
		featured: false
	},
	{
		name: 'Managed',
		icon: 'i-lucide-hand-helping',
		tone: 'blue',
		price: 'Soon',
		line: 'We run it for you',
		points: ['Upgrades and backups', 'A dashboard for your sites', 'A person to call'],
		button: 'Join the Waitlist',
		buttonIcon: 'i-lucide-mail',
		to: WAITLIST_URL,
		featured: true
	},
	{
		name: 'Self-Hosted',
		icon: 'i-lucide-server',
		tone: 'green',
		price: 'Yours',
		line: 'On your own Linux servers',
		points: [
			'The same platform',
			'Backups and monitoring built in',
			'For data rules and campus networks'
		],
		button: 'Get bastion',
		buttonIcon: 'i-lucide-download',
		to: `${GITHUB_ORG}/bastion`,
		featured: false
	}
] as const;

// literal names so the icon scanner bundles them
const cardIcons: Record<string, string> = {
	Drupal: 'i-simple-icons-drupal',
	WordPress: 'i-simple-icons-wordpress',
	Joomla: 'i-simple-icons-joomla',
	Laravel: 'i-simple-icons-laravel',
	Symfony: 'i-simple-icons-symfony',
	phpBB: 'i-simple-icons-phpbb',
	MediaWiki: 'i-lucide-book-open',
	nuxtpress: 'i-simple-icons-nuxt',
	smoke: 'i-lucide-life-buoy',
	MyLoRA: 'i-lucide-brain'
};

const steps = [
	{
		icon: 'i-lucide-scan-search',
		tone: 'orange',
		name: 'Check',
		blurb: 'A read-only look at your site. Nothing changes.'
	},
	{
		icon: 'i-lucide-traffic-cone',
		tone: 'blue',
		name: 'Answer',
		blurb: 'A clear yes or no, with reasons.'
	},
	{
		icon: 'i-lucide-refresh-cw',
		tone: 'green',
		name: 'Copy',
		blurb: 'Your content comes across, backed up first.'
	},
	{
		icon: 'i-lucide-rocket',
		tone: 'orange',
		name: 'Go Live',
		blurb: "Switch when you're ready, and back any time."
	}
] as const;
</script>
