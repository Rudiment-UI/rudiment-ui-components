// Every public export has an import path of its own (`rudiment-ui/button`), and every path has what it needs.
import { globSync, readFileSync } from 'node:fs'
import { beforeAll, describe, expect, it } from 'vitest'
import { buildComponentStyles } from './component-styles.mjs'
import { collectEntries } from './source-graph.mjs'
import { readTokenRules } from './tokens.mjs'
import { readTokenCss } from './vitest-plugin.mjs'

const entries = collectEntries()
const names = (path) => entries.find((entry) => entry.path === path)?.exports.map(({ name }) => name)

describe('import paths', () => {
  it('cover every export of src/index.ts, except cn, which had a path already', () => {
    const index = readFileSync('src/index.ts', 'utf8').replace(/\/\*[^]*?\*\/|\/\/.*/g, '')
    const exported = [...index.matchAll(/export (?:type )?\{([^}]*)\}/g)].flatMap(([, list]) =>
      list.split(',').map((item) => item.trim().split(/\s+as\s+/).at(-1)).filter(Boolean),
    )
    const covered = new Set(entries.flatMap(({ exports }) => exports.map(({ name }) => name)))
    expect(exported.length).toBeGreaterThan(200)
    expect(exported.filter((name) => !covered.has(name))).toEqual(['cn'])
  })

  it('give each component one path, so there is one answer to "where do I import it from?"', () => {
    const paths = new Map()
    for (const { path, exports } of entries) {
      for (const { name, isType } of exports) if (!isType) paths.set(name, [...(paths.get(name) ?? []), path])
    }
    const repeated = [...paths].filter(([, list]) => list.length > 1)
    // The options of a select and of a combo box are the same component.
    expect(repeated).toEqual([['RudiOption', ['select', 'combo-box']]])
  })

  it('are the names of the docs pages', () => {
    const kebab = (title) => title.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase()
    const pages = globSync('src/{components,layouts,typography}/**/*.stories.tsx').map((file) =>
      kebab(readFileSync(file, 'utf8').match(/^  title: '(?:.+\/)?([^/']+)',$/m)[1]),
    )
    expect(pages.filter((page) => !names(page))).toEqual([])
  })

  it('bring the parts of a component with it', () => {
    expect(names('card')).toEqual(expect.arrayContaining(['RudiCard', 'RudiCardHeader', 'RudiCardBody', 'RudiCardFooter', 'RudiCardProps']))
    expect(names('tabs')).toEqual(expect.arrayContaining(['RudiTabs', 'RudiTabList', 'RudiTab', 'RudiTabPanel']))
    expect(names('stack')).toEqual(expect.arrayContaining(['RudiStack', 'RudiSpace']))
    expect(names('table')).toEqual(expect.arrayContaining(['RudiTable', 'Key', 'Selection', 'SortDescriptor']))
    expect(names('line-chart')).not.toContain('RudiBarChart')
    expect(names('bar-chart')).toContain('RudiChartTooltipPayload')
  })

  it('are all exported by package.json, with their types and stylesheets', () => {
    const { exports } = JSON.parse(readFileSync('package.json', 'utf8'))
    expect(exports['./*']).toEqual({ types: './dist/entries/*.d.ts', import: './dist/entries/*.js' })
    expect(exports['./styles/*']).toEqual({ types: './styles.d.ts', default: './dist/entries/*.css' })
    // A path that is also listed by name would point somewhere else.
    expect(entries.filter(({ path }) => `./${path}` in exports)).toEqual([])
  })

  it('fail for an export this build cannot place, instead of leaving it out', () => {
    expect(() => collectEntries("export * from './components/Button/Button'")).toThrow(/import path/)
    expect(() => collectEntries("export { splitFooter } from './utils/splitFooter'")).toThrow(/no import path/)
  })
})

describe('separate stylesheets', () => {
  const tokenCss = readTokenCss()
  const { rules } = readTokenRules(tokenCss)
  /** Every token with its selectors, conditions, and values, in order. */
  const valuesByToken = (tokenRules) => {
    const values = new Map()
    for (const { selector, conditions, tokens } of tokenRules) {
      for (const [name, value] of tokens) values.set(name, `${values.get(name) ?? ''}${selector} ${conditions.join()} ${value}\n`)
    }
    return values
  }
  let styles
  beforeAll(() => {
    styles = buildComponentStyles(tokenCss, entries)
  }, 60_000)

  it('exist for every path', () => {
    expect(Object.keys(styles).sort()).toEqual([...entries.map(({ path }) => path), 'tokens'].sort())
  })

  it('define every token they use, with its value in every theme', () => {
    const known = valuesByToken(rules)
    const wrong = Object.entries(styles).flatMap(([path, css]) => {
      const own = valuesByToken(readTokenRules(css.replace(/^(@media [^{]+\{)?:where\(([^)]*)\)\{/gm, '$1$2{')).rules)
      const used = new Set([...css.matchAll(/var\(\s*(--rudi-[\w-]+)/g)].map((match) => match[1]))
      return [...used]
        .filter((name) => known.has(name) && own.get(name) !== known.get(name))
        .map((name) => `${path}: ${name}`)
    })
    expect(wrong).toEqual([])
  })

  it('include the tokens a component reads or completes in code', () => {
    expect(styles.stack).toContain('--rudi-space-section:')
    expect(styles.stack).toContain('--rudi-spacing-12:')
    expect(styles['use-chart-theme']).toContain('--rudi-color-dataviz-series-1:')
    expect(styles.avatar).toContain('--rudi-component-avatar-auto-tint-1:')
  })

  it("leave another component's rules out", () => {
    expect(styles.button).toMatch(/\.rudi-button[{:]/)
    expect(styles.button).toMatch(/\.rudi-icon[{:]/)
    // Other classes appear only where a rule steps aside for them, or repeats what they override.
    const own = styles.button.replace(/:not\(:where\([^)]*\)\)/g, '')
    expect(own).not.toMatch(/\.rudi-(slider|dialog|date-picker)|--rudi-component-(slider|dialog|date-picker)/)
  })

  it("keep an app's token overrides stronger than their own values", () => {
    for (const css of Object.values(styles)) expect(css).not.toMatch(/(^|[\n{])(:root|\[data-theme)/)
  })
})
