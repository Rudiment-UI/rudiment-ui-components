// Renders .storybook/brand/readme-banner.html to two images beside it:
// readme-banner.png (2x) and github-social.png (1280×640, GitHub's size for a
// repository's social preview, uploaded by hand in the repo settings). Vite serves the page because its panels are the library's own components.
// Run after editing the banner or restyling a component it shows:
// `npm run build:readme-banner`. Needs Playwright Chromium and network access
// for the webfonts.
import react from '@vitejs/plugin-react'
import { chromium } from 'playwright'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const root = fileURLToPath(new URL('..', import.meta.url))
const out = (name) => fileURLToPath(new URL(`../.storybook/brand/${name}`, import.meta.url))

const server = await createServer({
  root,
  configFile: false,
  // Its own cache, so a run never disturbs Storybook's or Vitest's.
  cacheDir: 'node_modules/.vite-readme-banner',
  plugins: [react()],
  resolve: { alias: { '@': fileURLToPath(new URL('../src', import.meta.url)) } },
  optimizeDeps: { entries: ['.storybook/brand/readme-banner.html'] },
  server: { host: '127.0.0.1', port: 0, hmr: false },
  logLevel: 'warn',
})
let browser
try {
  await server.listen()
  browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: 1280, height: 560 }, deviceScaleFactor: 2 })
  page.on('pageerror', (error) => console.error(error))
  const { port } = server.httpServer.address()
  await page.goto(`http://127.0.0.1:${port}/.storybook/brand/readme-banner.html`)
  await page.locator('.theme').nth(1).waitFor()
  await page.waitForLoadState('networkidle')
  await page.evaluate(() => document.fonts.ready)
  const loaded = await page.evaluate(() =>
    [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/"/g, '')),
  )
  const missing = ['Geist', 'Geist Mono', 'IBM Plex Sans', 'Nunito'].filter((f) => !loaded.includes(f))
  if (missing.length) throw new Error(`Fonts did not load: ${missing.join(', ')}. Banner not written.`)
  // Transparent outside the rounded corners, so it sits on GitHub light and dark.
  await page.locator('.banner').screenshot({ path: out('readme-banner.png'), omitBackground: true, animations: 'disabled' })
  await page.setViewportSize({ width: 1280, height: 640 })
  await page.locator('.banner').evaluate((el) => el.classList.add('banner--social'))
  await page.locator('.banner').screenshot({ path: out('github-social.png'), scale: 'css', animations: 'disabled' })
  console.log('Wrote readme-banner.png and github-social.png to .storybook/brand/')
} finally {
  await browser?.close()
  await server.close()
}
