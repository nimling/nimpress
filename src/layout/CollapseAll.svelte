<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLButtonAttributes } from 'svelte/elements'

  let { collapsed = false, children, ...rest }: { collapsed?: boolean; children?: Snippet } & HTMLButtonAttributes = $props()
</script>

<button type="button" class="np-api-collapse-all np-tip" {...rest}>
  {#if children}
    {@render children()}
  {:else}
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      {#if collapsed}
        <path d="m7 15 5 5 5-5" />
        <path d="m7 9 5-5 5 5" />
      {:else}
        <path d="m7 20 5-5 5 5" />
        <path d="m7 4 5 5 5-5" />
      {/if}
    </svg>
  {/if}
</button>

<style>
  .np-api-collapse-all {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    padding: 0;
    color: var(--np-text-secondary);
    background-color: var(--np-bg-surface);
    border: 1px solid var(--np-border);
    border-radius: var(--np-radius-sm);
    cursor: pointer;
    transition: color 0.15s ease, border-color 0.15s ease, background-color 0.15s ease;
  }
  .np-api-collapse-all:hover {
    color: var(--np-text-primary);
    border-color: var(--np-brand);
  }
  .np-api-collapse-all:focus-visible {
    outline: 2px solid var(--np-brand);
    outline-offset: 2px;
  }
</style>
