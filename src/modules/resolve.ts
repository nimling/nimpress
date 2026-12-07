import { existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import type { ModuleFramework, ModulesConfig, ModuleSystemConfig } from '../types'

export const componentExts: Record<ModuleFramework, string[]> = {
  vue: ['.vue'],
  svelte: ['.svelte'],
  react: ['.tsx', '.ts']
}

export const storyHelpers: Record<ModuleFramework, string> = {
  vue: 'vueStory',
  svelte: 'svelteStory',
  react: 'reactStory'
}

export function frameworkOf(componentFile: string): ModuleFramework | null {
  for (const [framework, exts] of Object.entries(componentExts) as Array<[ModuleFramework, string[]]>) {
    if (exts.some((ext) => componentFile.endsWith(ext))) return framework
  }
  return null
}

export interface ResolvedComponentSource {
  systemConfig: ModuleSystemConfig
  componentFile: string
  componentDir: string
  agentsMdPath: string
}

export function resolveComponentSource(
  cwd: string,
  modules: ModulesConfig,
  system: string,
  component: string,
  fileOverride?: string
): ResolvedComponentSource | null {
  const systemConfig = modules.systems[system]
  if (!systemConfig?.source) return null
  const root = resolve(cwd, systemConfig.source)
  const exts = componentExts[systemConfig.framework]
  const candidates = fileOverride
    ? [resolve(root, fileOverride)]
    : [...exts.map((ext) => join(root, component, component + ext)), ...exts.map((ext) => join(root, component + ext))]
  for (const file of candidates) {
    if (!fileOverride && !file.startsWith(root)) continue
    if (!existsSync(file)) continue
    const componentDir = dirname(file)
    return {
      systemConfig,
      componentFile: file,
      componentDir,
      agentsMdPath: join(componentDir, 'AGENTS.md')
    }
  }
  return null
}
