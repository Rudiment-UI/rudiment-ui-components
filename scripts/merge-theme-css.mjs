// Declares the tokens that are the same in every theme once, in the built dist/index.css.
//
// A theme has to repeat a component token such as `--rudi-component-button-primary-bg:
// var(--rudi-color-brand-primary)` even though its text matches `:root`, because a custom
// property resolves its var() on the element that declares it. Without the repeat, a nested
// `data-theme` would inherit the outer theme's color. Most of each theme's rule is such repeats,
// and gzip can't remove them: they are further apart than its 32 kB window.
//
// So each declaration found in `:root` and in every theme moves to one rule that lists all of
// their selectors. Every element still gets the same declarations at the same specificity.
// `auto` is left alone, because its rule applies only inside `(prefers-color-scheme: dark)`.
//
//   node scripts/merge-theme-css.mjs     # after `vite build`; part of `npm run build`
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const FILE = 'dist/index.css'
const SCOPE = /^(?::root|\[data-theme=[^\]]+\])$/

/** Splits minified CSS into its top-level rules, each at-rule with its contents. */
function topLevelRules(css) {
  const rules = []
  let depth = 0
  let start = 0
  // Strings are matched first, so a brace or semicolon inside one is skipped.
  for (const { 0: token, index } of css.matchAll(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[{};]/g)) {
    if (token === '{') depth++
    if (token === '}') depth--
    if (depth === 0 && (token === '}' || token === ';')) {
      rules.push(css.slice(start, index + 1))
      start = index + 1
    }
  }
  return rules
}

/** Moves the declarations that `:root` and every `[data-theme]` rule share into one rule before them. */
export function mergeThemeCss(css) {
  const rules = topLevelRules(css).map((text) => {
    const [, selector, body] = text.match(/^([^{}]*)\{([^{}]*)\}$/) ?? []
    if (!SCOPE.test(selector ?? '')) return { text }
    const declarations = body.split(';').filter(Boolean)
    const unexpected = declarations.find((declaration) => !/^--[\w-]+:/.test(declaration))
    if (unexpected) throw new Error(`Expected only custom properties in ${selector}, found "${unexpected}".`)
    return { selector, declarations }
  })

  const scopes = new Map()
  for (const { selector, declarations } of rules) {
    if (selector) scopes.set(selector, new Set([...(scopes.get(selector) ?? []), ...declarations]))
  }
  const [root = new Set(), ...themes] = [...scopes.values()]
  const shared = new Set([...root].filter((declaration) => themes.every((theme) => theme.has(declaration))))
  if (!scopes.has(':root') || !themes.length || !shared.size) {
    throw new Error('Found no tokens shared by :root and the themes. Did the shape of the built CSS change?')
  }

  const merged = `${[...scopes.keys()].join(',')}{${[...shared].join(';')}}`
  const first = rules.findIndex((rule) => rule.selector)
  return rules
    .map(({ text, selector, declarations }, i) => {
      const own = text ?? `${selector}{${declarations.filter((d) => !shared.has(d)).join(';')}}`
      return i === first ? merged + own : own
    })
    .join('')
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const before = readFileSync(FILE, 'utf8')
  const after = mergeThemeCss(before)
  writeFileSync(FILE, after)
  const kB = (css) => `${Math.round(Buffer.byteLength(css) / 1000)} kB`
  console.log(`merge-theme-css: ${FILE} ${kB(before)} → ${kB(after)}`)
}
