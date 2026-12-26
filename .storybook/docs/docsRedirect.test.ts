// The redirect in manager-head.html sends old Storybook docs URLs to the docs
// site, both on page load and on in-app navigation. It is a plain inline script,
// so these tests run it against a fake `location` and `history`.
import { readFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { sanitize } from 'storybook/internal/csf'

const root = resolve(__dirname, '../..')
const head = readFileSync(join(root, '.storybook/manager-head.html'), 'utf8')
const script = /<script id="docs-redirect">([\s\S]*?)<\/script>/.exec(head)![1]

function load(url: string) {
  const replace = vi.fn()
  const location = { search: '', hash: '', replace }
  const go = (next: string) => {
    const { search, hash } = new URL(next, 'https://storybook.test/')
    Object.assign(location, { search, hash })
  }
  go(url)
  const history = {
    pushState: (_state: unknown, _title: string, next: string) => go(next),
    replaceState: (_state: unknown, _title: string, next: string) => go(next),
  }
  const listeners: Record<string, () => void> = {}
  const listen = (type: string, fn: () => void) => (listeners[type] = fn)
  new Function('location', 'history', 'addEventListener', script)(location, history, listen)
  return { replace, history, go, listeners }
}

const site = 'https://rudimentui.com'
const spacing = '/?path=/docs/getting-started-theme-responsive-spacing--docs'

// Every page in src/docs, so a `?path=` link to any of them has somewhere to go.
const pageIds = readdirSync(join(root, 'src/docs'), { recursive: true, encoding: 'utf8' })
  .filter((f) => f.endsWith('.mdx'))
  .map((f) => /<Meta\s+title="([^"]+)"/.exec(readFileSync(join(root, 'src/docs', f), 'utf8'))?.[1])
  .filter((t): t is string => Boolean(t))
  .map((t) => `${sanitize(t)}--docs`)

describe('old Storybook docs URLs', () => {
  it('found the pages', () => {
    expect(pageIds.length).toBeGreaterThan(20)
  })

  it.each([...pageIds, 'components-guidelines--docs', 'showcase-vitrea--docs'])(
    '%s redirects to the docs site',
    (id) => {
      const { replace } = load(`/?path=/docs/${id}`)
      expect(replace).toHaveBeenCalledExactlyOnceWith(expect.stringMatching(`^${site}/`))
    },
  )

  it.each([
    ['dialog-drawer-or-popover', 'dialog-drawer-popover'],
    ['select-combobox-or-radios', 'select-combobox-radios'],
    ['tooltip-or-toggletip', 'tooltip-toggletip'],
  ])('sends "Choosing components: %s" to its own page', (id, slug) => {
    const { replace } = load(`/?path=/docs/components-choosing-components-${id}--docs`)
    expect(replace).toHaveBeenCalledWith(`${site}/docs/choosing/${slug}`)
  })

  it('keeps the heading anchor', () => {
    expect(load(`${spacing}#device-previews`).replace).toHaveBeenCalledWith(
      `${site}/docs/responsive-spacing#device-previews`,
    )
  })

  it.each(['pushState', 'replaceState'] as const)('redirects on %s', (method) => {
    const { replace, history } = load('/?path=/docs/welcome--docs')
    expect(replace).not.toHaveBeenCalled()
    history[method](null, '', spacing)
    expect(replace).toHaveBeenCalledWith(`${site}/docs/responsive-spacing`)
  })

  it('redirects on back and forward', () => {
    const { replace, go, listeners } = load('/')
    go(spacing)
    listeners.popstate()
    expect(replace).toHaveBeenCalledWith(`${site}/docs/responsive-spacing`)
  })

  it.each([
    '/',
    '/?path=/docs/welcome--docs',
    '/?path=/docs/components-elements-button--docs',
    '/?path=/story/getting-started-doc-blocks--theme-comparison',
    '/?path=/docs/constructor',
  ])('leaves %s alone', (url) => {
    expect(load(url).replace).not.toHaveBeenCalled()
  })
})
