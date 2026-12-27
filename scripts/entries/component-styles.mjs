// Builds one stylesheet per import path from the component stylesheets and the design tokens.
import { readFileSync } from 'node:fs'
import { createMeets, guardRules, readRules, writeRules } from './cascade.mjs'
import { SRC, collectEntries, collectSharedElements, moduleGraph, tokensInModule } from './source-graph.mjs'
import { neededTokens, readTokenRules, writeTokenRules } from './tokens.mjs'

/** Tokens that belong to one component. They come with its stylesheet, so `styles/tokens` leaves them out. */
const COMPONENT_TOKEN = /^--rudi-(component|layout|typography)-/

/** The component stylesheets, in the order they have in the full stylesheet. */
export const componentSheets = () =>
  moduleGraph([`${SRC}/index.ts`]).filter((file) => file.endsWith('.css') && file !== `${SRC}/styles.css`)

/**
 * `{ button: '…css…' }` for every import path, plus `tokens` for an app's own CSS.
 * `tokenCss` holds the token rules, in the order of the full stylesheet.
 */
export function buildComponentStyles(tokenCss, entries = collectEntries()) {
  const { rules: tokenRules } = readTokenRules(tokenCss)
  const files = componentSheets()
  const sheets = files.map((unit) => ({ unit, rules: readRules(readFileSync(unit, 'utf8'), unit) }))
  const animations = new Map()
  for (const { unit, rules } of sheets) {
    for (const { keyframes } of rules) {
      if (!keyframes) continue
      if (animations.has(keyframes)) throw new Error(`@keyframes ${keyframes} is in both ${animations.get(keyframes)} and ${unit}. Give each its own name.`)
      animations.set(keyframes, unit)
    }
  }
  const meets = createMeets(collectSharedElements(moduleGraph([`${SRC}/index.ts`])))
  const guarded = new Map(guardRules(sheets, meets).map(({ unit, rules }) => [unit, writeRules(rules)]))

  const styles = {}
  for (const { path, modules } of entries) {
    const css = files.filter((file) => modules.includes(file)).map((file) => guarded.get(file)).join('\n')
    for (const [name, unit] of animations) {
      if (new RegExp(`animation(-name)?:[^;}]*\\b${name}(?![\\w-])`).test(css) && !modules.includes(unit)) {
        throw new Error(`rudiment-ui/${path} uses @keyframes ${name}, but not ${unit}, which defines it.`)
      }
    }
    const tokens = neededTokens(tokenRules, css, modules.flatMap(tokensInModule))
    styles[path] = [writeTokenRules(tokenRules, tokens), css].filter(Boolean).join('\n')
  }
  const allNames = tokenRules.flatMap(({ tokens }) => tokens.map(([name]) => name))
  styles.tokens = writeTokenRules(tokenRules, new Set(allNames.filter((name) => !COMPONENT_TOKEN.test(name))))
  return styles
}
