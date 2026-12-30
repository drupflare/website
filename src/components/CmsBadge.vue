<template>
	<UBadge
		color="neutral"
		variant="subtle"
		size="sm"
		:class="brand.tint"
	>
		<UIcon
			v-if="brand.icon"
			:name="brand.icon"
			:class="brand.color"
			class="size-3.5 shrink-0"
		/>
		{{ brand.label }}
	</UBadge>
</template>

<script setup lang="ts">
const props = defineProps<{ cms: string }>();

// brand-coloured text falls below 4.5:1 on its tint in one theme, so only the icon takes the colour
const brands: Record<string, { label: string; icon?: string; color: string; tint: string }> = {
	drupal: {
		label: 'Drupal',
		icon: 'i-simple-icons-drupal',
		color: 'text-[#0678BE]',
		tint: 'bg-[#0678BE]/15'
	},
	wordpress: {
		label: 'WordPress',
		icon: 'i-simple-icons-wordpress',
		color: 'text-[#21759B]',
		tint: 'bg-[#21759B]/15'
	},
	joomla: {
		label: 'Joomla',
		icon: 'i-simple-icons-joomla',
		color: 'text-[#F44321]',
		tint: 'bg-[#F44321]/15'
	},
	laravel: {
		label: 'Laravel',
		icon: 'i-simple-icons-laravel',
		color: 'text-[#FF2D20]',
		tint: 'bg-[#FF2D20]/15'
	},
	symfony: {
		label: 'Symfony',
		icon: 'i-simple-icons-symfony',
		color: 'text-neutral-900 dark:text-white',
		tint: 'bg-neutral-500/15'
	}
};

const brand = computed(() => brands[props.cms] ?? { label: props.cms, color: '', tint: '' });
</script>
