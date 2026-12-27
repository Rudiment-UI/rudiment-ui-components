// The stylesheets for single components (`rudiment-ui/styles/button`) must look the same as the full
// one, whichever of them an app loads and in any order. Every story is rendered once, then its
// computed styles under the full stylesheet are compared with those under the separate ones.
// `scripts/entries/cascade.mjs` explains how the separate files stay independent of their order.
import { composeStories } from '@storybook/react-vite'
import { createElement } from 'react'
import { beforeAll, describe, expect, it } from 'vitest'
import { full, stories, styles } from 'virtual:component-styles'
import * as library from './index'
import { click, mount, settle, themes } from './test-browser'

const modules = import.meta.glob('./**/*.stories.tsx', { eager: true }) as Record<string, Parameters<typeof composeStories>[0]>

const sheet = (css: string) => {
  const result = new CSSStyleSheet()
  result.replaceSync(css)
  return result
}

/** The CSS with every element hovered, focused, and pressed, at the same specificity. */
const allStates = (css: string) => css.replace(/(?<!\(hover):(hover|focus-visible|focus-within|focus|active)(?![\w-])/g, ':not([data-never])')

const parse = (transform: (css: string) => string) => ({
  full: sheet(transform(full)),
  styles: Object.fromEntries(Object.entries(styles).map(([name, css]) => [name, sheet(transform(css))])),
})
const variants = { 'as rendered': parse((css) => css), 'in every state': parse(allStates) }

/** The same order for the same seed, so a failure repeats. */
function shuffle<T>(items: T[], seed: number) {
  const result = [...items]
  let state = seed * 9301 + 49297
  for (let i = result.length - 1; i > 0; i--) {
    state = (state * 1103515245 + 12345) % 2147483648
    const j = state % (i + 1)
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

/** Every property but the tokens themselves: a separate stylesheet has only the ones it uses. */
const properties = () => [...getComputedStyle(document.body)].filter((name) => !name.startsWith('--'))

const pseudos = [null, '::before', '::after']
// Browsers skip the layout of a closed accordion panel. Firefox then reports its grid tracks only some of the time.
const laidOut = sheet("[hidden='until-found'] { content-visibility: visible !important }")
const noTransitions = sheet('*, ::before, ::after { transition: none !important }')

/** Every element's computed styles, with animations at their start. */
function snapshot(sheets: CSSStyleSheet[], theme: string, names: string[]) {
  const elements = [document.documentElement, document.body, ...document.body.querySelectorAll('*')]
  // Reach the new styles without transitions first. Then none starts when they are allowed again.
  document.adoptedStyleSheets = [...sheets, noTransitions]
  if (theme === 'default') document.documentElement.removeAttribute('data-theme')
  else document.documentElement.setAttribute('data-theme', theme)
  for (const element of elements) for (const pseudo of pseudos) void getComputedStyle(element, pseudo).color
  document.adoptedStyleSheets = sheets
  for (const animation of document.getAnimations()) {
    animation.pause()
    animation.currentTime = 0
  }
  return elements.flatMap((element) =>
    pseudos.flatMap((pseudo) => {
      const style = getComputedStyle(element, pseudo)
      if (pseudo && style.content === 'none') return []
      return [{ element, pseudo, values: names.map((name) => style.getPropertyValue(name)) }]
    }),
  )
}

type Snapshot = ReturnType<typeof snapshot>

function differences(expected: Snapshot, actual: Snapshot, names: string[]) {
  if (expected.length !== actual.length) return [`${expected.length} styled boxes, then ${actual.length}`]
  return expected.flatMap(({ element, pseudo, values }, i) =>
    values.flatMap((value, p) =>
      value === actual[i].values[p]
        ? []
        : [`<${element.tagName.toLowerCase()} class="${element.getAttribute('class') ?? ''}">${pseudo ?? ''} ${names[p]}: ${value} → ${actual[i].values[p]}`],
    ),
  )
}

/** Compares the page under the full stylesheet with several ways to load the separate ones. */
function compare({ paths, tokens }: { paths: string[]; tokens: string }, theme: string, seed: number) {
  // A story's own CSS and tokens stand in for the app's, which load last.
  const app = [...appSheets, sheet(tokens), laidOut]
  const names = properties()
  const found: string[] = []
  const check = (state: keyof typeof variants, inTheme: string, loads: Record<string, (from: (typeof variants)[typeof state]) => CSSStyleSheet[]>) => {
    const from = variants[state]
    const expected = snapshot([from.full, ...app], inTheme, names)
    for (const [load, order] of Object.entries(loads)) {
      const lines = differences(expected, snapshot([...order(from), ...app], inTheme, names), names)
      if (lines.length) found.push(`${inTheme}, ${state}, ${load}:`, ...lines.slice(0, 5).map((line) => `  ${line}`))
    }
  }
  const needed = (by: number) => (from: { styles: Record<string, CSSStyleSheet> }) => shuffle(paths.map((name) => from.styles[name]), seed + by)
  check('as rendered', 'default', {
    'the files it needs, shuffled': needed(0),
    'the full file between them': (from) => [...needed(1)(from), from.full, ...needed(2)(from)],
  })
  check('as rendered', theme, { 'the files it needs, shuffled': needed(3) })
  check('in every state', theme, { 'every file, shuffled': (from) => shuffle(Object.values(from.styles), seed) })
  return found
}

let appSheets: CSSStyleSheet[] = []
beforeAll(() => {
  // Vite adds each imported stylesheet to the page. The library's come from the virtual module instead.
  const imported = [...document.querySelectorAll<HTMLStyleElement>('style[data-vite-dev-id]')]
  const isLibrary = ({ dataset }: HTMLStyleElement) => !/\/src\/stories\//.test(dataset.viteDevId ?? '')
  appSheets = imported.filter((style) => !isLibrary(style)).map((style) => sheet(style.textContent ?? ''))
  for (const style of imported) style.disabled = true
  // Toasts slide in with a view transition. In a frame, like the one tests run in, that crashes Chromium
  // 159.0.8154.6, which Playwright 1.65 installs. 159.0.8154.112 is fixed. Styles don't depend on the slide.
  if ('startViewTransition' in document) Object.defineProperty(document, 'startViewTransition', { configurable: true, value: (update: () => void) => update() })
})

describe('separate stylesheets', () => {
  it.each(Object.keys(modules).map((name, i) => [name.replace(/^\.\//, 'src/'), i] as const))(
    '%s looks the same as with the full stylesheet',
    async (file, index) => {
      const composed = composeStories(modules[file.replace(/^src\//, './')])
      let seed = index
      for (const [name, Story] of Object.entries(composed)) {
        document.adoptedStyleSheets = [variants['as rendered'].full, ...appSheets]
        const { container, rerender } = mount(createElement(Story as React.ComponentType))
        await settle()
        seed++
        // The default theme, and one of the others in turn.
        const theme = themes[1 + (seed % (themes.length - 1))]
        expect(compare(stories[file], theme, seed), name).toEqual([])

        // Pressing the first button opens the dialogs, menus, and pickers.
        const button = container.querySelector<HTMLElement>('button:not(:disabled)')
        if (button) {
          document.adoptedStyleSheets = [variants['as rendered'].full, ...appSheets]
          await click(button)
          expect(compare(stories[file], theme, seed), `${name}, after a press`).toEqual([])
        }
        rerender(null)
        await settle()
      }
    },
    120_000,
  )
  // `as` puts the classes of two components on one element, so their rules compete directly.
  it('look the same when a layout or text renders as another component', async () => {
    const { RudiBadge, RudiBox, RudiButton, RudiCard, RudiCenter, RudiCluster, RudiCover, RudiGrid, RudiHeading, RudiLink } = library
    const { RudiProse, RudiSidebar, RudiStack, RudiSwitcher, RudiText, RudiTopBar } = library
    const outer = { RudiBox, RudiCenter, RudiCluster, RudiCover, RudiGrid, RudiProse, RudiSidebar, RudiStack, RudiSwitcher, RudiText }
    const inner = { RudiBadge, RudiButton, RudiCard, RudiHeading, RudiLink, RudiTopBar, ...outer }
    const extra: Record<string, object> = { RudiBox: { padding: 'section', bordered: true, invert: true }, RudiText: { variant: 'caption', tone: 'brand' } }
    const pairs = Object.entries(outer).flatMap(([name, Outer]) =>
      Object.entries(inner).map(([innerName, Inner]) =>
        createElement(Outer as React.ElementType, { key: name + innerName, as: Inner, ...extra[name] }, createElement('span', null, 'One'), createElement('span', null, 'Two')),
      ),
    )
    document.adoptedStyleSheets = [variants['as rendered'].full, ...appSheets]
    mount(createElement('div', null, pairs))
    await settle()
    const paths = Object.keys(inner).map((name) => name.replace('Rudi', '').replace(/(?<=[a-z])(?=[A-Z])/g, '-').toLowerCase())
    for (let seed = 1; seed <= 6; seed++) {
      expect(compare({ paths, tokens: '' }, themes[1 + (seed % (themes.length - 1))], seed)).toEqual([])
    }
  }, 120_000)
})
