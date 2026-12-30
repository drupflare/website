<template>
	<section
		class="border-default group mt-4 grid gap-6 rounded-2xl border p-6 sm:grid-cols-5 sm:p-10"
		:class="`wash-${tone}`"
	>
		<div class="text-center sm:col-span-2 sm:text-left">
			<IconTile
				:icon="icon"
				:tone="tone"
				size="lg"
				class="transition duration-200 group-hover:-translate-y-1"
			/>
			<p class="font-display text-highlighted mt-4 text-5xl font-black sm:text-6xl">
				<CountUp :value="figureOf(figure)" />
			</p>
			<h2 class="text-highlighted mt-3 text-xl font-bold">{{ title }}</h2>
		</div>
		<div class="text-muted leading-relaxed sm:col-span-3">
			<slot />
		</div>
	</section>
</template>

<script setup lang="ts">
withDefaults(
	defineProps<{
		icon: string;
		figure: string;
		title: string;
		tone?: 'orange' | 'blue' | 'green';
	}>(),
	{ tone: 'orange' }
);
</script>
