import { existsSync, readdirSync, statSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { dirname, isAbsolute, join, relative, resolve } from 'node:path'
import type { ComponentPageData, ModuleFramework, ModulesConfig } from '../types'
import { parseVueComponent } from './parse/vue'
import { parseSvelteComponent } from './parse/svelte'
import { parseReactComponent } from './parse/react'
import { findComponentDts } from './parse/dts'
import { controlToJsonSchema, mockNameFor, formatFor, schemaFromJsonSchema, type ComponentJsonSchema } from './parse/typeMembers'
import type { ControlSpec } from '../types'
import { readComponentStories } from './stories'
import { componentExts, frameworkOf, resolveComponentSource } from './resolve'
import { devUpsertSchema, mergeComponentSchema, parseSchemaText, schemaFileIn } from './schema'

export interface BuiltComponentData {
  data: ComponentPageData
  watchFiles: string[]
}

function srcRootFor(componentDir: string): string | null {
  let dir = componentDir
  for (let i = 0; i < 8; i++) {
    if (dir.endsWith('/src')) return dir
    const parent = dirname(dir)
    if (parent === dir) return null
    dir = parent
  }
  return null
}

function scriptText(file: string, text: string): string {
  if (!file.endsWith('.vue') && !file.endsWith('.svelte')) return text
  return [...text.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n')
}

async function collectImportedTypes(
  componentDir: string,
  componentFile: string,
  text: string
): Promise<string> {
  const srcRoot = srcRootFor(componentDir)
  const seen = new Set<string>([resolve(componentFile)])
  const queue: Array<{ file: string; text: string; depth: number }> = [{ file: componentFile, text, depth: 0 }]
  let collected = ''
  while (queue.length) {
    const current = queue.shift()
    if (!current || current.depth >= 3) continue
    const body = scriptText(current.file, current.text)
    for (const m of body.matchAll(/from\s+['"]([^'"]+)['"]/g)) {
      const spec = m[1]
      let base: string | null = null
      if (spec.startsWith('.')) base = resolve(dirname(current.file), spec)
      else if (spec.startsWith('@/') && srcRoot) base = resolve(srcRoot, spec.slice(2))
      if (!base || !isAbsolute(base)) continue
      const candidates = [base, `${base}.ts`, `${base}.tsx`, `${base}.vue`, join(base, 'index.ts')]
      const target = candidates.find((c) => statIsFile(c))
      if (!target) continue
      const key = resolve(target)
      if (seen.has(key) || seen.size > 50) continue
      seen.add(key)
      const targetText = await readFile(target, 'utf-8')
      collected += scriptText(target, targetText) + '\n'
      queue.push({ file: target, text: targetText, depth: current.depth + 1 })
    }
  }
  return collected
}

function statIsFile(path: string): boolean {
  try {
    return statSync(path).isFile()
  } catch {
    return false
  }
}

export async function parseComponentSchema(
  componentDir: string,
  componentFile: string,
  framework: ModuleFramework,
  component: string
) {
  const text = await readFile(componentFile, 'utf-8')
  let extraTypes = ''
  for (const entry of readdirSync(componentDir)) {
    if (!entry.endsWith('.ts')) continue
    if (entry.endsWith('.stories.ts') || entry.endsWith('.story.ts')) continue
    extraTypes += await readFile(join(componentDir, entry), 'utf-8')
    extraTypes += '\n'
  }
  extraTypes += await collectImportedTypes(componentDir, componentFile, text)
  const parsed =
    framework === 'vue'
      ? parseVueComponent(text, component, extraTypes)
      : framework === 'svelte'
        ? parseSvelteComponent(text, component, extraTypes)
        : parseReactComponent(text, component, extraTypes)
  for (const p of parsed.props as ControlSpec[]) {
    if (!p.format) {
      const f = formatFor(p)
      if (f) p.format = f
    }
    if (!p.mock) p.mock = mockNameFor(p.name, controlToJsonSchema(p))
  }
  return parsed
}

export async function buildComponentPageData(opts: {
  cwd: string
  modules: ModulesConfig
  pageFile: string
  data: Record<string, unknown>
  editable: boolean
}): Promise<BuiltComponentData> {
  const { cwd, modules, pageFile, data, editable } = opts
  const system = String(data.system ?? '')
  const component = String(data.component ?? '')
  const fileOverride = typeof data.file === 'string' ? data.file : undefined
  const stories = await readComponentStories(dirname(pageFile))
  const source = resolveComponentSource(cwd, modules, system, component, fileOverride)
  const watchFiles: string[] = []

  if (editable && source) {
    const framework = componentExts[source.systemConfig.framework].some((ext) => source.componentFile.endsWith(ext))
      ? source.systemConfig.framework
      : (frameworkOf(source.componentFile) ?? source.systemConfig.framework)
    try {
      await devUpsertSchema(dirname(pageFile), component, source.componentFile, framework)
    } catch (err) {
      console.warn(`nimpress modules: ${system}/${component} schema upsert failed: ${String(err)}`)
    }
  }

  let schemaJson: ComponentJsonSchema | undefined
  const schemaFile = schemaFileIn(dirname(pageFile))
  if (schemaFile) {
    watchFiles.push(schemaFile.path)
    try {
      schemaJson = parseSchemaText(await readFile(schemaFile.path, 'utf-8'), schemaFile.form)
    } catch (err) {
      console.warn(`nimpress modules: ${system}/${component} ${schemaFile.form} schema failed to parse: ${String(err)}`)
    }
  } else {
    console.warn(
      `nimpress modules: ${system}/${component} has no schema file, controls stay empty, run nimpress modules update ${component}`
    )
  }

  let agentsMd: string | undefined
  let agentsMdPath: string | undefined
  if (source) {
    watchFiles.push(source.componentFile)
    agentsMdPath = relative(cwd, source.agentsMdPath)
    if (existsSync(source.agentsMdPath)) {
      agentsMd = await readFile(source.agentsMdPath, 'utf-8')
      watchFiles.push(source.agentsMdPath)
    }
  } else {
    const pkg = typeof data.package === 'string' ? data.package : modules.systems[system]?.package
    if (pkg) {
      const dtsPath = findComponentDts(cwd, pkg, component)
      if (dtsPath) {
        const packagedAgents = dtsPath.replace(/[^/]+$/, 'AGENTS.md')
        if (existsSync(packagedAgents)) {
          agentsMd = await readFile(packagedAgents, 'utf-8')
        }
      }
    }
  }

  const layer =
    data.schema && typeof data.schema === 'object' && !Array.isArray(data.schema)
      ? (data.schema as ComponentJsonSchema)
      : undefined
  if (layer) {
    schemaJson = schemaJson
      ? (mergeComponentSchema(layer, schemaJson as unknown as Record<string, unknown>).merged as ComponentJsonSchema)
      : layer
  }
  const schema = schemaJson ? schemaFromJsonSchema(component, schemaJson) : undefined

  const route = modules.route.replace(/\/$/, '')
  return {
    data: {
      system,
      component,
      package: typeof data.package === 'string' ? data.package : undefined,
      version: typeof data.version === 'string' ? data.version : undefined,
      agentsMd,
      agentsMdPath,
      editable: editable && !!source,
      harnessPath: `${route}/${encodeURIComponent(system)}/${encodeURIComponent(component)}/`,
      schema,
      schemaPath: schemaFile ? relative(cwd, schemaFile.path) : undefined,
      stories
    },
    watchFiles
  }
}
