<script lang="ts">
	import { on } from 'svelte/events';
	import { Tween } from 'svelte/motion';
	import { Pressed } from '#lib/pressed.svelte.ts';
	import Readout from '#lib/Readout.svelte';

	/** The bit each button has in `MouseEvent.buttons`. */
	const BITS = { left: 1, right: 2, middle: 4, back: 8, forward: 16 };
	const NAMES: Record<string, string> = {
		left: 'Left',
		right: 'Right',
		middle: 'Wheel click',
		back: 'Back',
		forward: 'Forward',
		'scroll-up': 'Scroll up',
		'scroll-down': 'Scroll down'
	};
	/** Distance between two ribs on the wheel. */
	const GAP = 7;
	const ribs = Array.from({ length: 12 }, (_, i) => `M85 ${25 + i * GAP}h10`).join('');

	const pressed = new Pressed();
	const roll = new Tween(0, { duration: 140 });

	// `buttons` reports every button currently down, so combinations and missed releases stay correct.
	function sync(event: MouseEvent) {
		for (const [id, bit] of Object.entries(BITS)) {
			if (event.buttons & bit) pressed.press(id);
			else pressed.release(id);
		}
		// No autoscroll, paste or back/forward. The left button still has to work on the tabs.
		if (event.type !== 'mousemove' && event.button !== 0) event.preventDefault();
	}

	function scroll(event: WheelEvent) {
		event.preventDefault();
		if (!event.deltaY) return;
		const up = event.deltaY < 0;
		pressed.release(up ? 'scroll-down' : 'scroll-up');
		pressed.flash(up ? 'scroll-up' : 'scroll-down', 350);
		roll.target += up ? -GAP : GAP;
	}

	const stop = (event: Event) => event.preventDefault();

	$effect(() => {
		// Browsers make wheel listeners on the window passive unless told otherwise.
		const off = [
			on(window, 'wheel', scroll, { passive: false }),
			...(['mousedown', 'mouseup', 'mousemove'] as const).map((type) =>
				on(window, type, sync, { capture: true })
			),
			...(['contextmenu', 'auxclick', 'dragstart'] as const).map((type) =>
				on(window, type, stop, { capture: true })
			),
			on(window, 'blur', () => pressed.clear())
		];
		return () => {
			for (const remove of off) remove();
			pressed.clear();
		};
	});
</script>

<svelte:head>
	<title>Mouse tester</title>
	<meta name="description" content="See every mouse button, hold and scroll at once." />
</svelte:head>

<svg viewBox="-14 -8 208 332" role="img" aria-label="Mouse that shows which buttons are pressed">
	<defs>
		<path
			id="body"
			d="M90 0C140 0 168 22 172 80C175 130 164 160 168 205C172 262 140 300 90 300C40 300 8 262 12 205C16 160 5 130 8 80C12 22 40 0 90 0Z"
		/>
		<path id="lkey" d="M0 -4H90V128Q46 128 0 138Z" />
		<path id="rkey" d="M90 -4H180V138Q134 128 90 128Z" />
		<rect id="wheel" x="81" y="34" width="18" height="58" rx="9" />
		<clipPath id="in-body"><use href="#body" /></clipPath>
		<clipPath id="in-left"><use href="#lkey" /></clipPath>
		<clipPath id="in-right"><use href="#rkey" /></clipPath>
		<clipPath id="in-wheel"><use href="#wheel" /></clipPath>
		<filter id="ground" x="-40%" y="-80%" width="180%" height="260%">
			<feGaussianBlur stdDeviation="11" />
		</filter>
		<filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
			<feGaussianBlur stdDeviation="4" />
		</filter>
		<linearGradient id="g-body" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" style="stop-color:var(--top)" /><stop
				offset="1"
				style="stop-color:var(--bottom)"
			/>
		</linearGradient>
		<linearGradient id="g-edge">
			<stop offset="0" style="stop-color:var(--edge);stop-opacity:.2" /><stop
				offset=".22"
				style="stop-color:var(--edge);stop-opacity:0"
			/><stop offset=".78" style="stop-color:var(--edge);stop-opacity:0" /><stop
				offset="1"
				style="stop-color:var(--edge);stop-opacity:.24"
			/>
		</linearGradient>
		<linearGradient id="g-press" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" style="stop-color:var(--press-a)" /><stop
				offset="1"
				style="stop-color:var(--press-b)"
			/>
		</linearGradient>
		<linearGradient id="g-wheel" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" style="stop-color:var(--wheel-a)" /><stop
				offset=".45"
				style="stop-color:var(--wheel-b)"
			/><stop offset="1" style="stop-color:var(--wheel-a)" />
		</linearGradient>
	</defs>
	<ellipse
		cx="90"
		cy="284"
		rx="76"
		ry="24"
		fill="var(--shadow)"
		opacity=".32"
		filter="url(#ground)"
	/>
	<g class={['side', pressed.has('forward') && 'on']}>
		<rect x="3" y="146" width="22" height="35" rx="6" fill="var(--bottom)" /><rect
			class={['press', pressed.has('forward') && 'on']}
			x="3"
			y="146"
			width="22"
			height="35"
			rx="6"
			fill="var(--press-a)"
		/>
	</g>
	<g class={['side', pressed.has('back') && 'on']}>
		<rect x="5" y="187" width="22" height="35" rx="6" fill="var(--bottom)" /><rect
			class={['press', pressed.has('back') && 'on']}
			x="5"
			y="187"
			width="22"
			height="35"
			rx="6"
			fill="var(--press-a)"
		/>
	</g>
	<use href="#body" fill="url(#g-body)" />
	<g clip-path="url(#in-body)">
		<g class={['press', pressed.has('left') && 'on']}>
			<g clip-path="url(#in-left)">
				<use href="#lkey" fill="url(#g-press)" /><use
					class="dent"
					href="#lkey"
					filter="url(#soft)"
				/>
			</g>
		</g>
		<g class={['press', pressed.has('right') && 'on']}>
			<g clip-path="url(#in-right)">
				<use href="#rkey" fill="url(#g-press)" /><use
					class="dent"
					href="#rkey"
					filter="url(#soft)"
				/>
			</g>
		</g>
		<rect width="180" height="300" fill="url(#g-edge)" />
		<path
			d="M0 139.5Q48 129.5 90 129.5T180 139.5"
			fill="none"
			stroke="var(--shine)"
			stroke-width="1.5"
			opacity=".8"
		/>
		<path class="outline" d="M0 138Q48 128 90 128T180 138M90 0V128" />
		<use href="#body" fill="none" stroke="var(--shine)" stroke-width="5" opacity=".6" />
	</g>
	<use class="outline" href="#body" />
	<rect
		x="76"
		y="28"
		width="28"
		height="70"
		rx="14"
		fill="var(--slot)"
		stroke="var(--line)"
		stroke-width="1.2"
	/>
	<use href="#wheel" fill="url(#g-wheel)" />
	<g clip-path="url(#in-wheel)">
		<g class={['press', pressed.has('middle') && 'on']}>
			<use href="#wheel" fill="var(--accent)" opacity=".55" /><use
				class="dent"
				href="#wheel"
				filter="url(#soft)"
			/>
		</g>
		<path
			class="ribs"
			d={ribs}
			transform="translate(0 {roll.current % GAP})"
			stroke-width="1.5"
			stroke-linecap="round"
		/>
	</g>
	<path class={['arrow', pressed.has('scroll-up') && 'on']} d="M84.5 19l5.5-5 5.5 5" />
	<path class={['arrow', pressed.has('scroll-down') && 'on']} d="M84.5 107l5.5 5 5.5-5" />
</svg>
<Readout active={pressed.list.map((id) => NAMES[id] ?? id)} idle="Press any button" />

<style>
	svg {
		width: 100%;
		height: min(62vh, 560px);
		min-height: 0;
		overflow: visible;
	}
	.outline {
		fill: none;
		stroke: var(--line);
		stroke-width: 1.5;
	}
	.press {
		opacity: 0;
		transition: opacity 0.16s ease-out;
	}
	.press.on {
		opacity: 1;
		transition-duration: 0.04s;
	}
	.dent {
		fill: none;
		stroke: var(--shadow);
		stroke-width: 7;
		opacity: 0.32;
	}
	.ribs {
		stroke: var(--rib);
	}
	.press.on + .ribs {
		stroke: var(--bg);
	}
	.side {
		transition: transform 0.16s ease-out;
	}
	.side.on {
		transform: translateX(3px);
		transition-duration: 0.04s;
	}
	.side rect {
		stroke: var(--line);
		stroke-width: 1.3;
	}
	.arrow {
		fill: none;
		stroke: var(--accent);
		stroke-width: 2.2;
		stroke-linecap: round;
		stroke-linejoin: round;
		opacity: 0;
		transition: opacity 0.25s;
	}
	.arrow.on {
		opacity: 1;
		transition: none;
	}
</style>
