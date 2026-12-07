import type { Component } from 'svelte'
import type { themeComponentNames } from './config/defaults'
import type { RoadmapLayout } from './roadmap/layout'

export type BuiltInPageType =
  | 'doc'
  | 'openapi'
  | 'changelog'
  | 'hero'
  | 'fullpage'
  | '404'
  | 'section'
  | 'tags'
  | 'glossary'
  | 'team'
  | 'pricing'
  | 'roadmap'
  | 'dbml'
  | 'milestone'
  | 'epic'
  | 'feature'
  | 'bug'
  | 'component'

export type PageType = BuiltInPageType | (string & {})

export type ModuleFramework = 'vue' | 'svelte' | 'react'

export interface ModuleSystemConfig {
  /** System identifier, the folder name under the modules route and the value component pages reference in data.system. @example "nimtech" */
  name: string
  /** Component framework of this system, decides the harness entry, the parser, and the story helper. @example "vue" */
  framework: ModuleFramework
  /** Local component tree, resolved as <source>/<Name>/<Name>.<ext> or <source>/<Name>.<ext>. @example "./src/components" */
  source?: string
  /** Released npm package the harness imports components from when they do not resolve from source. @example "@nimling/components-nimtech" */
  package?: string
  /** Version pin recorded on exported pages. @example "1.4.2" */
  version?: string
  /** Stylesheets loaded inside the harness iframe, token and theme sheets. @example ["./src/assets/style.css"] */
  css?: string[]
  /** Module replacing the harness bootstrap: default export carries install(app) and companion for vue, a bare function for svelte. @example "./docs/harness-setup.ts" */
  setup?: string
  /** Relative path to the system harness component wrapping every story, .ts, .tsx, .vue, or .svelte. @example "./docs/components/harness.vue" */
  harness?: string
  /** Fixed dev port for this system's harness server, allocated from 6161 by sorted system name when absent. @example 6161 */
  port?: number
  /** dev-only keeps the system in nimpress dev and out of the built bundle, visible is the default. @example "dev-only" */
  visibility?: 'visible' | 'dev-only'
}

export interface ModulesConfig {
  dir: string
  route: string
  systems: Record<string, ModuleSystemConfig>
}

export type ControlKind =
  | 'text'
  | 'number'
  | 'boolean'
  | 'select'
  | 'object'
  | 'array'
  | 'record'
  | 'function'
  | 'event'
  | 'json'
  | 'slot'

export interface ControlSpec {
  name: string
  kind: ControlKind
  type: string
  default?: unknown
  options?: string[]
  required?: boolean
  description?: string
  shape?: string
  format?: string
  mock?: string
  bindable?: boolean
  annotations?: Record<string, unknown>
  members?: ControlSpec[]
  item?: ControlSpec
}

export interface ControlSchema {
  component: string
  props: ControlSpec[]
  slots: ControlSpec[]
  emits: string[]
}

export interface ComponentStory {
  name: string
  file: string
  description?: string
  props?: Record<string, unknown>
  slots?: Record<string, string>
  sidebar?: { name?: string; icon?: string; style?: string }
}

export interface ComponentPageData {
  system: string
  component: string
  package?: string
  version?: string
  agentsMd?: string
  agentsMdPath?: string
  editable?: boolean
  harnessPath: string
  schema?: ControlSchema
  schemaPath?: string
  stories: ComponentStory[]
}

export type RoadmapKind = 'milestone' | 'epic' | 'feature' | 'bug'

export type RoadmapStatus = 'shipped' | 'in_progress' | 'planned'

export interface RoadmapChangelogRef {
  version: string
  title: string
  description?: string
  releaseDate?: string
  progress?: number
  completes: boolean
  path: string
  slug: string
  entrySlug: string
}

export type RoadmapCard = Omit<RoadmapEntry, 'filePath' | 'headings'>

export interface RoadmapEntry {
  kind: RoadmapKind
  slug: string
  filePath: string
  href: string
  title: string
  description?: string
  targetDate?: string
  parent?: string
  progress?: number
  status: RoadmapStatus
  hidden?: boolean
  html: string
  headings: Heading[]
  data?: Record<string, unknown>
  changelog: RoadmapChangelogRef[]
}

export interface OpenGraphMeta {
  title?: string
  description?: string
  type?: string
  image?: string
  imageAlt?: string
  url?: string
  siteName?: string
  locale?: string
}

export interface TwitterMeta {
  card?: 'summary' | 'summary_large_image' | 'app' | 'player'
  site?: string
  creator?: string
  title?: string
  description?: string
  image?: string
  imageAlt?: string
}

export interface PageMetaTags {
  /** Authored fields beat the generated ones when true; without it the generated keywords and description win. */
  override?: boolean
  /** false adds noai and noimageai to the robots meta of this page, true lifts a site wide block for it. */
  ai?: boolean
  description?: string
  canonical?: string
  robots?: string
  keywords?: string | string[]
  author?: string
  themeColor?: string
  og?: OpenGraphMeta
  twitter?: TwitterMeta
  jsonLd?: unknown
}

export type PageElement = 'navigation' | 'toc' | 'path' | 'footer' | 'tags' | 'branding'

export interface Frontmatter {
  title: string
  slug?: string
  type?: PageType
  path?: string
  spec?: string
  gate?: string
  gateDenied?: string | 404
  link?: string
  description?: string
  tagline?: string
  order?: number
  icon?: string
  sidebar?: { name: string; icon?: string; style?: string; path?: string }
  dropdown?: Record<string, PageDropdown>
  export?: string | boolean | { target?: string; gate?: string }
  visibility?: 'visible' | 'hidden' | 'dev-only'
  lastUpdated?: boolean
  redirect?: string
  hide?: PageElement[]
  status?: string
  collapsed?: boolean
  footer?: string
  background?: string
  tags?: string | string[]
  rss?: boolean
  subscribe?: boolean
  feedback?: boolean
  styles?: string[]
  meta?: PageMetaTags
  data?: Record<string, unknown>
}

export interface PageDropdown {
  title?: string
  description?: string
  value?: string[]
}

export interface Heading {
  level: number
  text: string
  slug: string
}

export interface ChangelogEntry {
  version: string
  slug: string
  title: string
  description?: string
  releaseDate?: string
  hidden?: boolean
  html: string
  headings: Heading[]
  data?: Record<string, unknown>
}

export interface PageShell {
  slug: string
  path: string
  type: PageType
  frontmatter: Frontmatter
  bundle?: string
}

export interface PageBody {
  html: string
  headings: Heading[]
  openApiSpec?: unknown
  openApiFile?: string
  openApiUrl?: string
  changelogEntries?: ChangelogEntry[]
  roadmapEntries?: RoadmapCard[]
  roadmapLayout?: RoadmapLayout
  componentData?: ComponentPageData
  dbmlSchema?: string
  dbmlSource?: string
  dbmlFile?: string
  dbmlError?: string
}

export interface PageModule extends PageShell, PageBody {}

export interface SidebarNode {
  text: string
  link?: string
  external?: boolean
  slug?: string
  gate?: string
  icon?: string
  style?: string
  order?: number
  collapsed?: boolean
  hidden?: boolean
  status?: string
  tagline?: string
  dropdown?: Record<string, string[]>
  variants?: boolean
  items?: SidebarNode[]
}

export interface GlossaryTerm {
  term: string
  slug: string
  description: string
}

export interface ManifestTagPage {
  slug: string
  title: string
  path: string
  description?: string
}

export interface ManifestTag {
  name: string
  slug: string
  icon?: string
  pages: ManifestTagPage[]
}

export interface NimpressTagsConfig {
  /** Tag identifier to icon, in the three forms sidebar.icon accepts; default is the icon of every tag without one. @example { "default": ":lucide-tag:", "api": ":lucide-plug:" } */
  icons?: Record<string, string>
  /** Tag name to identifier, so a group of tags shares one icon. @example { "OpenAPI": "api", "Endpoints": "api" } */
  map?: Record<string, string>
}

export interface ManifestDropdown {
  id: string
  title: string
  description?: string
  values: string[]
  header?: boolean
}

export interface Manifest {
  pages: Record<string, PageMeta>
  byPath: Record<string, string>
  sidebar: SidebarNode[]
  dropdowns?: ManifestDropdown[]
  tags?: ManifestTag[]
  glossary?: GlossaryTerm[]
  site?: SiteMeta
  styles?: Record<string, string>
}

export interface SiteMeta {
  title: string
  url?: string
  description?: string
  ogImage?: string
  twitterSite?: string
  locale?: string
}

export interface PageMeta {
  slug: string
  path: string
  type: PageType
  title: string
  gate?: string
  bundle?: string
  description?: string
  order?: number
  hidden?: boolean
  hide?: PageElement[]
  source?: string
  tags?: string[]
  redirect?: string
  meta?: PageMetaTags
}

export interface SearchEntry {
  slug: string
  path: string
  title: string
  description?: string
  body: string
  gate?: string
  headings: string[]
  tags: string[]
}

export interface Viewer {
  authenticated: boolean
  id?: string
  firstName?: string
  lastName?: string
  userName?: string
  phone?: string
  email?: string
  location?: string
  type?: 'user' | 'client' | 'system' | 'guest'
}

export interface AccessRequirement {
  gate?: string
  denied?: string
}

export type AccessChecker = (
  required: AccessRequirement,
  viewer: Viewer
) => boolean

export type GuardFunction = (
  frontmatter: Frontmatter,
  filePath: string,
  relatedFiles: string[]
) => string

export interface NimpressBrandConfig {
  /** Brand color written onto --np-brand. @example "#CC785C" */
  primary?: string
  /** Hover variant written onto --np-brand-hover. @example "#B86A52" */
  primaryHover?: string
}

export interface SubscribeContext {
  endpoint: string
  appSlug: string
  headers: Record<string, string>
  viewer: Viewer
}

export interface SubscribeFunctions {
  subscribe?: (ctx: SubscribeContext, email: string, feed: string, name: string) => Promise<void>
}

export interface FeedbackContext {
  endpoint: string
  appSlug: string
  headers: Record<string, string>
  viewer: Viewer
}

export interface FeedbackFunctions {
  feedback?: (ctx: FeedbackContext, path: string, data: string, name: string) => Promise<void>
}

export interface SubscribeConfig {
  /** Subscription endpoint receiving feed subscriptions. @example "https://auth.example.io/api/subscribe" */
  endpoint?: string
  /** App slug the subscription registers under. @example "samna-developer" */
  appSlug?: string
  functions?: SubscribeFunctions
}

export interface NimpressSeoConfig {
  /** Generate keywords and a description for every page that has none authored, on every build. @example true */
  auto?: boolean
  ai?: {
    /** false disallows every known ai crawler in robots.txt and adds noai and noimageai to every page. @example false */
    index?: boolean
  }
}

export interface NimpressMetaConfig {
  /** Site wide keywords merged into every page head. @example ["booking", "api"] */
  keywords?: string[]
  /** Locale codes emitted as hreflang alternates. @example ["en", "nb"] */
  localeAlternates?: string[]
  /** Organization JSON LD object written on every page. */
  organization?: Record<string, unknown>
  robots?: {
    /** Crawler user agents to disallow. @example ["GPTBot"] */
    block?: string[]
    /** Extra lines appended to robots.txt. */
    append?: string
    /** Full robots.txt replacement, overrides everything else. */
    custom?: string
  }
  llms?: {
    /** One line summary at the top of llms.txt. */
    summary?: string
    /** Extra markdown appended to llms.txt. */
    append?: string
    /** Also emit llms-full.txt with every page body. @example true */
    full?: boolean
  }
  og?: {
    /** OpenGraph image width. @example 1200 */
    width?: number
    /** OpenGraph image height. @example 600 */
    height?: number
  }
  /** site.webmanifest content, emitted verbatim. */
  webmanifest?: Record<string, unknown>
  /** humans.txt content, emitted verbatim. */
  humans?: string
  security?: {
    /** security.txt Contact line. @example "mailto:security@example.io" */
    contact?: string
    /** security.txt Policy url. */
    policy?: string
    /** security.txt Preferred-Languages. @example "en, nb" */
    languages?: string
    /** security.txt Canonical url. */
    canonical?: string
    /** security.txt Expires timestamp. @example "2027-01-01T00:00:00.000Z" */
    expires?: string
  }
}

export interface OidcEndpoints {
  discovery?: string
  authorization?: string
  token?: string
  userinfo?: string
  endSession?: string
  jwks?: string
}

export interface RelyingParty {
  issuer: string
  clientId: string
  scopes: string
  redirectPath: string
  headers: Record<string, string>
  endpoints: OidcEndpoints
  authorizeUrl: (returnTo: string) => Promise<string>
  mapViewer: (raw: Record<string, unknown>) => Viewer
}

export interface AuthFunctions {
  resolveViewer?: (rp: RelyingParty) => Promise<Viewer | null>
  startLogin?: (rp: RelyingParty, returnTo: string) => void | Promise<void>
  endSession?: (rp: RelyingParty, returnTo: string) => void | Promise<void>
  checkAccess?: AccessChecker
}

export interface AuthConfig {
  /** OAuth 2.0 issuer url. @example "https://auth.example.io" */
  issuer: string
  /** OAuth client id of this site. @example "samna-developer" */
  clientId: string
  /** Requested scopes. @example "openid profile email" */
  scopes?: string
  /** Redirect path on this origin. @example "/auth/callback" */
  redirectPath?: string
  /** What a gated page does for a viewer it denies, unless the page sets its own gateDenied: a path on this origin to redirect to, or 404 to show the not found page. Defaults to "/". @example "404" */
  gateDenied?: string | 404
  /** Extra headers sent to the auth endpoints. */
  headers?: Record<string, string>
  /** Endpoint overrides when discovery is unavailable. */
  endpoints?: OidcEndpoints
  /** Runtime auth functions supplied through the client module. */
  functions?: AuthFunctions
  /**
   * Build time bundling of gated pages. Called once per page carrying a gate value; the returned
   * string names the guarded bundle the page lands in under dist/_guarded/<name>/. Requires a
   * nimpress.config.ts since json carries no functions; without it the gate value is the bundle name.
   * @example (frontmatter) => frontmatter.gate === "internal" ? "staff" : "partners"
   */
  guard?: GuardFunction
}

export interface NimpressRepoConfig {
  url?: string
  editUri?: string
  actions?: Array<'edit' | 'view'>
}

export interface NimpressFeedbackRating {
  icon: string
  name: string
  data: string
  note: string
  html?: string
}

export interface NimpressFeedbackConfig {
  /** Endpoint receiving every click as a json post with path, data, and name. @example "https://auth.example.io/api/feedback" */
  endpoint?: string
  /** App slug sent as the SAuth-App-Slug header with every post. @example "samna-developer" */
  appSlug?: string
  functions?: FeedbackFunctions
  title: string
  ratings: NimpressFeedbackRating[]
}

export interface NimpressAnnounceConfig {
  text: string
  link?: string
  dismiss?: boolean
  html?: string
}

export interface NimpressSocialLink {
  icon: string
  link: string
  name?: string
}

export interface NimpressFooterConfig {
  text?: string
  copyright?: string
  social?: NimpressSocialLink[]
  navigation?: boolean
}

export type ThemeComponentName = (typeof themeComponentNames)[number]

export interface NimpressConfig {
  title: string
  logo?: string
  github?: string
  brand?: NimpressBrandConfig
  theme?: string
  themes?: string[]
  components?: Partial<Record<ThemeComponentName, Component<any>>>
  base?: string
  contentRoot: string
  navRoutes?: NavRoute[]
  auth?: AuthConfig
  subscribe?: SubscribeConfig
  site?: SiteMeta
  seo?: NimpressSeoConfig
  footer?: NimpressFooterConfig
  announce?: NimpressAnnounceConfig
  repo?: NimpressRepoConfig
  feedback?: NimpressFeedbackConfig
  status?: Record<string, string>
  tabs?: NimpressTabsConfig
  /** Image behavior in the prose. lightbox opens every image full size on click. @example { "lightbox": true } */
  images?: NimpressImagesConfig
  /** Folder of custom svg icons a :name: shortcode resolves in, beside the lucide set. @example "./assets/icons" */
  icons?: string
  /** Math syntax in the prose, $...$ inline and $$...$$ display, rendered by katex. false turns it off for sites that write dollar signs. */
  math?: boolean
  /** Tag icons and the tag to identifier map behind the tag row and the tags page. */
  tags?: NimpressTagsConfig
  guardedBase?: string
  manifest?: Manifest
  searchIndex?: SearchEntry[]
  pageLoader?: Record<string, () => Promise<{ default: unknown } | unknown>>
  bodyLoader?: Record<string, () => Promise<PageBody>>
  accessChecker?: AccessChecker
}

export interface NimpressPathsConfig {
  /** Build output root. @example "dist" */
  out?: string
  /** Cache root for every nimpress operation, layered per feature beneath it. @example "node_modules/.nimpress" */
  cache?: string
  /** Folder the export command collects pages into for the docs-sync pipeline. @example ".nimpress" */
  export?: string
  /** Folder under out and url route segment for the component module harness bundles, served at /<modules>/<system>/. @example "_components" */
  modules?: string
  /** Folder under out and url route segment for guarded bundles, served at /<guarded>/<bundle>/. @example "_guarded" */
  guarded?: string
}

export interface ResolvedPaths {
  out: string
  cache: string
  export: string
  modules: string
  guarded: string
}

export interface NimpressBannerConfig {
  /** Banner title, defaults to the site title. */
  title?: string
  /** Line under the title. @example "Component workshop" */
  tagline?: string
  /** Company name in the banner footer. @example "Nimling" */
  company?: string
  /** Version label, defaults to the consumer package version. */
  version?: string
}

export interface NimpressImagesConfig {
  /** Opens every image in the prose in a lightbox on click; without it only images carrying the zoom class open. */
  lightbox?: boolean
}

export interface NimpressCommandsConfig {
  /** Commands a page may run through the dev server: none, all, or a list where the first word is the command and every further word matches one argument, * any characters inside it and a trailing ** any remaining arguments. @example ["git status", "git log **", "claude -p --model *"] */
  allow: 'none' | 'all' | string[]
}

export interface NimpressDropdownConfig {
  /** Label on the trigger and above the choices. @example "Language" */
  title?: string
  /** Line under the title in the open panel. */
  description?: string
  /** Value order in the panel; values pages declare beyond it follow in the order they appear. @example ["Vue", "Svelte"] */
  values?: string[]
  /** Shows the dropdown in the header on wide screens instead of the sidebar footer. */
  header?: boolean
}

export interface NimpressTabsConfig {
  /** Selects the same label in every tab group on the site when one is clicked, remembered across pages. */
  linked?: boolean
}

export interface NimpressUserConfig {
  /** Site title shown in the header and the tab. @example "Nimtech Components" */
  title?: string
  /** Header logo url, absolute or under assetUrlBase. @example "/assets/logo.svg" */
  logo?: string
  /** Repository url rendered as the header GitHub link. @example "https://github.com/nimling/nimpress" */
  github?: string
  /** Brand colors written onto the theme tokens. @example { "primary": "#CC785C" } */
  brand?: NimpressBrandConfig
  /** Footer: the site wide line, a copyright, social links, and previous and next links. @example { "text": "Made with nimpress", "navigation": true } */
  footer?: NimpressFooterConfig
  /** Announcement bar above the header. text is one markdown line, link wraps it, dismiss adds a close button. @example { "text": "v2.4 is out", "dismiss": true } */
  announce?: NimpressAnnounceConfig
  /** Repository actions on every doc page. url defaults to github, editUri to edit/main/<contentDir>/, actions lists edit and view. @example { "actions": ["edit", "view"] } */
  repo?: NimpressRepoConfig
  /** The was this page helpful widget under every doc page. Each rating carries an icon, a name, the data the nimpress:feedback event reports, and a markdown note shown after the click. */
  feedback?: NimpressFeedbackConfig
  /** Page status identifiers mapped to the label the sidebar mark carries, new and deprecated are present without configuration. @example { "beta": "Beta" } */
  status?: Record<string, string>
  /** Sidebar filters a reader picks from the sidebar footer, a dropdown id to its title, description, and value order. Pages join one through the dropdown frontmatter block. @example { "language": { "title": "Language", "values": ["Vue", "Svelte"] } } */
  dropdowns?: Record<string, NimpressDropdownConfig>
  /** Content tab groups. linked selects the same label in every tab group on the site when one is clicked, remembered across pages. @example { "linked": true } */
  tabs?: NimpressTabsConfig
  images?: NimpressImagesConfig
  /** Extra header navigation routes. @example [{ "text": "API", "link": "/api" }] */
  navRoutes?: NavRoute[]
  /** OAuth 2.0 session login and the build time guard function for gated pages. */
  auth?: AuthConfig
  /** Path to a client module exporting authFunctions, subscribeFunctions, and feedbackFunctions. @example "./docs/client.ts" */
  client?: string
  /** Changelog subscription wiring. */
  subscribe?: SubscribeConfig
  /** Cli commands a page may call or listen to through the dev server on localhost, never in a build. allow is none by default. @example { "allow": ["git status", "claude -p **"] } */
  commands?: NimpressCommandsConfig
  /** Generated metadata and ai crawler rules. @example { "auto": true, "ai": { "index": false } } */
  seo?: NimpressSeoConfig
  /** SEO, robots, llms.txt, webmanifest, and security.txt emission. */
  meta?: NimpressMetaConfig
  /** Canonical site identity used for absolute urls, sitemap, and social cards. @example { "title": "Docs", "url": "https://developer.example.io" } */
  site?: SiteMeta
  /** Url prefix the whole site is served under, for a project page or a subfolder deploy. @example "/nimpress/" */
  base?: string
  /** Folder holding the markdown content. @example "docs" */
  contentDir?: string
  /** Root assets folder copied into the build. @example "assets" */
  assetsDir?: string
  /** Url base the assets folder serves under. @example "/assets" */
  assetUrlBase?: string
  /** Build output, cache, export, and served route folders. Every field is optional and carries a default. */
  paths?: NimpressPathsConfig
  /** Slug prefixes excluded from the site. @example ["drafts"] */
  exclude?: string[]
  /** Frontmatter defaults applied to every page that leaves the field unset. @example { "lastUpdated": true } */
  defaultFrontmatter?: Partial<Frontmatter>
  /** Path prefixes the frontmatter defaults skip. @example ["/api"] */
  defaultFrontmatterExclude?: string[]
  /** Dev server banner, false disables it. */
  banner?: NimpressBannerConfig | false
  /** Theme the site renders in: stock, glass, or a path to a stylesheet building on stock. @example "glass" */
  theme?: string
  /** Themes the reader can switch between from the header, stock, glass, or stylesheet paths. The theme field names the default. @example ["stock", "glass"] */
  themes?: string[]
  /** Components replacing the stock ones: a component name to a Svelte component file. @example { "Header": "./docs/theme/Header.svelte" } */
  components?: Partial<Record<ThemeComponentName, string>>
  /** Extra stylesheets loaded after the framework styles. @example "docs/overrides.css" */
  css?: string | string[]
  /** Vite overrides merged into the site and harness configs. @example { "resolve": { "alias": { "@": "./src" } } } */
  vite?: Record<string, unknown>
  /** Component workshop systems, one entry per component library. */
  /** Custom page types: a type name to a Svelte component file, a new name registers a type and a built in name replaces its renderer. @example { "spotlight": "./docs/types/Spotlight.svelte" } */
  pageTypes?: Record<string, string>
  modules?: ModuleSystemConfig[]
}

export interface ResolvedNimpressConfig {
  title: string
  logo?: string
  github?: string
  brand?: NimpressBrandConfig
  footer?: NimpressFooterConfig
  announce?: NimpressAnnounceConfig
  repo?: NimpressRepoConfig
  feedback?: NimpressFeedbackConfig
  status: Record<string, string>
  dropdowns: Record<string, NimpressDropdownConfig>
  tabs: NimpressTabsConfig
  images: NimpressImagesConfig
  icons?: string
  math: boolean
  tags?: NimpressTagsConfig
  navRoutes?: NavRoute[]
  auth?: AuthConfig
  client?: string
  subscribe?: SubscribeConfig
  commands: NimpressCommandsConfig
  meta?: NimpressMetaConfig
  seo?: NimpressSeoConfig
  site?: SiteMeta
  base: string
  contentDir: string
  assetsDir: string
  assetUrlBase: string
  paths: ResolvedPaths
  exclude: string[]
  defaultFrontmatter: Partial<Frontmatter>
  defaultFrontmatterExclude: string[]
  banner: NimpressBannerConfig | false
  theme: string
  themes: string[]
  components: Partial<Record<ThemeComponentName, string>>
  css: string[]
  vite: Record<string, unknown>
  pageTypes: Record<string, string>
  modules: ModulesConfig
}

export interface NavRoute {
  text: string
  link: string
  gate?: string
}

export interface OpenApiOperation {
  id: string
  method: string
  path: string
  tag: string
  summary: string
  description?: string
  parameters?: OpenApiParameter[]
  requestBody?: unknown
  responses?: Record<string, unknown>
}

export interface OpenApiParameter {
  name: string
  in: string
  required?: boolean
  schema?: unknown
  description?: string
}
