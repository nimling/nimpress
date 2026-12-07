import type { ControlSchema, ControlSpec } from '../../types'
import { splitTypeMembers, controlFromType, applyAnnotations, extractTypeBody } from './typeMembers'

export function parseReactComponent(source: string, component: string, extraTypes = ''): ControlSchema {
  const typeContext = `${source}\n${extraTypes}`
  const annotated = [...source.matchAll(/\b([A-Za-z_$][\w$]*Props)\b/g)]
    .map((m) => m[1])
    .find((name) => name !== `${component}Props` && extractTypeBody(typeContext, name) !== null)
  const propsBody =
    extractTypeBody(typeContext, `${component}Props`) ?? (annotated ? extractTypeBody(typeContext, annotated) : null)

  const props: ControlSpec[] = []
  const slots: ControlSpec[] = []
  const emits: string[] = []

  if (propsBody) {
    for (const member of splitTypeMembers(propsBody)) {
      if (/\bReactNode\b|\bReactElement\b|\bJSX\.Element\b/.test(member.type)) {
        slots.push({ name: member.name, kind: 'slot', type: member.type, required: !member.optional })
        continue
      }
      if (/^on[A-Z]/.test(member.name) && /=>/.test(member.type)) {
        emits.push(member.name)
        continue
      }
      props.push(
        applyAnnotations(
          controlFromType(member.name, member.type, member.optional, typeContext, member.description),
          member
        )
      )
    }
  }

  return { component, props, slots, emits }
}
