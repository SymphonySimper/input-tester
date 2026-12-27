<script lang="ts">
	import '../app.css';
	import favicon from '#lib/assets/favicon.svg';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { devices } from '#lib/devices.ts';
	import type { LayoutProps } from './$types';

	const { children }: LayoutProps = $props();
	const current = $derived(devices.findIndex(({ path }) => path === page.route.id));
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<nav aria-label="Devices" style:--current={current}>
	{#if current >= 0}<span class="thumb"></span>{/if}
	{#each devices as { path, label, icon }, i (path)}
		<a
			style:grid-column={i + 1}
			href={resolve(path)}
			aria-current={i === current ? 'page' : undefined}
		>
			<svg viewBox="0 0 20 20" aria-hidden="true"><path d={icon} /></svg>
			{label}
		</a>
	{/each}
</nav>
<main>{@render children()}</main>

<style>
	nav {
		position: relative;
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: 1fr;
		align-self: center;
		margin-top: 20px;
		padding: 4px;
		border-radius: 999px;
		background: var(--slot);
		box-shadow: var(--recess);
		font-size: 15px;
	}
	.thumb {
		grid-area: 1 / 1;
		border-radius: 999px;
		background: linear-gradient(var(--top), var(--bottom));
		box-shadow: var(--raise);
		transform: translateX(calc(var(--current) * 100%));
		transition: transform 0.28s cubic-bezier(0.3, 0.9, 0.3, 1);
	}
	a {
		position: relative;
		grid-row: 1;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		padding: 8px 20px 8px 16px;
		border-radius: 999px;
		color: var(--quiet);
		text-decoration: none;
		transition: color 0.2s;
	}
	a:hover,
	a[aria-current] {
		color: var(--text);
	}
	a:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
	svg {
		width: 20px;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.5;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	a[aria-current] svg {
		stroke: var(--accent);
	}
	main {
		flex: 1;
		min-height: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: clamp(12px, 4vh, 36px);
		padding: 16px 24px 24px;
	}
	@media (prefers-reduced-motion: reduce) {
		.thumb {
			transition: none;
		}
	}
</style>
