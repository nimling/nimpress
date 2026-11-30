<script lang="ts">
  import { tick } from 'svelte'
  import { configStore } from '../framework/configStore'
  import { resolvedRoute } from 'sly-svelte-location-router'
  import { sidebarState, setGroupOpen } from '../framework/stores/sidebar'
  import { dropdownSelection, filterSidebar, getPageDropdowns } from '../framework/stores/dropdown'
  import StockDropdownMenu from './DropdownMenu.svelte'
  import { withoutBase } from '../framework/configStore'
  import StockSidebarNode from './SidebarNode.svelte'
  import type { SidebarNode as SidebarNodeType } from '../types'
  import { themed } from '../framework/components'

  const SidebarNode = themed('SidebarNode', StockSidebarNode)
  const DropdownMenu = themed('DropdownMenu', StockDropdownMenu)

  let { collapsed = false }: { collapsed?: boolean } = $props()

  let nav: HTMLElement

  const sidebar = $derived(filterSidebar($configStore.manifest?.sidebar ?? [], $dropdownSelection))
  const dropdowns = $derived($configStore.manifest?.dropdowns ?? [])
  const routePath = $derived(withoutBase($resolvedRoute?.path ?? '/'))

  const relevant = $derived(getPageDropdowns($configStore.manifest?.sidebar ?? [], routePath))
  const footer = $derived(dropdowns.filter((dropdown) => relevant.includes(dropdown.id)))
  const headerIds = $derived(footer.filter((dropdown) => dropdown.header).map((dropdown) => dropdown.id))

  function findChain(
    nodes: SidebarNodeType[],
    target: string,
    parentKey: string | null,
    chain: string[]
  ): string[] | null {
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i]
      const childKey = n.link ?? n.slug ?? (parentKey === null ? `root-${i}` : `i${i}`)
      const key = parentKey === null ? childKey : `${parentKey}/${childKey}`
      if (n.link === target) {
        return chain
      }
      if (n.items?.length) {
        const sub = findChain(n.items, target, key, [...chain, key])
        if (sub) return sub
      }
    }
    return null
  }

  $effect(() => {
    const target = routePath
    const ancestors = findChain(sidebar, target, null, [])
    if (!ancestors) return
    for (const k of ancestors) setGroupOpen(k, false)
    void (async () => {
      await tick()
      if (!nav) return
      const active = nav.querySelector('.np-link.active, .np-group-label-link.active') as HTMLElement | null
      if (active && typeof active.scrollIntoView === 'function') {
        const rect = active.getBoundingClientRect()
        const navRect = nav.getBoundingClientRect()
        const visible = rect.top >= navRect.top && rect.bottom <= navRect.bottom
        if (!visible) {
          active.scrollIntoView({ block: 'center', behavior: 'auto' })
        }
      }
    })()
  })
</script>

<nav class="np-sidebar" bind:this={nav}>
  {#each sidebar as node, i (node.link ?? node.slug ?? `root-${i}`)}
    <SidebarNode {node} depth={0} groupKey={node.link ?? node.slug ?? `root-${i}`} />
  {/each}
  {#if footer.length}
    <div class="np-sidebar-foot" class:np-sidebar-foot-narrow={headerIds.length === footer.length}>
      <DropdownMenu placement="up" ids={footer.map((dropdown) => dropdown.id)} />
    </div>
  {/if}
</nav>

<style>
  .np-sidebar {
    display: flex;
    flex-direction: column;
    padding: 24px 16px;
    font-size: 14px;
  }
  .np-sidebar > :global(*) {
    flex-shrink: 0;
  }
  .np-sidebar-foot {
    position: sticky;
    bottom: -24px;
    display: flex;
    margin: auto -16px -24px;
    padding: 8px 16px;
    border-top: 1px solid var(--np-border);
    background-color: var(--np-bg);
  }
  @media (min-width: 1025px) {
    .np-sidebar-foot-narrow {
      display: none;
    }
  }
</style>
