<script lang="ts">
	import { on } from 'svelte/events';
	import { SvelteSet } from 'svelte/reactivity';
	import { HEIGHT, WIDTH, keys } from '#lib/keys.ts';
	import { Pressed } from '#lib/pressed.svelte.ts';
	import Readout from '#lib/Readout.svelte';
	import Switch from '#lib/Switch.svelte';

	/** Size of a one-unit key, the gap between keys, and how far a key travels. */
	const U = 44;
	const GAP = 5;
	const TRAVEL = 2.5;
	const PADDING = 16;

	const names = new Map(keys.map((key) => [key.code, key.name]));
	const pressed = new Pressed();
	/** Every key that has worked so far. */
	const tested = new SvelteSet<string>();
	let marking = $state(true);

	// Keys that are not drawn, such as media keys, still show up in the readout.
	const id = (event: KeyboardEvent) => event.code || event.key;

	function down(event: KeyboardEvent) {
		event.preventDefault();
		pressed.press(id(event));
		tested.add(id(event));
	}

	function up(event: KeyboardEvent) {
		event.preventDefault();
		tested.add(id(event));
		// Windows only reports the release of Print Screen.
		if (pressed.has(id(event))) pressed.release(id(event));
		else pressed.flash(id(event));
		// macOS never reports the release of keys that go up while Command is held.
		if (event.key === 'Meta' && navigator.platform.startsWith('Mac')) pressed.clear();
	}

	$effect(() => {
		const off = [
			on(window, 'keydown', down, { capture: true }),
			on(window, 'keyup', up, { capture: true }),
			// A key released while another window has focus is never reported.
			on(window, 'blur', () => pressed.clear())
		];
		return () => {
			for (const remove of off) remove();
			pressed.clear();
		};
	});
</script>

<svelte:head>
	<title>Keyboard tester</title>
	<meta name="description" content="See every key you press or hold, all at once." />
</svelte:head>

<svg
	viewBox="{-PADDING - GAP / 2} {-PADDING - GAP / 2} {WIDTH * U + PADDING * 2} {HEIGHT * U +
		PADDING * 2 +
		TRAVEL}"
	role="img"
	aria-label="Keyboard that shows which keys are pressed"
>
	<defs>
		<filter id="ground" x="-10%" y="-60%" width="120%" height="260%">
			<feGaussianBlur stdDeviation="12" />
		</filter>
		<linearGradient id="g-case" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" style="stop-color: var(--bottom)" />
			<stop offset="1" style="stop-color: var(--slot)" />
		</linearGradient>
		<linearGradient id="g-press" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" style="stop-color: var(--press-a)" />
			<stop offset="1" style="stop-color: var(--press-b)" />
		</linearGradient>
	</defs>
	<g transform="translate({-PADDING - GAP / 2} {-PADDING - GAP / 2})">
		<rect
			class="ground"
			x="20"
			y={HEIGHT * U}
			width={WIDTH * U + PADDING * 2 - 40}
			height="40"
			rx="20"
			filter="url(#ground)"
		/>
		<rect
			class="case"
			width={WIDTH * U + PADDING * 2}
			height={HEIGHT * U + PADDING * 2 + TRAVEL}
			rx="18"
		/>
	</g>
	{#each keys as key (key.code)}
		{const w = $derived(key.w * U - GAP)}
		{const h = $derived(key.h * U - GAP)}
		<g transform="translate({key.x * U} {key.y * U})">
			<rect class="well" y={TRAVEL} width={w} height={h} rx="7" />
			<g
				class={['cap', pressed.has(key.code) && 'on', marking && tested.has(key.code) && 'tested']}
				style:--travel="{TRAVEL}px"
			>
				<rect class="face" width={w} height={h} rx="7" />
				<rect class="done" width={w} height={h} rx="7" />
				<circle class="done" cx={w - 7} cy="7" r="2" />
				<rect class="tint" width={w} height={h} rx="7" />
				<text class={{ small: key.label.length > 1 }} x={w / 2} y={h / 2}>{key.label}</text>
			</g>
		</g>
	{/each}
</svg>
<Readout active={pressed.list.map((code) => names.get(code) ?? code)} idle="Press any key" />
<div class="options">
	<Switch bind:checked={marking} label="Mark tested keys" />
	<button type="button" class={{ hidden: !marking || !tested.size }} onclick={() => tested.clear()}>
		Clear
	</button>
</div>

<style>
	svg {
		width: min(100%, 1120px);
		min-height: 0;
		overflow: visible;
	}
	.ground {
		fill: var(--shadow);
		opacity: 0.3;
	}
	.case {
		fill: url(#g-case);
		stroke: var(--line);
		stroke-width: 1.5;
	}
	.well {
		fill: var(--line);
	}
	.face {
		fill: var(--top);
		stroke: var(--line);
	}
	.done {
		fill: var(--done);
		stroke: var(--done-line);
		opacity: 0;
		transition: opacity 0.2s;
	}
	circle.done {
		fill: var(--done-line);
		stroke: none;
	}
	.tested .done {
		opacity: 1;
	}
	.tested text {
		fill: var(--done-text);
	}
	.tint {
		fill: url(#g-press);
		stroke: var(--accent);
		stroke-opacity: 0.45;
		opacity: 0;
		transition: opacity 0.16s ease-out;
	}
	text {
		fill: var(--quiet);
		font-size: 15px;
		text-anchor: middle;
		dominant-baseline: central;
	}
	.small {
		font-size: 11.5px;
	}
	.cap {
		transition: transform 0.16s ease-out;
	}
	.on {
		transform: translateY(var(--travel));
		transition-duration: 0.04s;
	}
	.on .tint {
		opacity: 1;
		transition-duration: 0.04s;
	}
	.on text {
		fill: var(--text);
	}
	.options {
		display: flex;
		align-items: center;
		gap: 16px;
		font-size: 15px;
	}
	.options > button {
		padding: 6px 14px;
		border: 0;
		border-radius: 999px;
		background: linear-gradient(var(--top), var(--bottom));
		box-shadow: var(--raise);
		color: var(--text);
		font: inherit;
		cursor: pointer;
	}
	.options > button:active {
		transform: translateY(1px);
	}
	.options > button:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
	.options > .hidden {
		visibility: hidden;
	}
</style>
