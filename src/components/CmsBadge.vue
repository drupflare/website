<template>
	<UBadge
		color="neutral"
		variant="subtle"
		size="sm"
		>{{ labels[cms] ?? cms }}</UBadge
	>
</template>

<script setup lang="ts">
defineProps<{ cms: string }>();

const labels: Record<string, string> = {
	drupal: 'Drupal',
	wordpress: 'WordPress',
	joomla: 'Joomla'
};
</script>
