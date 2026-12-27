<script lang="ts">
	let { checked = $bindable(), label }: { checked: boolean; label: string } = $props();
</script>

<button type="button" role="switch" aria-checked={checked} onclick={() => (checked = !checked)}>
	<span class="track"><span class="thumb"></span></span>
	{label}
</button>

<style>
	button {
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 6px 4px;
		border: 0;
		border-radius: 8px;
		background: none;
		color: var(--quiet);
		font: inherit;
		cursor: pointer;
	}
	button:hover,
	button[aria-checked='true'] {
		color: var(--text);
	}
	button:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
	.track {
		width: 42px;
		padding: 3px;
		border-radius: 999px;
		background: var(--slot);
		box-shadow: var(--recess);
		transition: background 0.2s;
	}
	.thumb {
		display: block;
		width: 18px;
		height: 18px;
		border-radius: 50%;
		background: var(--knob);
		box-shadow: var(--raise);
		transition: transform 0.2s cubic-bezier(0.3, 0.9, 0.3, 1);
	}
	[aria-checked='true'] .track {
		background: var(--done-line);
	}
	[aria-checked='true'] .thumb {
		transform: translateX(18px);
	}
	@media (prefers-reduced-motion: reduce) {
		.thumb {
			transition: none;
		}
	}
</style>
