// Writes the per-component import paths to dist/entries: for `rudiment-ui/button`, `button.js`,
// `button.d.ts`, and `button.css` (imported as `rudiment-ui/styles/button`). The paths come from
// `src/index.ts`, and `package.json` exports the folder with two patterns, so nothing lists them.
//
//   node scripts/build-entries.mjs     # after `vite build` and merge-theme-css; part of `npm run build`
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { gzipSync } from 'node:zlib'
import { transform } from 'esbuild'
import ts from 'typescript'
import { resolveConfig } from 'vite'
import { buildComponentStyles, componentSheets } from './entries/component-styles.mjs'
import { collectEntries } from './entries/source-graph.mjs'
import { readTokenRules } from './entries/tokens.mjs'

const DIST = 'dist'
const OUT = `${DIST}/entries`

const { build } = await resolveConfig({ logLevel: 'silent' }, 'build')
const minify = async (css) => (await transform(css, { loader: 'css', minify: true, target: build.cssTarget })).code.trim()

/** Where the built entry gets each export: `RudiButton` → `./components/Button/Button.js`. */
function builtSources() {
  const file = `${DIST}/index.js`
  const { statements } = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest)
  const locals = new Map()
  const sources = new Map()
  for (const statement of statements) {
    if (ts.isImportDeclaration(statement)) {
      for (const { name, propertyName } of statement.importClause?.namedBindings?.elements ?? []) {
        locals.set(name.text, { from: statement.moduleSpecifier.text, local: (propertyName ?? name).text })
      }
    } else if (ts.isExportDeclaration(statement)) {
      const from = statement.moduleSpecifier?.text
      for (const { name, propertyName } of statement.exportClause.elements) {
        const local = (propertyName ?? name).text
        sources.set(name.text, from ? { from, local } : locals.get(local))
      }
    }
  }
  return sources
}

const fromEntries = (specifier) => (specifier.startsWith('./') ? `../${specifier.slice(2)}` : specifier)
const statementsFor = (exports, { typeOnly }) => {
  const bySource = Map.groupBy(exports, ({ from }) => from)
  return [...bySource].map(([from, items]) => {
    const names = items.map(({ name, local }) => (name === local ? name : `${local} as ${name}`)).join(', ')
    const doc = items.map((item) => item.doc).find(Boolean)
    return `${doc ? `${doc}\n` : ''}export ${typeOnly ? 'type ' : ''}{ ${names} } from '${from}';`
  })
}

const css = readFileSync(`${DIST}/index.css`, 'utf8')
const entries = collectEntries()

// The split works from the source stylesheets. Put together again, they must be the full stylesheet,
// byte for byte, or the two could look different.
const { rest } = readTokenRules(css)
const rebuilt = await minify(componentSheets().map((file) => readFileSync(file, 'utf8')).join('\n'))
if (rebuilt !== rest.trim()) {
  const at = [...rebuilt].findIndex((char, i) => char !== rest[i])
  throw new Error(
    `The component stylesheets don't add up to ${DIST}/index.css. They differ from:\n  ${rebuilt.slice(at - 40, at + 80)}\n  ${rest.slice(at - 40, at + 80)}\n` +
      'Did the order of the imports or the way Vite builds CSS change?',
  )
}

rmSync(OUT, { recursive: true, force: true })
mkdirSync(OUT, { recursive: true })

const sources = builtSources()
for (const { path: name, exports } of entries) {
  const values = exports.filter((item) => !item.isType)
  const js = values.map((item) => {
    const source = sources.get(item.name)
    if (!source) throw new Error(`${DIST}/index.js doesn't export ${item.name}.`)
    if (source.from.startsWith('.') && !existsSync(path.join(DIST, source.from))) throw new Error(`${DIST}/${source.from} doesn't exist.`)
    return { name: item.name, local: source.local, from: fromEntries(source.from) }
  })
  const typed = (item) => ({ ...item, from: item.from.startsWith('.') ? `${fromEntries(item.from)}.js` : item.from })
  writeFileSync(`${OUT}/${name}.js`, `'use client';\n${statementsFor(js, { typeOnly: false }).join('\n')}\n`)
  writeFileSync(
    `${OUT}/${name}.d.ts`,
    [
      ...statementsFor(values.map(typed), { typeOnly: false }),
      ...statementsFor(exports.filter((item) => item.isType).map(typed), { typeOnly: true }),
      '',
    ].join('\n'),
  )
}

const styles = buildComponentStyles(css, entries)
let largest = { size: 0 }
for (const [name, text] of Object.entries(styles)) {
  const built = await minify(text)
  writeFileSync(`${OUT}/${name}.css`, built ? `${built}\n` : `/* rudiment-ui/${name} has no styles. */\n`)
  const size = gzipSync(built, { level: 9 }).length
  if (name !== 'tokens' && size > largest.size) largest = { name, size }
}
console.log(`build-entries: ${entries.length} paths → ${OUT}/ (largest stylesheet: ${largest.name}, ${(largest.size / 1000).toFixed(1)} kB gzipped)`)
