<script lang="ts">
  import { sidebarState, toggleGroup } from '../framework/stores/sidebar'
  import { configStore, withBase, withoutBase } from '../framework/configStore'
  import { viewer } from '../framework/stores/viewer'
  import { viewerCanAccess } from '../auth/guard'
  import { resolvedRoute } from 'sly-svelte-location-router'
  import StockSidebarNode from './SidebarNode.svelte'
  import type { SidebarNode as SidebarNodeType } from '../types'
  import { themed } from '../framework/components'

  const SidebarNode = themed('SidebarNode', StockSidebarNode)

  let {
    node,
    depth = 0,
    groupKey
  }: { node: SidebarNodeType; depth?: number; groupKey: string } = $props()

  const route = $derived($resolvedRoute)
  const stored = $derived($sidebarState[groupKey])
  const open = $derived(
    stored !== undefined ? !stored : node.collapsed === false
  )
  const isGroup = $derived(!!(node.items && node.items.length))
  const anchorChildren = $derived(
    !!node.link &&
      !!node.items?.length &&
      node.items.every((child) => (child.link ?? '').startsWith(`${node.link}#`))
  )
  const v = $derived($viewer)
  const visible = $derived(
    viewerCanAccess({ gate: node.gate }, v)
  )
  const external = $derived(!!node.external)
  const href = $derived(node.link ? (external ? node.link : withBase(node.link)) : '#')
  const active = $derived(
    !external && !!route && !!node.link && withoutBase(route.path).replace(/\/$/, '') === node.link.replace(/\/$/, '')
  )
  const svgIcon = $derived(!!node.icon && node.icon.trimStart().startsWith('<svg'))
  const statusLabel = $derived(node.status ? $configStore.status?.[node.status] ?? node.status : '')
</script>

{#snippet statusMark()}
  {#if node.status}<span class="np-sidebar-status np-sidebar-status-{node.status}" title={statusLabel} aria-label={statusLabel} role="img"></span>{/if}
{/snippet}

{#snippet nodeIcon()}
  {#if node.icon}<span class="np-node-icon">{#if svgIcon}{@html node.icon}{:else}{node.icon}{/if}</span>{/if}
{/snippet}

{#snippet nodeText()}
  {#if node.tagline}
    <span class="np-node-text np-node-text-tagline" title={node.text}><span class="np-node-title">{node.text}</span><span class="np-node-tagline">{node.tagline}</span></span>
  {:else}
    <span class="np-node-text" title={node.text}>{node.text}</span>
  {/if}
{/snippet}

{#snippet outbound()}
  {#if external}<span class="np-external" aria-hidden="true">↗</span>{/if}
{/snippet}

{#if visible}
  {#if isGroup}
    {#if depth === 0 && !anchorChildren}
      <div class="np-group">
        <div class="np-group-header" class:active style={node.style}>
          {#if node.link}
            <a class="np-group-label-link" {href} class:active target={external ? '_blank' : undefined} rel={external ? 'noreferrer' : undefined} data-no-routing={external ? '' : undefined}>{@render nodeIcon()}{@render nodeText()}{@render outbound()}{@render statusMark()}{#if node.hidden}<span class="np-hidden-dot" title="Hidden, local dev only, excluded from the build"></span>{/if}</a>
          {:else}
            <button class="np-group-label np-group-label-button" onclick={() => toggleGroup(groupKey, open)}>{@render nodeIcon()}{@render nodeText()}</button>
          {/if}
          <button
            class="np-group-toggle"
            aria-label="Toggle {node.text}"
            onclick={() => toggleGroup(groupKey, open)}
          >
            <span class="np-chev" class:open>›</span>
          </button>
        </div>
        {#if open}
          <ul class="np-items">
            {#each node.items! as child, i (child.link ?? child.slug ?? `${groupKey}-${i}`)}
              <li>
                <SidebarNode node={child} depth={depth + 1} groupKey={`${groupKey}/${child.link ?? child.slug ?? `i${i}`}`} />
              </li>
            {/each}
          </ul>
        {/if}
      </div>
    {:else}
      <div class="np-subgroup-row" class:active style={node.style}>
        {#if node.link}
          <a
            class="np-link np-subgroup-link"
            {href}
            class:active
            target={external ? '_blank' : undefined}
            rel={external ? 'noreferrer' : undefined}
            data-no-routing={external ? '' : undefined}
            onclick={() => {
              if (!open) toggleGroup(groupKey, open)
            }}
          >{@render nodeIcon()}{@render nodeText()}{@render outbound()}{@render statusMark()}{#if node.hidden}<span class="np-hidden-dot" title="Hidden, local dev only, excluded from the build"></span>{/if}</a>
        {:else}
          <button class="np-subgroup-static np-subgroup-button" onclick={() => toggleGroup(groupKey, open)}>{@render nodeIcon()}{@render nodeText()}</button>
        {/if}
        <button
          class="np-subgroup-toggle"
          aria-label="Toggle {node.text}"
          onclick={() => toggleGroup(groupKey, open)}
        >
          <span class="np-chev" class:open>›</span>
        </button>
      </div>
      {#if open}
        <ul class="np-subitems">
          {#each node.items! as child, i (child.link ?? child.slug ?? `${groupKey}-${i}`)}
            <li>
              <SidebarNode node={child} depth={depth + 1} groupKey={`${groupKey}/${child.link ?? child.slug ?? `i${i}`}`} />
            </li>
          {/each}
        </ul>
      {/if}
    {/if}
  {:else}
    <a
      {href}
      class="np-link"
      class:active
      style={node.style}
      target={external ? '_blank' : undefined}
      rel={external ? 'noreferrer' : undefined}
      data-no-routing={external || node.link?.includes('#') ? '' : undefined}
    >
      {@render nodeIcon()}{@render nodeText()}{@render outbound()}{@render statusMark()}{#if node.hidden}<span class="np-hidden-dot" title="Hidden, local dev only, excluded from the build"></span>{/if}
    </a>
  {/if}
{/if}

<style>
  .np-group { margin-bottom: 12px; }

  .np-node-text {
    flex: 1 1 auto;
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  .np-node-text-tagline {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 2px 0;
  }

  .np-node-title,
  .np-node-tagline {
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .np-node-tagline {
    color: var(--np-text-muted);
    font-size: 0.8em;
    font-weight: 400;
    line-height: 1.3;
  }

  .np-node-icon {
    display: inline-block;
    flex: none;
    margin-right: 6px;
    font-family: var(--np-font-mono);
    white-space: pre;
  }

  .np-node-icon :global(svg) {
    width: 1em;
    height: 1em;
    display: inline-block;
    vertical-align: -0.125em;
  }

  .np-external {
    flex: none;
    margin-left: 4px;
    font-size: 0.85em;
    opacity: 0.6;
  }

  .np-hidden-dot {
    display: inline-block;
    flex: none;
    width: 6px;
    height: 6px;
    margin-left: 6px;
    border-radius: 50%;
    background-color: var(--np-danger, #e5484d);
    vertical-align: middle;
  }

  .np-sidebar-status {
    display: inline-block;
    width: 8px;
    height: 8px;
    margin-left: 6px;
    border-radius: 50%;
    border: 1px solid color-mix(in srgb, var(--np-text-muted) 60%, transparent);
    background-color: color-mix(in srgb, var(--np-text-muted) 20%, transparent);
    vertical-align: middle;
    flex: none;
  }
  .np-sidebar-status-new {
    border-color: color-mix(in srgb, var(--np-check) 60%, transparent);
    background-color: color-mix(in srgb, var(--np-check) 24%, transparent);
  }
  .np-sidebar-status-deprecated {
    border-color: color-mix(in srgb, var(--np-warning) 60%, transparent);
    background-color: color-mix(in srgb, var(--np-warning) 24%, transparent);
  }

  .np-group-header,
  .np-subgroup-row {
    display: flex;
    align-items: stretch;
    gap: 0;
    padding: 0;
    border-radius: var(--np-radius-md);
  }
  .np-group-header.active,
  .np-subgroup-row.active {
    background-color: color-mix(in srgb, var(--np-brand) 16%, transparent);
  }
  .np-group-header.active .np-group-label-link,
  .np-subgroup-row.active .np-subgroup-link {
    color: var(--np-brand);
  }
  .np-group-header.active .np-group-toggle,
  .np-subgroup-row.active .np-subgroup-toggle {
    color: var(--np-brand);
  }

  .np-group-label,
  .np-group-label-link,
  .np-group-label-button {
    display: flex;
    align-items: center;
    flex: 1;
    min-width: 0;
    padding: 6px 8px;
    font-size: 11px;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    font-weight: 600;
    color: var(--np-text-muted);
    text-decoration: none;
    background: transparent;
    border: 0;
    text-align: left;
    cursor: default;
  }
  .np-group-label-link,
  .np-group-label-button { cursor: pointer; }
  .np-group-label-link:hover,
  .np-group-label-button:hover { color: var(--np-text-primary); }
  .np-group-label-link.active { color: var(--np-brand); }

  .np-subgroup-link,
  .np-subgroup-static,
  .np-subgroup-button {
    display: flex;
    align-items: center;
    flex: 1;
    min-width: 0;
    padding: 4px 8px;
    font-size: 13px;
    color: var(--np-text-secondary);
    text-decoration: none;
    background: transparent;
    border: 0;
    text-align: left;
    cursor: default;
  }
  .np-subgroup-link,
  .np-subgroup-button { cursor: pointer; }
  .np-subgroup-link:hover,
  .np-subgroup-button:hover { color: var(--np-text-primary); }
  .np-subgroup-link.active {
    color: var(--np-text-primary);
    font-weight: 500;
  }

  .np-group-toggle,
  .np-subgroup-toggle {
    flex: 0 0 28px;
    background: transparent;
    border: 0;
    padding: 0 8px 0 0;
    cursor: pointer;
    color: var(--np-text-muted);
    display: inline-flex;
    align-items: center;
    justify-content: flex-end;
    line-height: 1;
  }
  .np-group-toggle:hover,
  .np-subgroup-toggle:hover { color: var(--np-text-primary); }

  .np-chev {
    display: inline-block;
    font-size: 20px;
    line-height: 1;
    transition: transform 150ms ease;
  }
  .np-chev.open { transform: rotate(90deg); }

  .np-items,
  .np-subitems { list-style: none; margin: 0; padding: 0; }
  .np-subitems {
    padding-left: 10px;
    border-left: 1px solid var(--np-divider);
    margin-left: 8px;
  }
  .np-subitems > li { margin: 1px 0; }

  .np-link {
    display: flex;
    align-items: center;
    padding: 4px 8px;
    padding-right: 28px;
    border-radius: var(--np-radius-md);
    color: var(--np-text-secondary);
    text-decoration: none;
    font-size: 13px;
  }
  .np-link:hover {
    background-color: var(--np-bg-surface);
    color: var(--np-text-primary);
  }
  .np-link.active {
    color: var(--np-brand);
    background-color: color-mix(in srgb, var(--np-brand) 16%, transparent);
    font-weight: 500;
  }
  .np-subgroup-row.active .np-link.active {
    background-color: transparent;
  }
</style>
