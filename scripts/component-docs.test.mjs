// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { renderMarkdown } from '../mcp/render.mjs'
import { collectApi, TOKEN_LINES_BUDGET, tokenLinesBytes } from './component-docs.mjs'
import { collectTokenGroups, GROUP_OWNERS } from './component-tokens.mjs'

/**
 * The generated agent docs (dist/llms.txt, dist/components.json) are only as
 * good as the JSDoc they're built from. These checks keep every public export
 * documented and every documented default honest.
 */
const api = collectApi()
const allComponents = api.components.flatMap((c) => [c, ...(c.parts ?? [])])
const norm = (s) => s.replace(/\s+/g, ' ').replace(/"/g, "'").trim()

describe('public API documentation', () => {
  it('describes every component and compound part', () => {
    const missing = allComponents.filter((c) => !c.reexportedFrom && !c.description).map((c) => c.name)
    expect(missing).toEqual([])
  })

  it('describes every prop the library declares', () => {
    const missing = allComponents.flatMap((c) =>
      c.props.filter((p) => p.origin === 'own' && !p.description).map((p) => `${c.name}.${p.name}`),
    )
    expect(missing).toEqual([])
  })

  it('documents every implementation default with a matching @default tag', () => {
    const wrong = allComponents.flatMap((c) =>
      c.props
        .filter((p) => p.origin === 'own' && p.implementationDefault !== undefined)
        .filter((p) => p.default === undefined || norm(p.default) !== norm(p.implementationDefault))
        .map((p) => `${c.name}.${p.name}: code ${p.implementationDefault}, @default ${p.default ?? '(missing)'}`),
    )
    expect(wrong).toEqual([])
  })

  it('describes every exported function, hook, and supporting type', () => {
    const missing = [...api.functions, ...api.types].filter((x) => !x.description).map((x) => x.name)
    expect(missing).toEqual([])
  })

  it('describes the fields of exported object types', () => {
    const missing = api.types.flatMap((t) =>
      (t.fields ?? []).filter((f) => f.origin === 'own' && !f.description).map((f) => `${t.name}.${f.name}`),
    )
    expect(missing).toEqual([])
  })
})

describe('component tokens in the agent docs', () => {
  const names = api.components.map((c) => c.name)
  const groups = collectTokenGroups(names)
  const byName = Object.fromEntries(api.components.map((c) => [c.name, c]))

  it('maps every token group in tokens/components.json to an exported component', () => {
    // A new group needs a component named after it, or an entry in GROUP_OWNERS.
    expect(groups.filter((g) => !g.owners.length).map((g) => g.prefix)).toEqual([])
  })

  it('names only exported components in GROUP_OWNERS', () => {
    const missing = Object.values(GROUP_OWNERS)
      .flat()
      .filter((n) => !names.includes(n))
    expect(missing).toEqual([])
  })

  it('gives each component its own group and not a longer one that starts with its name', () => {
    expect(byName.RudiIcon.tokenPrefixes).toEqual(['--rudi-component-icon-'])
    expect(byName.RudiIcon.tokens.some((t) => t.name.includes('icon-button'))).toBe(false)
    expect(byName.RudiIconButton.tokenPrefixes).toEqual(['--rudi-component-icon-button-'])
    expect(byName.RudiInput.tokenPrefixes).toEqual([
      '--rudi-component-input-',
      '--rudi-component-character-count-',
      '--rudi-component-field-label-',
    ])
    expect(byName.RudiStack.tokenPrefixes).toEqual(['--rudi-layout-stack-'])
  })

  it('records the default as written in tokens.css and the themes that change it', () => {
    const primary = byName.RudiButton.tokens.find((t) => t.name === '--rudi-component-button-primary-bg')
    expect(primary.default).toBe('var(--rudi-color-brand-primary)')
    expect(primary.themes).toContain('dark')
    expect(primary.themes).not.toContain('compressed') // compressed changes spacing and radius only
    const gap = byName.RudiButton.tokens.find((t) => t.name === '--rudi-component-button-gap')
    expect(gap.themes).toEqual(expect.arrayContaining(['compressed', 'roomy']))
    expect(gap.themes).not.toContain('dark')
  })

  it('lists every token of tokens/components.json under at least one component', () => {
    const listed = new Set(api.components.flatMap((c) => (c.tokens ?? []).map((t) => t.name)))
    const all = groups.flatMap((g) => g.tokens.map((t) => t.name))
    expect(all.length).toBeGreaterThan(1000)
    expect(all.filter((n) => !listed.has(n))).toEqual([])
  })

  it('writes one line of prefix-stripped names per group under the component in llms-full.txt', () => {
    const full = renderMarkdown(api)
    const button = full.slice(full.indexOf('### RudiButton\n'), full.indexOf('### RudiInput\n'))
    expect(button).toMatch(/^Tokens \(--rudi-component-button-\*\): gap, font-weight, radius, .*primary-bg, /m)
    expect(button).not.toMatch(/: .*--rudi-component-button-primary-bg/)
  })

  it(`keeps the token lines within ${TOKEN_LINES_BUDGET} bytes of llms-full.txt`, () => {
    const bytes = tokenLinesBytes(api)
    expect(bytes).toBeGreaterThan(10_000)
    expect(bytes).toBeLessThanOrEqual(TOKEN_LINES_BUDGET)
  })
})
