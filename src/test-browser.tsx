// Helpers for `*.browser.test.tsx`. They run in Chromium with `vitest run` (the `browser` project in
// vite.config.ts), and in Chromium, Firefox and WebKit with vitest.engines.config.ts.
// React runs without `act`, and input goes through the browser's own event pipeline.
import { createRoot, type Root } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { afterEach, inject } from 'vitest'
import { cdp, commands, server, userEvent } from 'vitest/browser'
import type {} from '@vitest/browser-playwright'
import './styles.css'

declare module 'vitest' {
  export interface ProvidedContext {
    input?: 'playwright'
  }
}

declare module 'vitest/browser' {
  interface BrowserCommands {
    playwrightMedia: (features: Record<string, string>) => Promise<void>
    playwrightMouse: (type: 'move' | 'down' | 'up', x: number, y: number) => Promise<void>
  }
}

/** Set by vitest.engines.config.ts. Otherwise, input goes over Chromium's DevTools protocol. */
const usesPlaywright = inject('input') === 'playwright'

const isChromium = server.browser === 'chromium'

/** What this engine can do in a test. Use it to skip: `it.skipIf(!can.swipe)`. */
export const can = {
  /** Playwright can't turn on forced colors in WebKit. */
  forceColors: server.browser !== 'webkit',
  /** Real touch input needs Chromium's DevTools protocol. */
  swipe: isChromium,
  /** So does reading names as the browser gives them to assistive technology. */
  readAccessibilityTree: isChromium,
}

let ended = new AbortController()
const mounted: { root: Root; container: HTMLElement }[] = []

/** Renders into the page. `rerender` replaces the element in one update. */
export function mount(element: React.ReactNode) {
  const container = document.body.appendChild(document.createElement('div'))
  const root = createRoot(container)
  mounted.push({ root, container })
  const rerender = (next: React.ReactNode) => flushSync(() => root.render(next))
  rerender(element)
  /** Before the test ends, for a test that renders twice. Afterwards everything is unmounted for you. */
  const unmount = () => {
    root.unmount()
    container.remove()
    mounted.splice(mounted.findIndex((entry) => entry.root === root), 1)
  }
  return { container, rerender, unmount }
}

afterEach(async () => {
  ended.abort()
  ended = new AbortController()
  for (const { root, container } of mounted.splice(0)) {
    root.unmount()
    container.remove()
  }
  document.head.querySelectorAll('style[data-test]').forEach((style) => style.remove())
  document.documentElement.removeAttribute('data-theme')
  // Only when a test left one: WebKit allows 100 calls in 10 seconds, and then throws.
  if (location.hash) history.replaceState(null, '', location.pathname + location.search)
  window.scrollTo({ top: 0, behavior: 'instant' })
  await emulateMedia({})
  // Off the test's frame, so nothing in the next test starts out hovered.
  await mouse.move(window.innerWidth + 100, 0)
})

/** Adds a stylesheet for the current test. */
export function addStyle(css: string) {
  const style = document.createElement('style')
  style.dataset.test = ''
  style.textContent = css
  document.head.append(style)
}

export const nextFrame = () => new Promise<number>((resolve) => requestAnimationFrame(resolve))

/** Waits long enough for effects, promises and a paint to finish. */
export async function settle() {
  for (let i = 0; i < 4; i++) await nextFrame()
}

/** Calls `read` on each of the next `frames` frames. */
export async function sample<T>(read: () => T, frames = 30) {
  const values: T[] = []
  for (let i = 0; i < frames; i++) {
    await nextFrame()
    values.push(read())
  }
  return values
}

/** Lists the property of every CSS transition that starts from now on, however short it is. */
export function recordTransitions() {
  const properties: string[] = []
  document.addEventListener('transitionrun', (event) => properties.push(event.propertyName), { signal: ended.signal })
  return properties
}

/** The WCAG contrast ratio of two CSS colors, as the browser paints them. */
export function contrast(a: string, b: string) {
  const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!
  const luminance = (color: string) => {
    context.fillStyle = color
    context.fillRect(0, 0, 1, 1)
    const [red, green, blue] = [...context.getImageData(0, 0, 1, 1).data].map((channel) => {
      const value = channel / 255
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue
  }
  const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y)
  return (light + 0.05) / (dark + 0.05)
}

/** The color a system color keyword resolves to. */
export function systemColor(name: string) {
  const probe = document.body.appendChild(document.createElement('div'))
  probe.style.cssText = `forced-color-adjust: none; background-color: ${name}`
  const color = getComputedStyle(probe).backgroundColor
  probe.remove()
  return color
}

export const themes = [
  'default', 'dark', 'roomy', 'roomy-dark', 'soft', 'soft-dark', 'compressed', 'compressed-dark',
]

/** Presses a key, in user-event's syntax: `press('{Tab}')`. */
export async function press(keys: string) {
  await userEvent.keyboard(keys)
  await settle()
}

/** Emulates media features, such as `{ 'prefers-reduced-motion': 'reduce' }`. Pass `{}` to reset. */
export async function emulateMedia(features: Record<string, string>) {
  if (usesPlaywright) return commands.playwrightMedia(features)
  await cdp().send('Emulation.setEmulatedMedia', {
    features: Object.entries(features).map(([name, value]) => ({ name, value })),
  })
}

/** Where the test's frame sits in the page. The browser takes mouse positions in page pixels. */
function toPage(x: number, y: number) {
  const frame = window.frameElement
  if (!frame) return { x, y }
  const box = frame.getBoundingClientRect()
  return { x: box.left + (x * box.width) / window.innerWidth, y: box.top + (y * box.height) / window.innerHeight }
}

async function mouseEvent(type: 'mouseMoved' | 'mousePressed' | 'mouseReleased', x: number, y: number, isDown: boolean) {
  if (usesPlaywright) {
    const point = toPage(x, y)
    const action = { mouseMoved: 'move', mousePressed: 'down', mouseReleased: 'up' } as const
    return commands.playwrightMouse(action[type], point.x, point.y)
  }
  await cdp().send('Input.dispatchMouseEvent', {
    type,
    ...toPage(x, y),
    button: type === 'mouseMoved' && !isDown ? 'none' : 'left',
    buttons: isDown ? 1 : 0,
    clickCount: type === 'mouseMoved' ? 0 : 1,
  })
}

/** A real mouse. Positions are viewport pixels, as in `getBoundingClientRect()`. */
export const mouse = {
  move: (x: number, y: number) => mouseEvent('mouseMoved', x, y, false),
  down: (x: number, y: number) => mouseEvent('mousePressed', x, y, true),
  up: (x: number, y: number) => mouseEvent('mouseReleased', x, y, false),
  /** Moves to a point, then presses and releases there. */
  async click(x: number, y: number) {
    await mouseEvent('mouseMoved', x, y, false)
    await mouseEvent('mousePressed', x, y, true)
    await mouseEvent('mouseReleased', x, y, false)
    await settle()
  },
  /** Drags in small steps, calling `onStep` after each. */
  async drag(from: { x: number; y: number }, to: { x: number; y: number }, onStep?: (x: number) => void) {
    await mouseEvent('mouseMoved', from.x, from.y, false)
    await mouseEvent('mousePressed', from.x, from.y, true)
    const steps = Math.max(1, Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / 10))
    for (let i = 1; i <= steps; i++) {
      const x = from.x + ((to.x - from.x) * i) / steps
      await mouseEvent('mouseMoved', x, from.y + ((to.y - from.y) * i) / steps, true)
      await nextFrame()
      onStep?.(x)
    }
    await mouseEvent('mouseReleased', to.x, to.y, false)
    await settle()
  },
}

/**
 * Swipes with one finger. The browser scrolls the page unless `touch-action` prevents it.
 * The finger rests before it lifts, and the page comes to rest before this returns. Otherwise the
 * page keeps coasting, and the scroll counts toward whatever the test does next.
 */
export async function touchSwipe(from: { x: number; y: number }, to: { x: number; y: number }) {
  const start = toPage(from.x, from.y)
  const end = toPage(to.x, to.y)
  const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', touchPoints: { x: number; y: number }[]) =>
    cdp().send('Input.dispatchTouchEvent', { type, touchPoints })
  await send('touchStart', [start])
  for (let i = 1; i <= 15; i++) {
    await send('touchMove', [{ x: start.x + ((end.x - start.x) * i) / 15, y: start.y + ((end.y - start.y) * i) / 15 }])
    await nextFrame()
  }
  await new Promise((resolve) => setTimeout(resolve, 100))
  await send('touchMove', [end])
  await send('touchEnd', [])
  await settle()
  for (let still = 0, last = window.scrollY; still < 5; last = window.scrollY) {
    await nextFrame()
    still = window.scrollY === last ? still + 1 : 0
  }
}

interface FrameTree {
  frame: { id: string; url: string }
  childFrames?: FrameTree[]
}

/** The names of every element with a role, as Chromium gives them to assistive technology. */
export async function accessibleNames(role: string) {
  const send = (method: string, params?: object) => cdp().send(method as never, params as never) as Promise<unknown>
  const { frameTree } = (await send('Page.getFrameTree')) as { frameTree: FrameTree }
  const frames = (tree: FrameTree): FrameTree['frame'][] => [tree.frame, ...(tree.childFrames ?? []).flatMap(frames)]
  const { id: frameId } = frames(frameTree).find((frame) => frame.url === location.href)!
  const { nodes } = (await send('Accessibility.getFullAXTree', { frameId })) as {
    nodes: { ignored: boolean; role?: { value: string }; name?: { value: string } }[]
  }
  return nodes.filter((node) => !node.ignored && node.role?.value === role).map((node) => node.name?.value)
}

/** The center of an element, for `mouse`. */
export function centerOf(element: Element) {
  const box = element.getBoundingClientRect()
  return { x: box.left + box.width / 2, y: box.top + box.height / 2 }
}

export async function click(element: Element) {
  const { x, y } = centerOf(element)
  await mouse.click(x, y)
}
