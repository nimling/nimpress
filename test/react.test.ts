import { describe, expect, it } from 'vitest'
import { parseReactComponent } from '../src/modules/parse/react'
import { harnessEntrySource } from '../src/modules/harness'
import { frameworkOf } from '../src/modules/resolve'

const source = `import { forwardRef, type ReactNode } from 'react'

export interface CardProps {
  /** Title shown at the top. */
  title: string
  /** Visual weight. */
  tone?: 'plain' | 'strong'
  count?: number
  onSelect?: (id: string) => void
  header?: ReactNode
  footer?: (props: { count: number }) => ReactNode
}

export const Card = forwardRef<HTMLDivElement, CardProps>((props, ref) => null)
`

describe('the react component parser', () => {
  it('reads props, emits and slots from the Props interface', () => {
    const schema = parseReactComponent(source, 'Card')
    expect(schema.props.map((p) => p.name)).toEqual(['title', 'tone', 'count'])
    expect(schema.props[0]).toMatchObject({ name: 'title', required: true, description: 'Title shown at the top.' })
    expect(schema.props[1]).toMatchObject({ name: 'tone', kind: 'select' })
    expect(schema.emits).toEqual(['onSelect'])
    expect(schema.slots.map((s) => s.name)).toEqual(['header', 'footer'])
  })

  it('reads a props type the component names differently', () => {
    const schema = parseReactComponent(
      'interface PanelProps { open?: boolean }\nexport function Drawer(props: PanelProps) { return null }',
      'Drawer'
    )
    expect(schema.props.map((p) => p.name)).toEqual(['open'])
  })
})

describe('the react harness entry', () => {
  it('mounts through react-dom and the react harness', () => {
    const entry = harnessEntrySource('react', { component: 'Card', importSpec: '/src/Card.tsx' }, ['/a.css'], undefined, undefined)
    expect(entry).toContain("from 'react-dom/client'")
    expect(entry).toContain("from '@nimtech/nimpress/harness/react'")
    expect(entry).toContain('import "/a.css"')
    expect(entry).toContain('createRoot(document.getElementById(\'stage\'))')
  })
})

describe('the framework of a component file', () => {
  it('maps the file extension', () => {
    expect(frameworkOf('/a/B.vue')).toBe('vue')
    expect(frameworkOf('/a/B.svelte')).toBe('svelte')
    expect(frameworkOf('/a/B.tsx')).toBe('react')
  })
})
