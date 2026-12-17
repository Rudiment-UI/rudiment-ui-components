/**
 * Maps the tier-3 tokens in `tokens/components.json` to the components they style,
 * for the agent docs (`dist/components.json`, `dist/llms-full.txt`, the MCP server).
 *
 * Each token group (`component.button`, `layout.stack`, `typography.heading`) belongs
 * to the component whose kebab name matches the group key: `button` → `RudiButton`,
 * `icon-button` → `RudiIconButton`. Matching is by whole group key, never by string
 * prefix, so `RudiIcon` doesn't claim the `icon-button` tokens. Groups whose key isn't
 * a component name are listed in `GROUP_OWNERS`. `scripts/component-docs.test.mjs`
 * fails when a group maps to no exported component.
 *
 * Token names come from the JSON. Defaults are read as written in the committed
 * `tokens/build/tokens.css`, and a theme is listed for a token when the token resolves
 * to a different value under that theme's `data-theme` block.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const TOKENS_JSON = path.join(ROOT, 'tokens/components.json')
const BUILD = path.join(ROOT, 'tokens/build')

/** Groups whose key isn't the kebab name of the component (or components) they style. */
export const GROUP_OWNERS = {
  'component.character-count': ['RudiInput', 'RudiTextarea'],
  'component.field-label': ['RudiInput', 'RudiSelect', 'RudiTextarea'],
  'component.progress': ['RudiProgressBar'],
  'component.chart': ['RudiBarChart', 'RudiLineChart', 'RudiDonutChart', 'RudiSparkline'],
  'component.kanban': ['RudiKanbanBoard'],
  'component.toast': ['RudiToastRegion'],
  'typography.body': ['RudiText'],
  'typography.body-sm': ['RudiText'],
  'typography.caption': ['RudiText'],
  'typography.overline': ['RudiText'],
  'typography.code': ['RudiText'],
}

/**
 * Groups that style a component the package doesn't export yet. They are left out of
 * the agent docs, because an agent can't render the component they style.
 */
export const UNEXPORTED_GROUPS = {
  'component.footer': 'RudiFooter exists in src/components/Footer but is not exported from src/index.ts.',
}

const pascal = (kebab) => kebab.replace(/(^|-)([a-z0-9])/g, (_, __, c) => c.toUpperCase())

/** Flattens a group's JSON into token name suffixes, in source order: `padding-y-sm`, `1-size`. */
function leafNames(node, trail = []) {
  if (node && typeof node === 'object' && '$value' in node) return [trail.join('-')]
  return Object.entries(node ?? {})
    .filter(([k]) => !k.startsWith('$'))
    .flatMap(([k, v]) => leafNames(v, [...trail, k]))
}

/** Custom properties declared in a CSS file's first rule whose selector matches `selector`. */
function declarations(css, selector) {
  const vars = {}
  const blocks = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
  const block = blocks.find(([, sel]) => sel.replace(/\/\*[\s\S]*?\*\//g, '').trim() === selector)
  if (!block) return vars
  for (const [, name, value] of block[2].replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g))
    vars[name] = value.trim()
  return vars
}

/** Replaces every `var(--x)` with the value of `--x` until nothing is left to resolve. */
function resolve(value, vars, depth = 0) {
  if (depth > 20) return value
  const next = value.replace(/var\((--[\w-]+)\)/g, (m, name) => (name in vars ? vars[name] : m))
  return next === value ? value : resolve(next, vars, depth + 1)
}

/** Theme names with a build file, in a stable order. `auto` repeats `dark`, so it is left out. */
function themeFiles() {
  return fs
    .readdirSync(BUILD)
    .map((f) => f.match(/^tokens-(.+)\.css$/)?.[1])
    .filter((t) => t && t !== 'responsive' && t !== 'auto-dark')
    .sort()
}

/**
 * Every token group in `tokens/components.json` with its CSS prefix, owners and tokens.
 * `owners` is empty for a group that matches no name in `componentNames`; the test reports those.
 */
export function collectTokenGroups(componentNames) {
  const json = JSON.parse(fs.readFileSync(TOKENS_JSON, 'utf8'))
  const names = new Set(componentNames)
  const base = {
    ...declarations(fs.readFileSync(path.join(BUILD, 'tokens-responsive.css'), 'utf8'), ':root, [data-theme]'),
    ...declarations(fs.readFileSync(path.join(BUILD, 'tokens.css'), 'utf8'), ':root'),
  }
  const themes = themeFiles().map((theme) => {
    const own = declarations(fs.readFileSync(path.join(BUILD, `tokens-${theme}.css`), 'utf8'), `[data-theme="${theme}"]`)
    return { theme, vars: { ...base, ...own } }
  })

  const groups = []
  for (const [tier, members] of Object.entries(json)) {
    for (const [key, node] of Object.entries(members)) {
      const id = `${tier}.${key}`
      if (UNEXPORTED_GROUPS[id]) continue
      const prefix = `--rudi-${tier}-${key}-`
      const owners = (GROUP_OWNERS[id] ?? [`Rudi${pascal(key)}`]).filter((n) => names.has(n))
      const tokens = leafNames(node).map((suffix) => {
        const name = prefix + suffix
        if (!(name in base)) throw new Error(`${name} is in tokens/components.json but not in tokens/build/tokens.css. Run \`npm run build:tokens\`.`)
        const resolved = resolve(base[name], base)
        return {
          name,
          default: base[name],
          themes: themes.filter(({ vars }) => resolve(`var(${name})`, vars) !== resolved).map(({ theme }) => theme),
        }
      })
      groups.push({ id, prefix, owners, tokens })
    }
  }
  return groups
}

/** `{ RudiButton: [{ prefix, tokens }], … }` for every group that has an owner. */
export function tokensByComponent(groups) {
  const out = {}
  for (const g of groups) for (const owner of g.owners) (out[owner] ??= []).push({ prefix: g.prefix, tokens: g.tokens })
  return out
}
