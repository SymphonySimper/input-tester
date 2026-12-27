<script lang="ts">
	import '../app.css';
	import favicon from '#lib/assets/favicon.svg';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { devices } from '#lib/devices.ts';
	import type { LayoutProps } from './$types';

	const { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<nav aria-label="Devices">
	{#each devices as { path, label } (path)}
		<a href={resolve(path)} aria-current={page.route.id === path ? 'page' : undefined}>{label}</a>
	{/each}
</nav>
<main>{@render children()}</main>

<style>
	nav {
		display: flex;
		align-self: center;
		gap: 2px;
		margin-top: 20px;
		padding: 3px;
		border-radius: 11px;
		background: var(--bottom);
		font-size: 15px;
	}
	a {
		padding: 6px 18px;
		border: 1px solid transparent;
		border-radius: 8px;
		color: var(--quiet);
		text-decoration: none;
	}
	a:hover {
		color: var(--text);
	}
	a[aria-current] {
		border-color: var(--line);
		background: var(--top);
		color: var(--text);
	}
	a:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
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
</style>
