<script lang="ts">
	import { on } from 'svelte/events';
	import { SvelteSet } from 'svelte/reactivity';
	import { HEIGHT, WIDTH, keys } from '#lib/keys.ts';
	import { Pressed } from '#lib/pressed.svelte.ts';
	import Readout from '#lib/Readout.svelte';

	/** Size of a one-unit key, the gap between keys, and how far a key travels. */
	const U = 44;
	const GAP = 5;
	const TRAVEL = 2.5;
	const PADDING = 16;

	/** Size of the whole drawing, and the empty corner above the number pad. */
	const FULL_W = WIDTH * U + PADDING * 2;
	const FULL_H = HEIGHT * U + PADDING * 2 + TRAVEL;
	const EDGE = PADDING + GAP / 2;
	const corner = { x: 18.5 * U + EDGE, y: EDGE, w: 4 * U - GAP, h: U - GAP };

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

<div class="keyboard" style:--w={FULL_W} style:--h={FULL_H}>
	<svg
		viewBox="{-EDGE} {-EDGE} {FULL_W} {FULL_H}"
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
		<g transform="translate({-EDGE} {-EDGE})">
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
					class={[
						'cap',
						pressed.has(key.code) && 'on',
						marking && tested.has(key.code) && 'tested'
					]}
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
	<div
		class="corner"
		style:--x={corner.x}
		style:--y={corner.y}
		style:--cw={corner.w}
		style:--ch={corner.h}
	>
		<button type="button" aria-pressed={marking} onclick={() => (marking = !marking)}>
			<span class="light"></span>Mark tested
		</button>
		{#if marking && tested.size}
			<button type="button" onclick={() => tested.clear()}>Clear</button>
		{/if}
	</div>
</div>
<Readout active={pressed.list.map((code) => names.get(code) ?? code)} idle="Press any key" />

<style>
	.keyboard {
		position: relative;
		container-type: inline-size;
		width: min(100%, 1120px, (100vh - 240px) * var(--w) / var(--h));
		aspect-ratio: var(--w) / var(--h);
	}
	svg {
		display: block;
		width: 100%;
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
	/* Drawn units to pixels, so the buttons scale with the keys around them. */
	.corner {
		--unit: calc(100cqw / var(--w));
		position: absolute;
		left: calc(var(--x) * var(--unit));
		top: calc(var(--y) * var(--unit));
		width: calc(var(--cw) * var(--unit));
		height: calc(var(--ch) * var(--unit));
		display: flex;
		justify-content: space-between;
		font-size: calc(12 * var(--unit));
	}
	button {
		display: flex;
		align-items: center;
		gap: 0.6em;
		padding: 0 0.5em;
		border: 0;
		border-radius: 0.6em;
		background: none;
		color: var(--quiet);
		font: inherit;
		cursor: pointer;
	}
	button:hover,
	button[aria-pressed='true'] {
		color: var(--text);
	}
	button:focus-visible {
		outline: 2px solid var(--accent);
	}
	.light {
		width: 0.7em;
		height: 0.7em;
		border-radius: 50%;
		background: var(--slot);
		box-shadow: inset 0 0 0 1px var(--line);
		transition: background 0.2s;
	}
	[aria-pressed='true'] .light {
		background: var(--light);
		box-shadow: 0 0 0.5em var(--light);
	}
</style>
