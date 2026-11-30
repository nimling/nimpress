<script lang="ts">
  import { onMount, tick } from 'svelte'
  import { configStore, withBase } from '../framework/configStore'
  import { viewer } from '../framework/stores/viewer'
  import { buildIndex, searchIndex } from './indexer'
  import { navigate } from 'sly-svelte-location-router'

  let { onClose }: { onClose: () => void } = $props()

  let chips = $state<string[]>([])
  let text = $state('')
  let input: HTMLInputElement
  let listEl: HTMLUListElement
  let activeIndex = $state(0)

  const index = $derived.by(() => {
    const entries = $configStore.searchIndex ?? []
    return entries.length ? buildIndex(entries) : null
  })

  const combinedQuery = $derived(
    [...chips.map((c) => `${c}/`), text.trim()].filter(Boolean).join(' ')
  )

  const results = $derived(
    index ? searchIndex(combinedQuery, $viewer, index) : []
  )

  $effect(() => {
    combinedQuery
    activeIndex = 0
  })

  function tryExtractChips(raw: string): string {
    if (!raw.includes(' ')) return raw
    const parts = raw.split(' ')
    const tail = parts.pop() ?? ''
    const added: string[] = []
    for (const part of parts) {
      const m = part.match(/^([a-z0-9._\-\/]+)\/$/i)
      if (m) {
        const cleaned = m[1].toLowerCase().replace(/^\/+|\/+$/g, '')
        if (cleaned && !chips.includes(cleaned)) added.push(cleaned)
      } else if (part.trim()) {
        added.push('')
        return raw
      }
    }
    if (added.length === 0) return raw
    chips = [...chips, ...added.filter(Boolean)]
    return tail
  }

  function onTextInput() {
    text = tryExtractChips(text)
  }

  function removeChip(i: number) {
    chips = chips.filter((_, idx) => idx !== i)
    input?.focus()
  }

  function go(slug: string) {
    onClose()
    navigate(withBase('/' + slug))
  }

  function escapeHtml(s: string): string {
    return s
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')
  }

  const searchTerms = $derived(
    text
      .trim()
      .split(/\s+/)
      .filter((t) => t.length >= 2)
  )

  function buildHighlightRegex(terms: string[]): RegExp | null {
    if (terms.length === 0) return null
    const escaped = terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    return new RegExp(`(${escaped.join('|')})`, 'gi')
  }

  function highlight(value: string, re: RegExp | null): string {
    const safe = escapeHtml(value)
    if (!re) return safe
    return safe.replace(re, '<mark>$1</mark>')
  }

  function snippet(body: string, terms: string[]): string {
    if (!body) return ''
    const cleaned = body.replace(/\s+/g, ' ').trim()
    if (!cleaned) return ''
    const lower = cleaned.toLowerCase()
    let hit = -1
    for (const t of terms) {
      const idx = lower.indexOf(t.toLowerCase())
      if (idx >= 0 && (hit < 0 || idx < hit)) hit = idx
    }
    const window = 160
    let start: number
    let end: number
    if (hit < 0) {
      start = 0
      end = Math.min(cleaned.length, window)
    } else {
      start = Math.max(0, hit - Math.floor(window / 2))
      end = Math.min(cleaned.length, start + window)
      start = Math.max(0, end - window)
    }
    const head = start > 0 ? '… ' : ''
    const tail = end < cleaned.length ? ' …' : ''
    return head + cleaned.slice(start, end) + tail
  }

  async function ensureVisible() {
    await tick()
    if (!listEl) return
    const item = listEl.children[activeIndex] as HTMLElement | undefined
    if (item && typeof item.scrollIntoView === 'function') {
      item.scrollIntoView({ block: 'nearest' })
    }
  }

  function onKey(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      e.preventDefault()
      onClose()
      return
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (results.length === 0) return
      activeIndex = (activeIndex + 1) % results.length
      void ensureVisible()
      return
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (results.length === 0) return
      activeIndex = (activeIndex - 1 + results.length) % results.length
      void ensureVisible()
      return
    }
    if (e.key === 'Enter') {
      e.preventDefault()
      const r = results[activeIndex]
      if (r) go(r.slug as string)
      return
    }
  }

  function onInputKey(e: KeyboardEvent) {
    if (e.key === 'Backspace' && text === '' && chips.length > 0) {
      e.preventDefault()
      chips = chips.slice(0, -1)
      return
    }
    if (e.key === ' ' && text.match(/[a-z0-9._\-\/]+\/$/i)) {
      e.preventDefault()
      const m = text.match(/^(.*?)([a-z0-9._\-\/]+)\/$/i)
      if (m) {
        const cleaned = m[2].toLowerCase().replace(/^\/+|\/+$/g, '')
        if (cleaned && !chips.includes(cleaned)) chips = [...chips, cleaned]
        text = m[1]
      }
    }
  }

  onMount(() => {
    input?.focus()
  })
</script>

<svelte:window onkeydown={onKey} />

<div
  class="np-search-backdrop"
  onclick={(e) => { if (e.target === e.currentTarget) onClose() }}
  role="presentation"
>
  <div
    class="np-search-modal"
    role="dialog"
    aria-modal="true"
    aria-label="Search"
    tabindex="-1"
  >
    <div class="np-search-head">
      <svg class="np-search-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>
      <div class="np-search-tokens">
        {#each chips as chip, i (chip)}
          <span class="np-search-chip">
            {chip}/
            <button type="button" class="np-search-chip-x" onclick={() => removeChip(i)} aria-label={`Remove ${chip} filter`}>×</button>
          </span>
        {/each}
        <input
          bind:this={input}
          bind:value={text}
          oninput={onTextInput}
          onkeydown={onInputKey}
          placeholder={chips.length ? 'Search inside scope…' : "Search pages, tags, headings… use 'api/' to scope to a folder"}
          class="np-search-input"
          autocomplete="off"
          spellcheck="false"
        />
      </div>
      <button class="np-search-close" onclick={onClose} aria-label="Close">Esc</button>
    </div>

    <ul class="np-results" bind:this={listEl}>
      {#each results as r, i (r.slug || `res-${i}`)}
        {@const re = buildHighlightRegex(searchTerms)}
        {@const snip = snippet(String(r.body ?? ''), searchTerms)}
        <li class:active={i === activeIndex}>
          <button onclick={() => go(r.slug as string)} onmouseenter={() => (activeIndex = i)}>
            <div class="np-result-title">{@html highlight(String(r.title ?? ''), re)}</div>
            {#if snip}
              <div class="np-result-snippet">{@html highlight(snip, re)}</div>
            {:else if r.description}
              <div class="np-result-snippet">{@html highlight(String(r.description), re)}</div>
            {/if}
            {#if Array.isArray(r.tags) && r.tags.length}
              <div class="np-result-tags">
                {#each r.tags as t (t)}
                  <span class="np-result-tag np-tag">{t}</span>
                {/each}
              </div>
            {/if}
            <div class="np-result-slug">/{r.slug}</div>
          </button>
        </li>
      {/each}
      {#if combinedQuery && results.length === 0}
        <li class="np-empty">No matches</li>
      {/if}
      {#if !combinedQuery}
        <li class="np-hint">Start typing to search</li>
      {/if}
    </ul>

    <footer class="np-search-foot">
      <span class="np-kbd-group">
        <kbd>↑</kbd>
        <kbd>↓</kbd>
        <span>navigate</span>
      </span>
      <span class="np-kbd-group">
        <kbd>↵</kbd>
        <span>select</span>
      </span>
      <span class="np-kbd-group">
        <kbd>Esc</kbd>
        <span>close</span>
      </span>
    </footer>
  </div>
</div>

<style>
  .np-search-backdrop {
    position: fixed;
    inset: 0;
    background-color: var(--np-overlay);
    backdrop-filter: blur(4px);
    display: flex;
    align-items: flex-start;
    justify-content: center;
    padding-top: 96px;
    z-index: 50;
  }
  .np-search-modal {
    width: min(640px, 92vw);
    background-color: var(--np-bg);
    border: 1px solid var(--np-border);
    border-radius: var(--np-radius-lg);
    box-shadow: var(--np-shadow-modal);
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }
  .np-search-head {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 16px;
    border-bottom: 1px solid var(--np-divider);
    background-color: var(--np-bg);
  }
  .np-search-icon {
    flex: 0 0 auto;
    color: var(--np-text-muted);
  }
  .np-search-tokens {
    flex: 1;
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px;
    min-width: 0;
  }
  .np-search-chip {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    background-color: color-mix(in srgb, var(--np-brand) 16%, transparent);
    color: var(--np-brand);
    border: 1px solid color-mix(in srgb, var(--np-brand) 35%, transparent);
    border-radius: var(--np-radius-pill);
    padding: 2px 8px 2px 10px;
    font-family: var(--np-font-mono);
    font-size: 12px;
    line-height: 1.6;
  }
  .np-search-chip-x {
    background: transparent;
    border: 0;
    color: inherit;
    cursor: pointer;
    font-size: 14px;
    line-height: 1;
    padding: 0 2px;
    opacity: 0.7;
  }
  .np-search-chip-x:hover { opacity: 1; }
  .np-search-input {
    flex: 1 1 120px;
    min-width: 60px;
    border: 0;
    padding: 4px 0;
    font-size: 15px;
    background-color: transparent;
    color: var(--np-text-primary);
    outline: 0;
  }
  .np-search-input::placeholder { color: var(--np-text-muted); }
  .np-search-close {
    background-color: var(--np-bg-surface);
    border: 1px solid var(--np-border);
    border-radius: var(--np-radius-sm);
    padding: 2px 8px;
    color: var(--np-text-muted);
    font-size: 11px;
    cursor: pointer;
    font-family: var(--np-font-mono);
  }
  .np-search-close:hover { color: var(--np-text-primary); }
  .np-results {
    list-style: none;
    margin: 0;
    padding: 8px;
    max-height: 50vh;
    overflow-y: auto;
    background-color: var(--np-bg);
  }
  .np-results li {
    border-radius: var(--np-radius-md);
  }
  .np-results button {
    width: 100%;
    text-align: left;
    background: transparent;
    border: 0;
    padding: 10px 12px;
    border-radius: var(--np-radius-md);
    cursor: pointer;
    color: var(--np-text-primary);
  }
  .np-results li.active button {
    background-color: var(--np-brand-soft);
  }
  .np-results li.active .np-result-title { color: var(--np-brand); }
  .np-result-title { font-weight: 500; }
  .np-result-snippet {
    margin-top: 4px;
    font-size: 13px;
    color: var(--np-text-secondary);
    line-height: 1.5;
    max-height: 3.2em;
    overflow: hidden;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
  }
  .np-result-snippet :global(mark),
  .np-result-title :global(mark) {
    background-color: color-mix(in srgb, var(--np-brand) 28%, transparent);
    color: var(--np-text-primary);
    padding: 0 2px;
    border-radius: 2px;
    font-weight: 600;
  }
  .np-result-slug {
    font-size: 12px;
    color: var(--np-text-muted);
    font-family: var(--np-font-mono);
    margin-top: 4px;
  }
  .np-result-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 6px;
  }
  .np-result-tag {
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    font-weight: 600;
    color: var(--np-brand);
    background-color: color-mix(in srgb, var(--np-brand) 14%, transparent);
    padding: 1px 8px;
    border-radius: var(--np-radius-pill);
  }
  .np-empty, .np-hint {
    padding: 16px;
    color: var(--np-text-muted);
    text-align: center;
    font-size: 13px;
  }
  .np-search-foot {
    display: flex;
    gap: 16px;
    align-items: center;
    padding: 8px 16px;
    border-top: 1px solid var(--np-divider);
    background-color: var(--np-bg-surface);
    font-size: 12px;
    color: var(--np-text-muted);
  }
  .np-kbd-group {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .np-search-foot kbd {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 22px;
    height: 22px;
    padding: 0 6px;
    border: 1px solid var(--np-border);
    border-bottom-width: 2px;
    border-radius: var(--np-radius-sm);
    background-color: var(--np-bg);
    color: var(--np-text-secondary);
    font-family: var(--np-font-mono);
    font-size: 11px;
  }
</style>
