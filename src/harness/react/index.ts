import { createElement, type ComponentType, type ReactNode } from 'react'
import './harness.css'
import { HarnessKey, useHarness, type HarnessContext } from './context'

export { HarnessKey, createHarnessContext, useHarness, type HarnessContext, type HarnessState } from './context'

export function ComponentHarness({ children }: { children?: ReactNode }): ReactNode {
  return createElement('div', { className: 'nimpress-harness' }, children)
}

export function ComponentHarnessEffects({ children }: { children?: ReactNode }): ReactNode {
  const { shadow } = useHarness()
  return createElement(
    'div',
    { className: shadow ? 'nimpress-harness-effects nimpress-harness-shadow' : 'nimpress-harness-effects' },
    children
  )
}

export function ComponentHarnessOverlay(): ReactNode {
  const { overlay } = useHarness()
  return overlay ? createElement(overlay) : null
}

export function ComponentStory(): ReactNode {
  const { component, props } = useHarness()
  return component ? createElement(component, props) : null
}

export function DefaultHarness({ children }: { children?: ReactNode }): ReactNode {
  return createElement(
    ComponentHarness,
    null,
    createElement(ComponentHarnessEffects, null, children),
    createElement(ComponentHarnessOverlay)
  )
}

export function HarnessRoot({
  ctx,
  harness,
  storyHarness
}: {
  ctx: HarnessContext
  harness: ComponentType<{ children?: ReactNode }>
  storyHarness?: ComponentType<{ children?: ReactNode }> | null
}): ReactNode {
  const leaf = createElement(ComponentStory)
  const inner = storyHarness ? createElement(storyHarness, null, leaf) : leaf
  return createElement(HarnessKey.Provider, { value: ctx }, createElement(harness, null, inner))
}
