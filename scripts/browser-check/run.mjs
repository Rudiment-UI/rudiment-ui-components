// Serves one story to headless Chromium and runs the checks. The server and the browser belong to
// this process and close with it, so a run leaves nothing behind.
import { globSync, readFileSync } from 'node:fs'
import { createServer as createHttpServer } from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { chromium } from 'playwright'
import { createServer as createViteServer } from 'vite'
import { accessibilityTree, hiddenButTabbable, installHelpers, label, reflow, settle, textContrast, walkFocus } from './page.mjs'

export const ROOT = fileURLToPath(new URL('../..', import.meta.url))
/** `selftest.mjs` fails if this drifts from `themes` in `src/test-browser.tsx`. */
export const THEMES = ['default', 'dark', 'roomy', 'roomy-dark', 'soft', 'soft-dark', 'compressed', 'compressed-dark']
export const CHECKS = ['contrast', 'focus', 'reflow', 'tree']

/** A run that couldn't happen, as opposed to a check that failed. */
export class CheckError extends Error {}

/** Themes checked at once. More is faster, until the machine is too busy to paint on time. */
const PARALLEL = 3

// Finding the story -------------------------------------------------------------------------------

const normalize = (value) => value.toLowerCase().replace(/[^a-z0-9]/g, '')
const storyNames = (source) => [...source.matchAll(/^export const (\w+)/gm)].map((match) => match[1])
const read = (file) => readFileSync(path.join(ROOT, file), 'utf8')

/** Takes `Drawer`, `Drawer/Placement`, a Storybook story id, or a path to a stories file. */
export function findStory(target) {
  const all = globSync('src/**/*.stories.tsx', { cwd: ROOT }).sort()
  let files
  let wanted
  const asPath = /^(.*\.stories\.[jt]sx)(?:\/(\w+))?$/.exec(target)
  if (asPath) {
    files = [path.relative(ROOT, path.resolve(ROOT, asPath[1]))]
    wanted = asPath[2]
  } else if (target.includes('--')) {
    const [title, story] = target.split('--')
    files = all.filter((file) => normalize(/title:\s*['"]([^'"]+)['"]/.exec(read(file))?.[1] ?? '') === normalize(title))
    wanted = story
  } else {
    const [component, story] = target.split('/')
    const base = (file) => normalize(path.basename(file).replace(/\.stories\.tsx$/, ''))
    files = all.filter((file) => base(file) === normalize(component))
    if (!files.length) files = all.filter((file) => normalize(path.basename(path.dirname(file))) === normalize(component))
    wanted = story
  }
  if (files.length !== 1) {
    throw new CheckError(files.length ? `"${target}" matches several files: ${files.join(', ')}. Pass one of the paths.` : `No stories file for "${target}".`)
  }
  const [file] = files
  let source
  try {
    source = read(file)
  } catch {
    throw new CheckError(`There is no file ${file}.`)
  }
  const names = storyNames(source)
  const story = wanted ? names.find((name) => normalize(name) === normalize(wanted)) : names[0]
  if (!story) throw new CheckError(`${file} has no story "${wanted}". It has: ${names.join(', ')}`)
  // The layout and typography stories draw their placeholders with utility classes.
  const usesTailwind = /className="[^"]*(?<![\w-])(flex|grid|gap-\d|p[xy]?-\d|bg-|border-)/.test(source)
  return { file, story, names, usesTailwind }
}

// Server and browser ------------------------------------------------------------------------------

export async function startServer() {
  const vite = await createViteServer({
    configFile: false,
    root: ROOT,
    // Its own cache, so a run doesn't disturb a Storybook that's open.
    cacheDir: path.join(ROOT, 'node_modules/.vite-browser-check'),
    appType: 'custom',
    logLevel: 'silent',
    plugins: [react(), tailwindcss()],
    resolve: { alias: { '@': path.join(ROOT, 'src') } },
    // Every dependency is found before the first page, so Vite doesn't reload halfway through.
    optimizeDeps: { entries: ['scripts/browser-check/entry.js', 'scripts/browser-check/fixtures/*.jsx', 'src/**/*.stories.tsx'] },
    // No watcher: a file saved during a run would otherwise change the page under test.
    server: { middlewareMode: true, hmr: false, watch: null },
  })
  const html =
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>browser-check</title></head><body><div id="root"></div><script type="module" src="/scripts/browser-check/entry.js"></script></body></html>'
  const server = createHttpServer(async (request, response) => {
    if (request.url.startsWith('/__check__')) {
      response.setHeader('content-type', 'text/html')
      response.end(await vite.transformIndexHtml(request.url, html))
    } else if (request.url === '/favicon.ico') {
      response.writeHead(204).end()
    } else {
      vite.middlewares(request, response, () => response.writeHead(404).end())
    }
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  return {
    url: `http://127.0.0.1:${server.address().port}`,
    async close() {
      server.closeAllConnections()
      await new Promise((resolve) => server.close(resolve))
      await vite.close()
    },
  }
}

const isSelector = (step) => /^(css=|role=|text=|xpath=|\[|\.|#)/.test(step)

/** The buttons' names as Chromium computes them, which is what `--open` takes. */
async function buttonNames(client) {
  const { nodes } = await client.send('Accessibility.getFullAXTree')
  return nodes.filter((node) => !node.ignored && node.role?.value === 'button').map((node) => `"${node.name?.value ?? ''}"`)
}

/** A button by its accessible name, or failing that by its visible text or `aria-label`. */
async function findTrigger(page, client, step) {
  if (isSelector(step)) {
    const trigger = page.locator(step).first()
    try {
      await trigger.waitFor({ timeout: 5000 })
      return trigger
    } catch {
      throw new CheckError(`--open: nothing matches "${step}". Buttons on the page: ${(await buttonNames(client)).join(', ') || 'none'}`)
    }
  }
  const exact = new RegExp(`^\\s*${step.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`)
  const ways = [
    page.getByRole('button', { name: step, exact: true }),
    page.getByRole('button').filter({ hasText: exact }),
    page.locator(`button[aria-label=${JSON.stringify(step)}], [role="button"][aria-label=${JSON.stringify(step)}]`),
  ]
  try {
    await ways[0].or(ways[1]).or(ways[2]).first().waitFor({ timeout: 5000 })
  } catch {
    throw new CheckError(`--open: nothing matches "${step}". Buttons on the page: ${(await buttonNames(client)).join(', ') || 'none'}`)
  }
  for (const way of ways) if (await way.count()) return way.first()
}

/** Presses Enter on a trigger, so the overlay opens in keyboard modality and shows focus rings. */
async function openWithKeyboard(page, client, step) {
  const trigger = await findTrigger(page, client, step)
  // Taken before focus moves, since focus alone can open a tooltip.
  await page.evaluate(() => {
    // Only what shows: a dialog can sit hidden in the page until it's asked for.
    window.__bc.before = new Set(
      [...document.querySelectorAll(window.__bc.overlay), ...document.querySelectorAll('[aria-expanded="true"]')].filter((element) =>
        element.checkVisibility({ visibilityProperty: true }),
      ),
    )
  })
  await trigger.focus()
  await settle(page)
  const { result } = await client.send('Runtime.evaluate', { expression: 'document.activeElement' })
  const { nodes } = await client.send('Accessibility.getPartialAXTree', { objectId: result.objectId, fetchRelatives: false })
  const pressed = `--open "${step}": pressing Enter on ${nodes[0]?.role?.value ?? 'element'} "${nodes[0]?.name?.value ?? ''}"`
  const before = await page.evaluate(() => document.body.innerHTML)
  await page.keyboard.press('Enter')
  await settle(page)
  if (before === (await page.evaluate(() => document.body.innerHTML))) {
    throw new CheckError(`${pressed} changed nothing, so there is no overlay to check`)
  }
  const opened = await page.evaluate(() =>
    [...document.querySelectorAll(window.__bc.overlay), ...document.querySelectorAll('[aria-expanded="true"]')].some(
      (element) => !window.__bc.before.has(element) && element.checkVisibility({ visibilityProperty: true }),
    ),
  )
  if (!opened) throw new CheckError(`${pressed} opened no overlay: no new dialog, menu, list or tooltip, and nothing became expanded`)
}

/** Loads the story in a fresh context, opens what was asked for, and hands the page to `use`. */
async function withStory(browser, server, options, { theme, width, height }, use) {
  // Reduced motion, so charts and other script-driven animations are at rest when the pictures are taken.
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, reducedMotion: 'reduce' })
  try {
    const page = await context.newPage()
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (message) => {
      if (message.type() === 'error' && !message.text().startsWith('[vite]')) errors.push(message.text())
    })
    const params = new URLSearchParams({ file: options.file, story: options.story, theme, bg: options.bg })
    if (options.args) params.set('args', options.args)
    if (options.tailwind) params.set('tailwind', '')
    await page.goto(`${server.url}/__check__?${params}`)
    // The first run after an install bundles the dependencies, which takes a while.
    await page.waitForFunction(() => window.__check, null, { timeout: 120_000 })
    const { error } = await page.evaluate(() => window.__check)
    if (error) throw new CheckError(error)
    await installHelpers(page)
    await settle(page)
    const client = await context.newCDPSession(page)
    const threw = () => errors.length && ` The page reported: ${errors[0].slice(0, 300)}`
    try {
      if (!(await page.evaluate(() => document.querySelector('#root').childElementCount || document.body.childElementCount > 2))) {
        throw new CheckError('The story rendered nothing.')
      }
      for (const step of options.open) await openWithKeyboard(page, client, step)
      for (const key of options.press) {
        await page.keyboard.press(key)
        await settle(page)
      }
    } catch (failure) {
      if (failure instanceof CheckError) throw new CheckError(failure.message + (threw() || ''))
      throw failure
    }
    if (options.wait) await page.waitForTimeout(options.wait)
    return await use(page, client, errors)
  } finally {
    await context.close()
  }
}

/** Chromium's own role and name for the focused element. */
const focusedName = (client) => async () => {
  const { result } = await client.send('Runtime.evaluate', { expression: 'document.activeElement' })
  const { nodes } = await client.send('Accessibility.getPartialAXTree', { objectId: result.objectId, fetchRelatives: false })
  return { role: nodes[0]?.role?.value ?? '', name: (nodes[0]?.name?.value ?? '').slice(0, 60) }
}

// Running -----------------------------------------------------------------------------------------

/**
 * Runs the checks and returns findings. A finding that shows up in several themes is listed once,
 * with those themes.
 */
export async function check(input) {
  const options = {
    themes: THEMES,
    checks: CHECKS,
    open: [],
    press: [],
    bg: 'surface-base',
    width: 1280,
    stops: 60,
    ...input,
    ...findStory(input.target),
  }
  const found = new Map()
  const add = (level, area, message, theme) => {
    const key = `${level}|${area}|${message}`
    if (!found.has(key)) found.set(key, { level, area, message, themes: [] })
    if (theme && !found.get(key).themes.includes(theme)) found.get(key).themes.push(theme)
  }
  const result = { options, order: [], tree: [], scrollers: new Set() }

  const wanted = (name) => options.checks.includes(name)
  const inspect = async (browser, server, theme, first) => {
    const findings = []
    const add = (level, area, message) => findings.push({ level, area, message, theme })
    const addErrors = (errors) => errors.forEach((error) => add('fail', 'page', error.split('\n')[0].slice(0, 300)))
    let order
    if (wanted('contrast') || wanted('focus') || (wanted('tree') && first)) {
      await withStory(browser, server, options, { theme, width: options.width, height: 800 }, async (page, client, errors) => {
        if (wanted('tree') && first) {
          const { lines, unnamed, unlabelled } = await accessibilityTree(client)
          result.tree = lines
          const one = (role) => `${/^[aeio]/i.test(role) ? 'an' : 'a'} ${role}`
          unnamed.forEach((role) => add('fail', 'tree', `${one(role)} has no accessible name`))
          unlabelled.forEach((role) => add('warn', 'tree', `${one(role)} has no accessible name`))
          // The focus walk sees this as it goes. Without it, only the page as loaded can be judged,
          // since an open popover hides the rest of the page on purpose.
          if (!wanted('focus') && !options.open.length && !options.press.length) {
            for (const element of await hiddenButTabbable(page)) add('fail', 'tree', `${element} takes focus inside aria-hidden`)
          }
        }
        if (wanted('contrast')) {
          const { violations, unknown, unseen } = await textContrast(page)
          unseen.forEach((element) => add('unknown', 'contrast', `${element}: axe never looked at this text`))
          for (const { element, data } of violations) {
            add('fail', 'contrast', `${element}: ${data.contrastRatio}:1, needs ${data.expectedContrastRatio} (${data.fgColor} on ${data.bgColor})`)
          }
          for (const { element, data } of unknown) {
            // axe leaves 1:1 undecided. Text nobody can see is a failure.
            if (data.messageKey === 'equalRatio') add('fail', 'contrast', `${element}: 1:1, the text is the color of its background`)
            else add('unknown', 'contrast', `${element}: axe can't tell (${data.messageKey ?? 'unknown reason'})`)
          }
        }
        if (wanted('focus')) {
          const walk = await walkFocus(page, { name: focusedName(client), maxStops: options.stops })
          order = walk.order
          if (first) result.arrows = walk.arrows
          walk.problems.forEach((problem) => add('fail', 'focus', problem))
          walk.skipped.forEach((line) => add('unknown', 'focus', line))
          for (const stop of order) {
            if (stop.hidden) add('fail', 'focus', `${label(stop)} takes focus inside aria-hidden`)
            const noRole = ['', 'none', 'generic'].includes(stop.role)
            if (noRole || !stop.name.trim()) {
              add(stop.scroller ? 'warn' : 'fail', 'focus', `${label(stop)} (<${stop.tag}>) takes focus with no ${noRole ? 'role' : 'accessible name'}`)
            }
            if (stop.tabIndex > 0) add('warn', 'focus', `${label(stop)} has tabindex=${stop.tabIndex}, which overrides the page's order`)
            if (!stop.indicator) {
              add('unknown', 'focus', `${label(stop)}: indicator not measured, because there is no picture of it without focus`)
              continue
            }
            const { changed, needed, ratio } = stop.indicator
            if (changed < needed) add('fail', 'focus', `${label(stop)}: no visible focus indicator (${changed}px change)`)
            else if (ratio < 3) add('fail', 'focus', `${label(stop)}: focus indicator changes by less than 3:1`)
          }
        }
        addErrors(errors)
      })
    }
    if (wanted('reflow')) {
      await withStory(browser, server, options, { theme, width: 320, height: 640 }, async (page, client, errors) => {
        const { overflow, outside, clipped, truncated, scrollers, sideways, unreachable } = await reflow(page)
        if (overflow) add('fail', 'reflow', `the page scrolls sideways by ${overflow}px`)
        outside.forEach((line) => add('fail', 'reflow', `off the screen: ${line}`))
        clipped.forEach((line) => add('fail', 'reflow', `text cut off: ${line}`))
        unreachable.forEach((line) => add('fail', 'reflow', `no scrolling reaches it: ${line}`))
        truncated.forEach((line) => add('warn', 'reflow', `truncated with an ellipsis: ${line}`))
        sideways.forEach((line) => add('warn', 'reflow', `scrolls sideways in its own box: ${line}`))
        scrollers.forEach((line) => result.scrollers.add(line))
        addErrors(errors)
      })
    }
    return { theme, findings, order }
  }

  const server = await startServer()
  let browser
  const reports = []
  try {
    browser = await chromium.launch()
    // The first theme goes alone, so a story that can't load fails once. Then a few at a time.
    reports.push(await inspect(browser, server, options.themes[0], true))
    for (let i = 1; i < options.themes.length; i += PARALLEL) {
      const batch = options.themes.slice(i, i + PARALLEL).map((theme) => inspect(browser, server, theme, false))
      const settled = await Promise.allSettled(batch)
      const broken = settled.find((outcome) => outcome.status === 'rejected')
      if (broken) throw broken.reason
      reports.push(...settled.map((outcome) => outcome.value))
    }
  } finally {
    await browser?.close()
    await server.close()
  }

  result.order = reports[0].order ?? []
  for (const { theme, findings, order } of reports) {
    for (const { level, area, message } of findings) add(level, area, message, theme)
    if (!order) continue
    if (order.length !== result.order.length) {
      add('warn', 'focus', `${order.length} tab stops, not ${result.order.length} as in ${options.themes[0]}`, theme)
      continue
    }
    // The order list shows each stop's weakest theme.
    order.forEach((stop, i) => {
      const shown = result.order[i].indicator
      if (stop.indicator && shown && stop.indicator.ratio < shown.ratio) result.order[i].indicator = stop.indicator
    })
  }
  result.findings = [...found.values()]
  return result
}
