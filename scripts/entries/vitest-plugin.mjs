// Serves the stylesheets to `src/component-styles.browser.test.tsx`, built from the current source,
// so the test never compares against an old dist/.
import { globSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { buildComponentStyles, componentSheets } from './component-styles.mjs'
import { SRC, collectEntries, tokensInModule, usedBy } from './source-graph.mjs'
import { neededTokens, readTokenRules, writeTokenRules } from './tokens.mjs'

const ID = 'virtual:component-styles'

/** The token files that `src/styles.css` imports, as one stylesheet. */
export function readTokenCss() {
  const imports = readFileSync(`${SRC}/styles.css`, 'utf8').matchAll(/^@import '([^']+)'(?: (\(.+\)))?;$/gm)
  return [...imports]
    .map(([, file, media]) => {
      const css = readFileSync(path.join(SRC, file), 'utf8')
      return media ? `@media ${media} {\n${css}\n}` : css
    })
    .join('\n')
}

export function componentStylesPlugin() {
  return {
    name: 'component-styles',
    resolveId: (id) => (id === ID ? `\0${ID}` : null),
    load(id) {
      if (id !== `\0${ID}`) return null
      const tokenCss = readTokenCss()
      const entries = collectEntries()
      const { rules, rest } = readTokenRules(tokenCss)
      if (rest) throw new Error(`Expected only token rules in the token files, found "${rest.slice(0, 60)}".`)
      const read = (file) => readFileSync(file, 'utf8')
      const stories = globSync(`${SRC}/**/*.stories.tsx`).map((story) => {
        const file = story.replaceAll('\\', '/')
        const { paths, files } = usedBy(file, entries)
        // What the story itself uses, as an app's own CSS and inline styles would.
        const css = files.filter((f) => f.endsWith('.css')).map(read).join('\n')
        return [file, { paths, tokens: writeTokenRules(rules, neededTokens(rules, css, files.flatMap(tokensInModule))) }]
      })
      const full = [tokenCss, ...componentSheets().map(read)].join('\n')
      return Object.entries({ full, styles: buildComponentStyles(tokenCss, entries), stories: Object.fromEntries(stories) })
        .map(([name, value]) => `export const ${name} = ${JSON.stringify(value)}`)
        .join('\n')
    },
  }
}
