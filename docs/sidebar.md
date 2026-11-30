---
title: Sidebar
sidebar:
  name: Setup
  path: setup
tags: Setup, Navigation
order: 5
---

A clear and concise navigation structure is an important aspect of good project documentation. The sidebar is derived from the content tree, so there is no separate config to maintain; a folder is a group, a page is a row, and a `sidebar` block moves a page into a group without moving the file. The switches around it are in [Navigation](/setup/navigation).

## Construction

The plugin walks every `.md` file under `contentDir`, computes the effective route, and inserts the page into a tree keyed by URL segments. Each segment becomes a sidebar node. If a node has a page directly assigned to it, that node is a clickable link. If it only has children, it is a synthetic group label derived from the segment name.

## Frontmatter groups

A page with a top level `sidebar` block is inserted under a named group between its parent and itself, without changing its URL:

```yaml
sidebar:
  name: Inputs
  icon: "▤"
  style: "color: var(--np-brand)"
```

`name` is required and renders verbatim as the group label. `icon` and `style` are optional and decorate the group row, latest definition among members wins. Pages in the same parent sharing a `name` land in the same group. A `name` matching the page's own parent folder decorates that physical group instead of nesting a new one.

## Folder index entries

A `sidebar` block on a folder's `index.md` does not nest a group. It changes and styles the folder's own entry: `name` relabels it, `icon` and `style` decorate it. This works on every page type, so any folder entry in the sidebar is stylable from the page that owns it.

## Root index entry

The root `index.md` stays out of the sidebar by default. Giving it a `sidebar` block inserts it: the page becomes the entry for the directory named by `path`, so a top level group header turns into a clickable link opening the root page. Without `path` the page lands as a top level item labeled `name`.

```yaml
sidebar:
  name: Components
  path: components
```

## External link entries

A page whose frontmatter carries `link` with an absolute url becomes a sidebar entry that opens that url. It is an ordinary content file with no body: it produces no route, no search entry, and nothing in the build output, and it takes its place in the tree from where the file sits, exactly like every other page.

```yaml
---
title: Samna docs
link: https://developer.samna.io
order: 90
sidebar:
  icon: /assets/samna.svg
---
```

The entry opens in a new tab with `rel="noreferrer"`, carries an outbound glyph, and never highlights as active. `title` or `slug` is the label, `order` places it among its siblings, and `sidebar.icon` and `sidebar.style` decorate it. Put the file at the content root for a top level entry, or inside a folder to place it in that group. On a folder `index.md` the whole group header becomes the outbound link while its children stay internal.

## Dropdown filters

A page joins a sidebar filter through the `dropdown` frontmatter block. A dropdown renders as a menu only when pages give it values, and only with the values those pages give. The menu sits in the sidebar footer, opening upward and pinned to the bottom of the sidebar, and shows only on a page that names the dropdown in its own `dropdown` block or in a top level section where pages give it values. A `dropdown` block in `defaultFrontmatter` shows it on every page. `header: true` on the dropdown in the `dropdowns` config block moves it to the header on wide screens and keeps it in the sidebar footer at 1024 pixels and below. `All` is the default. Picking a value hides every page whose `value` list for that dropdown leaves it out. Pages that declare no value for the dropdown stay, groups left empty disappear, and the choice is remembered. The `dropdowns` config block sets a dropdown's `title`, `description` and value order, and a value it lists that no page declares is left out. Values a page declares beyond that list follow in the order they first appear. A value only gated pages declare ships in the gated bundle, so the menu shows it to a reader the gate admits and leaves it out for everyone else.

```ts
dropdowns: {
  language: { title: 'Language', description: 'The framework a component is written in', values: ['Vue', 'Svelte'] }
}
```

A folder holding one page per value, named after that value, is a variant folder: `Button/Vue/index.md` with `value: [Vue]` and `Button/Svelte/index.md` with `value: [Svelte]`. Under `All` the folder row lists both. When the selection leaves one, the folder folds into that page, which takes the folder's label. A component with a single variant sits directly in its group, with no variant folder.

## Icon formats

The sidebar renders icons only from `sidebar` blocks and story definitions. `sidebar.icon` accepts three forms:

1. Literal text, a glyph like `"▤"` or ascii art, rendered verbatim in the mono font with whitespace preserved.

2. Inline `<svg>` markup, rendered as markup and sized to the text line.

3. A path ending in `.svg`, resolved against the declaring file, or against `contentDir` when it starts with `/`, read at build time and inlined as markup. An unreadable path warns and drops the icon.

## Ordering

Within a parent, children sort first by `order` from frontmatter, then alphabetically by sidebar text. Add `order: 1` to pin a child to the top of its group.

## Labels

The sidebar entry text is `slug` from frontmatter when present, otherwise `title`. Use `slug` to keep sidebar entries short when titles need to be descriptive.

Synthetic groups, that is segments with no page directly assigned, are rendered with a Title Case version of the directory name.

## Auto behaviour on route change

When the route changes, the sidebar:

1. Opens every ancestor group on the path to the active entry.

2. Scrolls the active entry into view if it is offscreen.

3. Highlights the active entry.

## Collapse state

Group collapse state persists in `localStorage` through the `sidebar` store. Authors can set `collapsed: true` on the index page of a group to default that group closed.

## OpenAPI tag entries

Any `type: openapi` page adds one child entry per spec tag. Each tag link is `<page path>#tag/<tag name>`. Operations under each tag stay accessible via search and via direct hash links such as `#operation/<id>`.

## Changelog version entries

Any `type: changelog` collection page adds one child entry per release. Each entry's text is `v<version>` and the link is `<page path>#v<version>`. Clicking the sidebar entry navigates to the collection page and expands that release, scrolling it into view via the same hash routing the right rail TOC uses.

## Restyling the sidebar

Every row, group header, chevron, and icon carries a documented class. See [Shell styling](/styling/shell).
