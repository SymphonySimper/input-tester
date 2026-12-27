<script lang="ts">
	const { active, idle }: { active: string[]; idle: string } = $props();
</script>

<p class={{ idle: !active.length }}>{active.join(' + ') || idle}</p>

<style>
	p {
		margin: 0;
		min-height: 2.8em;
		max-width: 60ch;
		text-align: center;
		text-wrap: balance;
	}
	.idle {
		color: var(--quiet);
	}
</style>
