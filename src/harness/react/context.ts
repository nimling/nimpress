import { createContext, useContext, useSyncExternalStore, type ComponentType } from 'react'

export interface HarnessState {
  component: ComponentType<any> | null
  props: Record<string, unknown>
  overlay: ComponentType<any> | null
  shadow: boolean
  zoom: number
}

export interface HarnessContext {
  get: () => HarnessState
  set: (patch: Partial<HarnessState>) => void
  subscribe: (listener: () => void) => () => void
}

export const HarnessKey = createContext<HarnessContext | null>(null)

export function createHarnessContext(): HarnessContext {
  let state: HarnessState = { component: null, props: {}, overlay: null, shadow: false, zoom: 1 }
  const listeners = new Set<() => void>()
  return {
    get: () => state,
    set: (patch) => {
      state = { ...state, ...patch }
      for (const listener of [...listeners]) listener()
    },
    subscribe: (listener) => {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    }
  }
}

export function useHarness(): HarnessState {
  const ctx = useContext(HarnessKey)
  if (!ctx) throw new Error('nimpress harness primitive used outside a ComponentHarness tree')
  return useSyncExternalStore(ctx.subscribe, ctx.get, ctx.get)
}
