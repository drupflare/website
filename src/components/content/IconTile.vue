<template>
	<span
		class="inline-grid shrink-0 place-items-center align-middle text-white shadow-md"
		:class="[sizes[size], tones[tone]]"
		aria-hidden="true"
	>
		<UIcon
			:name="icon"
			:class="size === 'lg' ? 'size-6' : 'size-4'"
		/>
	</span>
</template>

<script setup lang="ts">
withDefaults(
	defineProps<{ icon: string; tone?: 'orange' | 'blue' | 'green'; size?: 'sm' | 'lg' }>(),
	{ tone: 'orange', size: 'sm' }
);

const sizes = { sm: 'mr-3 size-8 rounded-lg', lg: 'size-12 rounded-xl' };
const tones = {
	orange: 'bg-linear-to-br from-brand-500 to-brand-600',
	blue: 'bg-linear-to-br from-[#5b8fd6] to-[#2a548e]',
	green: 'bg-linear-to-br from-leaf-600 to-leaf-800'
};
</script>
