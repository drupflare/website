<template>
	<div
		ref="viewport"
		class="marquee cursor-grab overflow-x-auto select-none active:cursor-grabbing [&_a]:cursor-grab"
		role="region"
		:aria-label="label"
		@pointerenter="hover = true"
		@pointerleave="hover = false"
		@focusin="focused = true"
		@focusout="focused = false"
		@pointerdown="grab"
		@pointermove="drag"
		@pointerup="release"
		@pointercancel="release"
		@scroll.passive="wrapNative"
		@click.capture="swallow"
		@dragstart.prevent
	>
		<ul class="flex w-max py-2">
			<slot :copy="false" />
			<slot :copy="true" />
		</ul>
	</div>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{ label: string; speed?: number }>(), { speed: 90 });

const viewport = useTemplateRef<HTMLDivElement>('viewport');
const motion = usePreferredReducedMotion();
const hover = ref(false);
const focused = ref(false);

let held = false;
let travelled = 0;
let lastX = 0;
// kept apart from scrollLeft, which some browsers round to whole pixels
let position = 0;

// half the track is one full set of cards, so a jump by that much cannot be seen
const wrap = (el: HTMLElement, x: number) => {
	const half = el.scrollWidth / 2;
	return half > 0 ? ((x % half) + half) % half : 0;
};

useRafFn(({ delta }) => {
	const el = viewport.value;
	if (!el || held) return;
	if (hover.value || focused.value || motion.value === 'reduce') {
		position = el.scrollLeft;
		return;
	}
	position = wrap(el, position + (props.speed * delta) / 1000);
	el.scrollLeft = position;
});

const wrapNative = () => {
	const el = viewport.value;
	if (el && !held && el.scrollLeft >= el.scrollWidth / 2) el.scrollLeft = wrap(el, el.scrollLeft);
};

// touch and pen already scroll the box; only a mouse needs the drag
const grab = (e: PointerEvent) => {
	travelled = 0;
	if (e.pointerType !== 'mouse' || e.button !== 0) return;
	held = true;
	lastX = e.clientX;
};

const drag = (e: PointerEvent) => {
	const el = viewport.value;
	if (!held || !el) return;
	const dx = e.clientX - lastX;
	lastX = e.clientX;
	travelled += Math.abs(dx);
	// capturing on press would swallow a plain click on a card
	if (travelled > 5) el.setPointerCapture(e.pointerId);
	position = wrap(el, el.scrollLeft - dx);
	el.scrollLeft = position;
};

const release = () => {
	held = false;
};

const swallow = (e: MouseEvent) => {
	if (travelled <= 5) return;
	e.preventDefault();
	e.stopPropagation();
	travelled = 0;
};
</script>
