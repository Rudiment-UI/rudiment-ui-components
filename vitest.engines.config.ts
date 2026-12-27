// Runs the browser tests in Chromium, Firefox and WebKit: `npx vitest run --config vitest.engines.config.ts`.
// For one engine, add `--project "engines (firefox)"`. Install the browsers first with `npx playwright install`.
//
// `vitest run` covers Chromium alone, through the `browser` project in vite.config.ts. There the test
// helpers drive Chromium over its DevTools protocol. Firefox and WebKit don't have that, so here all
// three engines go through the commands below, which call Playwright.
import { defineConfig } from 'vitest/config'
import { playwright } from '@vitest/browser-playwright'
import type { BrowserCommand } from 'vitest/node'
import base from './vite.config'
// @ts-expect-error: untyped build script
import { componentStylesPlugin } from './scripts/entries/vitest-plugin.mjs'

/** What `page.emulateMedia` takes, by the CSS name of the media feature. */
const FEATURES = {
  'forced-colors': 'forcedColors',
  'prefers-color-scheme': 'colorScheme',
  'prefers-reduced-motion': 'reducedMotion',
  'prefers-contrast': 'contrast',
} as const

const playwrightMedia: BrowserCommand<[features: Record<string, string>]> = async ({ page }, features) => {
  const unknown = Object.keys(features).filter((name) => !(name in FEATURES))
  if (unknown.length) throw new Error(`Playwright can't emulate ${unknown.join(', ')}`)
  // `null` switches a feature back off.
  await page.emulateMedia(Object.fromEntries(Object.entries(FEATURES).map(([name, option]) => [option, features[name] ?? null])))
}

const playwrightMouse: BrowserCommand<[type: 'move' | 'down' | 'up', x: number, y: number]> = async ({ page }, type, x, y) => {
  await page.mouse.move(x, y)
  if (type !== 'move') await page.mouse[type]()
}

export default defineConfig({
  ...base,
  plugins: [...(base.plugins ?? []), componentStylesPlugin()],
  test: {
    name: 'engines',
    include: ['src/**/*.browser.test.tsx'],
    testTimeout: 30_000,
    provide: { input: 'playwright' },
    browser: {
      enabled: true,
      headless: true,
      screenshotFailures: false,
      viewport: { width: 1000, height: 720 },
      provider: playwright({}),
      instances: [{ browser: 'chromium' }, { browser: 'firefox' }, { browser: 'webkit' }],
      commands: { playwrightMedia, playwrightMouse },
    },
  },
})
