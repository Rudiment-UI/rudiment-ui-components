// Picks the design tokens a component stylesheet needs, with their values in every theme.
import * as csstree from 'css-tree'

const THEME = /^(:root|\[data-theme(="?[\w-]+"?)?\])$/
const references = (value) => [...value.matchAll(/var\(\s*(--[\w-]+)/g)].map((match) => match[1])

/**
 * Reads the token rules at the start of the built stylesheet, up to the first component rule:
 * `[{ selector, conditions, tokens: [[name, value]] }]`.
 */
export function readTokenRules(css) {
  const rules = []
  let end = css.length
  const visit = (nodes, conditions) =>
    nodes.forEach((node) => {
      if (end < css.length) return
      if (node.type === 'Atrule' && node.name === 'media') return visit(node.block.children, [...conditions, csstree.generate(node.prelude)])
      const selector = node.type === 'Rule' && csstree.generate(node.prelude)
      if (!selector || !selector.split(',').every((part) => THEME.test(part))) {
        end = node.loc.start.offset
        return
      }
      rules.push({ selector, conditions, tokens: [...node.block.children].map((d) => [d.property, csstree.generate(d.value).trim()]) })
    })
  visit(csstree.parse(css, { positions: true, parseCustomProperty: false }).children, [])
  return { rules, rest: css.slice(end) }
}

/**
 * The names a stylesheet uses, and every name their values use. A token keeps its `var()` chain, so
 * an app can still override `--rudi-color-brand-primary` and see it in the button.
 */
export function neededTokens(tokenRules, componentCss, namesInCode) {
  const values = new Map()
  for (const { tokens } of tokenRules) {
    for (const [name, value] of tokens) values.set(name, [...(values.get(name) ?? []), value])
  }
  // `--rudi-spacing-*` stands for a name the component completes at runtime.
  const fromCode = namesInCode.flatMap((name) =>
    name.endsWith('*') ? [...values.keys()].filter((token) => token.startsWith(name.slice(0, -1))) : [name],
  )
  const needed = new Set()
  const queue = [...references(componentCss), ...fromCode]
  for (const name of queue) {
    if (needed.has(name) || !values.has(name)) continue
    needed.add(name)
    queue.push(...values.get(name).flatMap(references))
  }
  return needed
}

/**
 * The token rules with only the tokens in `needed`, or all of them. Every theme that sets a token
 * keeps its value, in the same order, so the last copy to load is always a complete one.
 *
 * `:where()` takes away the selectors' specificity. An app's own `:root { --rudi-…: … }` then wins
 * even when this file loads after it, as it can when a page brings in a new component.
 */
export function writeTokenRules(tokenRules, needed) {
  return tokenRules
    .map(({ selector, conditions, tokens }) => {
      const kept = needed ? tokens.filter(([name]) => needed.has(name)) : tokens
      if (!kept.length) return ''
      const rule = `:where(${selector}){${kept.map(([name, value]) => `${name}:${value}`).join(';')}}`
      return conditions.reduceRight((inner, condition) => `@media ${condition}{${inner}}`, rule)
    })
    .filter(Boolean)
    .join('\n')
}
