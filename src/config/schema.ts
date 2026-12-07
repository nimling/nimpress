import { z } from 'zod'
import type { NimpressUserConfig } from '../types'
import { themeComponentNames } from './defaults'

const brandSchema = z.object({
  primary: z.string().optional(),
  primaryHover: z.string().optional()
}).passthrough()

const siteSchema = z.object({
  title: z.string(),
  url: z.string().optional(),
  description: z.string().optional(),
  ogImage: z.string().optional(),
  twitterSite: z.string().optional(),
  locale: z.string().optional()
}).passthrough()

const navRouteSchema = z.object({
  text: z.string(),
  link: z.string(),
  gate: z.string().optional()
})

const bannerSchema = z.object({
  title: z.string().optional(),
  tagline: z.string().optional(),
  company: z.string().optional(),
  version: z.string().optional()
}).passthrough()

const moduleSystemSchema = z.object({
  name: z.string(),
  framework: z.enum(['vue', 'svelte', 'react']),
  source: z.string().optional(),
  package: z.string().optional(),
  version: z.string().optional(),
  css: z.array(z.string()).optional(),
  setup: z.string().optional(),
  harness: z.string().optional(),
  port: z.number().optional(),
  visibility: z.enum(['visible', 'dev-only']).optional()
})

export const userConfigSchema = z.object({
  title: z.string().optional(),
  logo: z.string().optional(),
  github: z.string().optional(),
  brand: brandSchema.optional(),
  footer: z.object({
    text: z.string().optional(),
    copyright: z.string().optional(),
    social: z.array(z.object({ icon: z.string(), link: z.string(), name: z.string().optional() })).optional(),
    navigation: z.boolean().optional()
  }, { invalid_type_error: 'footer is an object; put the line under footer.text' }).optional(),
  repo: z.object({
    url: z.string().optional(),
    editUri: z.string().optional(),
    actions: z.array(z.enum(['edit', 'view'])).optional()
  }).optional(),
  feedback: z.object({
    title: z.string(),
    endpoint: z.string().optional(),
    appSlug: z.string().optional(),
    ratings: z.array(z.object({ icon: z.string(), name: z.string(), data: z.string(), note: z.string() }))
  }).optional(),
  announce: z.object({
    text: z.string(),
    link: z.string().optional(),
    dismiss: z.boolean().optional()
  }).optional(),
  status: z.record(z.string()).optional(),
  dropdowns: z.record(z.object({
    title: z.string().optional(),
    description: z.string().optional(),
    values: z.array(z.string()).optional(),
    header: z.boolean().optional()
  })).optional(),
  tabs: z.object({ linked: z.boolean().optional() }).optional(),
  images: z.object({ lightbox: z.boolean().optional() }).optional(),
  icons: z.string().optional(),
  math: z.boolean().optional(),
  tags: z.object({ icons: z.record(z.string()).optional(), map: z.record(z.string()).optional() }).optional(),
  navRoutes: z.array(navRouteSchema).optional(),
  auth: z.object({
    issuer: z.string(),
    clientId: z.string(),
    scopes: z.string().optional(),
    redirectPath: z.string().optional(),
    gateDenied: z.union([z.literal(404), z.string().regex(/^(404|\/.*)$/)]).optional(),
    headers: z.record(z.string()).optional(),
    endpoints: z.object({
      discovery: z.string().optional(),
      authorization: z.string().optional(),
      token: z.string().optional(),
      userinfo: z.string().optional(),
      endSession: z.string().optional(),
      jwks: z.string().optional()
    }).passthrough().optional(),
    guard: z.custom<(...args: unknown[]) => string>((v) => v === undefined || typeof v === 'function').optional()
  }).passthrough().optional(),
  client: z.string().optional(),
  subscribe: z.object({
    endpoint: z.string().optional(),
    appSlug: z.string().optional()
  }).passthrough().optional(),
  commands: z.object({
    allow: z.union([z.enum(['none', 'all']), z.array(z.string().regex(/\S/))])
  }).optional(),
  seo: z.object({
    auto: z.boolean().optional(),
    ai: z.object({ index: z.boolean().optional() }).passthrough().optional()
  }).passthrough().optional(),
  meta: z.object({
    keywords: z.array(z.string()).optional(),
    localeAlternates: z.array(z.string()).optional(),
    organization: z.record(z.unknown()).optional(),
    robots: z.object({
      block: z.array(z.string()).optional(),
      append: z.string().optional(),
      custom: z.string().optional()
    }).passthrough().optional(),
    llms: z.object({
      summary: z.string().optional(),
      append: z.string().optional(),
      full: z.boolean().optional()
    }).passthrough().optional(),
    og: z.object({
      width: z.number().optional(),
      height: z.number().optional()
    }).passthrough().optional(),
    webmanifest: z.record(z.unknown()).optional(),
    humans: z.string().optional(),
    security: z.object({
      contact: z.string().optional(),
      policy: z.string().optional(),
      languages: z.string().optional(),
      canonical: z.string().optional(),
      expires: z.string().optional()
    }).passthrough().optional()
  }).passthrough().optional(),
  site: siteSchema.optional(),
  base: z.string().optional(),
  contentDir: z.string().optional(),
  assetsDir: z.string().optional(),
  assetUrlBase: z.string().optional(),
  paths: z.object({
    out: z.string().optional(),
    cache: z.string().optional(),
    export: z.string().optional(),
    modules: z.string().optional(),
    guarded: z.string().optional()
  }).passthrough().optional(),
  exclude: z.array(z.string()).optional(),
  defaultFrontmatter: z.record(z.unknown()).optional(),
  defaultFrontmatterExclude: z.array(z.string()).optional(),
  banner: z.union([bannerSchema, z.literal(false)]).optional(),
  theme: z.string().optional(),
  themes: z.array(z.string()).optional(),
  components: z.record(z.enum(themeComponentNames), z.string()).optional(),
  css: z.union([z.string(), z.array(z.string())]).optional(),
  vite: z.record(z.unknown()).optional(),
  pageTypes: z.record(z.string()).optional(),
  modules: z.array(moduleSystemSchema).optional()
}).passthrough()

export function parseUserConfig(input: unknown, source: string): NimpressUserConfig {
  const result = userConfigSchema.safeParse(input)
  if (!result.success) {
    console.warn(`[nimpress] invalid config in ${source}: ${result.error.message}`)
    return {}
  }
  return result.data as NimpressUserConfig
}
