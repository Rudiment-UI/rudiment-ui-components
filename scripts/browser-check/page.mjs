// The checks that run against an open page. Functions passed to `page.evaluate` run in the browser,
// so they can't use anything from outside their own body.
import { createRequire } from 'node:module'

const AXE = createRequire(import.meta.url).resolve('axe-core/axe.min.js')

/** Waits for fonts, effects, a paint, and every animation that ends. */
export async function settle(page) {
  await page.evaluate(async () => {
    const frame = () => new Promise((resolve) => requestAnimationFrame(resolve))
    const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
    await document.fonts.ready
    await frame()
    await frame()
    const ending = document.getAnimations().filter((a) => Number.isFinite(a.effect?.getComputedTiming().endTime))
    await Promise.race([Promise.allSettled(ending.map((a) => a.finished)), wait(2000)])
    await wait(60)
    await frame()
    await frame()
  })
}

/** What counts as an overlay, for `--open` and for keyboard traps. */
const OVERLAY = '[role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"], [role="tooltip"], [aria-modal="true"], dialog[open], [popover]:popover-open'

/** Puts what several checks need on the page, as `window.__check`'s neighbor `window.__bc`. */
export function installHelpers(page) {
  return page.evaluate((overlay) => {
    const focusable = 'a[href], area[href], button, input, select, textarea, summary, iframe, [tabindex], [contenteditable]:not([contenteditable="false"])'
    // Text or a control for screen readers only.
    const clippedAway = (element) => {
      for (let node = element; node && node !== document.body; node = node.parentElement) {
        const style = getComputedStyle(node)
        if (style.clipPath === 'inset(50%)' || style.clip === 'rect(0px, 0px, 0px, 0px)') return true
      }
      const box = element.getBoundingClientRect()
      return box.width <= 1 || box.height <= 1
    }
    const describe = (element) => {
      const name = [...element.classList].find((c) => c.startsWith('rudi-')) ?? element.closest('[class*="rudi-"]')?.classList[0]
      const text = (element.getAttribute('aria-label') || element.textContent || element.value || '').trim().replace(/\s+/g, ' ').slice(0, 30)
      return `${element.tagName.toLowerCase()}${name ? `.${name}` : ''} "${text}"`
    }
    // What Tab should reach. React Aria's hidden select takes focus only to hand it on.
    const tabbable = () =>
      [...document.querySelectorAll(focusable)].filter(
        (element) =>
          element.tabIndex >= 0 &&
          !element.matches(':disabled') &&
          !element.closest('[inert], [data-a11y-ignore~="aria-hidden-focus"]') &&
          element.checkVisibility({ visibilityProperty: true }),
      )
    window.__bc = { focusable, overlay, clippedAway, describe, tabbable }
  }, OVERLAY)
}

/**
 * Text contrast, by axe. Content behind an open modal is inert, so it's left out. axe skips what is
 * scrolled out of view, so each such piece is scrolled to and axe runs again. Text it still never
 * looked at is returned as `unseen`.
 */
export async function textContrast(page) {
  await page.addScriptTag({ path: AXE })
  return page.evaluate(async () => {
    const violations = new Map()
    const incomplete = new Map()
    const passed = new Set()
    const run = async () => {
      const results = await window.axe.run({ exclude: [['[inert]']] }, { runOnly: { type: 'rule', values: ['color-contrast'] } })
      for (const [list, into] of [[results.violations, violations], [results.incomplete, incomplete], [results.passes, null]]) {
        for (const node of list.flatMap((rule) => rule.nodes)) {
          const element = document.querySelector(node.target[0])
          if (!into) passed.add(element)
          else into.set(element, [...node.any, ...node.all, ...node.none][0]?.data ?? {})
        }
      }
    }
    const looked = (element) => passed.has(element) || violations.has(element) || incomplete.has(element)
    // Text a sighted user can get to. Disabled controls are exempt from contrast.
    const texts = () =>
      [...document.body.querySelectorAll('*')].filter((element) => {
        if (element.closest('[inert], script, style, noscript, template, select, svg title, :disabled, [aria-disabled="true"], [data-disabled]')) return false
        if (element.control?.disabled) return false
        const own = [...element.childNodes].filter((node) => node.nodeType === 3).map((node) => node.textContent).join('').trim()
        // Flags and other emoji bring their own colors.
        if (!own || /^[\p{Extended_Pictographic}\p{Regional_Indicator}\p{Emoji_Modifier}\u200D\uFE0F\s]+$/u.test(own)) return false
        if (!element.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || window.__bc.clippedAway(element)) return false
        const box = element.getBoundingClientRect()
        // Parked above or left of the page, where no scrolling goes.
        return box.right + window.scrollX > 0 && box.bottom + window.scrollY > 0
      })
    await run()
    const scrolls = [...document.querySelectorAll('*')].map((node) => [node, node.scrollLeft, node.scrollTop])
    const tried = new Set()
    for (let runs = 0; runs < 40; runs++) {
      const next = texts().find((element) => !looked(element) && !tried.has(element))
      if (!next) break
      tried.add(next)
      next.scrollIntoView({ block: 'start', inline: 'nearest', behavior: 'instant' })
      await run()
    }
    for (const [node, left, top] of scrolls) {
      if (node.scrollLeft !== left || node.scrollTop !== top) node.scrollTo({ left, top, behavior: 'instant' })
    }
    const list = (map) => [...map].map(([element, data]) => ({ element: element ? window.__bc.describe(element) : 'an element', data }))
    for (const element of incomplete.keys()) if (passed.has(element) || violations.has(element)) incomplete.delete(element)
    return { violations: list(violations), unknown: list(incomplete), unseen: texts().filter((e) => !looked(e)).map(window.__bc.describe) }
  })
}

// Focus order and focus indicators ----------------------------------------------------------------

/** Remembers where everything that can take focus is, for the screenshot taken at the same moment. */
function recordBoxes() {
  const walk = (window.__walk ??= { elements: [], shots: [] })
  // A visually hidden control is drawn by what's around it, so measure that.
  walk.visual = (element) => {
    let start = element
    // A button inside a clipped 1px wrapper has a box of its own that is never painted.
    for (let node = element; node && node !== document.body; node = node.parentElement) {
      const style = getComputedStyle(node)
      if (style.clipPath === 'inset(50%)' || style.clip === 'rect(0px, 0px, 0px, 0px)') start = node.parentElement
    }
    for (let node = start; node && node !== document.body; node = node.parentElement) {
      const box = node.getBoundingClientRect()
      if (box.width > 4 && box.height > 4 && getComputedStyle(node).opacity !== '0') return node
    }
    return element
  }
  const boxes = new Map()
  for (const element of document.querySelectorAll(window.__bc.focusable)) {
    const { x, y, width, height } = walk.visual(element).getBoundingClientRect()
    boxes.set(element, { x, y, width, height })
  }
  const scrolls = new Map()
  for (const node of document.querySelectorAll('*')) {
    if (node.scrollHeight > node.clientHeight || node.scrollWidth > node.clientWidth) scrolls.set(node, [node.scrollLeft, node.scrollTop])
  }
  scrolls.set(document.scrollingElement, [window.scrollX, window.scrollY])
  const element = document.activeElement
  const id = !element || element === document.body || element === document.documentElement ? -1 : walk.elements.indexOf(element)
  const focused = id >= 0 || !element || element === document.body || element === document.documentElement ? id : walk.elements.push(element) - 1
  walk.shots.push({ boxes, scrolls, focused: focused < 0 ? undefined : focused })
  if (focused < 0) return null
  return {
    id: focused,
    tag: element.tagName.toLowerCase(),
    className: [...element.classList].find((c) => c.startsWith('rudi-')) ?? '',
    tabIndex: element.tabIndex,
    inOverlay: !!element.closest(window.__bc.overlay),
    hidden: !!element.closest('[aria-hidden="true"]') && !element.closest('[data-a11y-ignore~="aria-hidden-focus"]'),
    // Chromium lets a scrolling area take focus by itself. An editable box does too, but takes input.
    scroller: !element.hasAttribute('tabindex') && element.tabIndex < 0 && !element.isContentEditable,
  }
}

/** Notes what should take focus, before the walk changes or closes anything. */
function expectStops() {
  const walk = window.__walk
  walk.expected ??= new Map()
  const items = [...document.querySelectorAll('[role="option"], [role^="menuitem"]')].filter(
    (element) => !element.closest('[inert]') && element.getAttribute('aria-disabled') !== 'true' && element.checkVisibility({ visibilityProperty: true }),
  )
  for (const element of [...window.__bc.tabbable(), ...items]) {
    if (!walk.expected.has(element)) walk.expected.set(element, { description: window.__bc.describe(element), item: items.includes(element) })
  }
}

/** Which of those never had focus. */
function unreached(ids) {
  const walk = window.__walk
  const reached = ids.map((id) => walk.elements[id])
  return [...walk.expected]
    .filter(
      // A grid or list that hands focus to a child has had it. So has a radio group.
      ([element]) =>
        !reached.some(
          (other) => element === other || element.contains(other) || (element.type === 'radio' && other.type === 'radio' && other.name === element.name),
        ),
    )
    .map(([, about]) => about)
}

/**
 * Puts everything around the element of `shot` back where it was then, and returns how to undo that.
 * Returns null when nothing has moved.
 */
function scrollBack(shot) {
  const walk = window.__walk
  const { scrolls, focused } = walk.shots[shot]
  const moved = []
  for (let node = walk.elements[focused]; node; node = node.parentElement) {
    const was = scrolls.get(node)
    if (was && (Math.abs(node.scrollLeft - was[0]) >= 1 || Math.abs(node.scrollTop - was[1]) >= 1)) {
      moved.push([node, node.scrollLeft, node.scrollTop])
      node.scrollTo({ left: was[0], top: was[1], behavior: 'instant' })
    }
  }
  walk.moved = moved
  return moved.length > 0
}

function scrollForward() {
  for (const [node, left, top] of window.__walk.moved) node.scrollTo({ left, top, behavior: 'instant' })
}

/**
 * Compares the screenshot with focus on an element against screenshots without it. A pixel counts
 * only if it differs from all of them, so a neighbor's focus ring isn't mistaken for this element's.
 * Its contrast is taken against what most of them show, so something drawn over the element in one of
 * them, such as a skip link, doesn't hide the ring.
 */
async function measureIndicator({ id, focused, references }) {
  const { elements, shots } = window.__walk
  const element = elements[id]
  const at = shots[focused.shot].boxes.get(element)
  const scrolled = (shot) => {
    for (let node = element; node; node = node.parentElement) {
      const [a, b] = [shots[focused.shot].scrolls.get(node), shots[shot].scrolls.get(node)]
      if (a && b && (Math.abs(a[0] - b[0]) >= 1 || Math.abs(a[1] - b[1]) >= 1)) return true
    }
    return false
  }
  const comparable = references.flatMap(({ shot, image, neighbor }) => {
    const box = shots[shot].boxes.get(element)
    const onScreen = box && box.x + box.width > 0 && box.y + box.height > 0 && box.x < innerWidth && box.y < innerHeight
    if (onScreen && Math.abs(box.width - at.width) < 1 && Math.abs(box.height - at.height) < 1) return [{ image, box }]
    // A skip link is off the screen, or another size, until it takes focus. What matters then is what
    // was on the screen where its ring is now.
    return neighbor && !scrolled(shot) ? [{ image, box: at }] : []
  })
  if (!comparable.length) return null

  const decode = async (data) => {
    const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob())
    const context = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d', { willReadFrequently: true })
    context.drawImage(bitmap, 0, 0)
    return context.getImageData(0, 0, bitmap.width, bitmap.height)
  }
  const [here, ...theres] = await Promise.all([focused.image, ...comparable.map((r) => r.image)].map(decode))
  const offset = (picture, box, dx, dy) => {
    const x = Math.round(box.x) + dx
    const y = Math.round(box.y) + dy
    return x < 0 || y < 0 || x >= picture.width || y >= picture.height ? -1 : (y * picture.width + x) * 4
  }
  const channel = (value) => (value / 255 <= 0.04045 ? value / 255 / 12.92 : ((value / 255 + 0.055) / 1.055) ** 2.4)
  const luminance = ([r, g, b]) => 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
  const contrast = (a, b) => {
    const [x, y] = [luminance(a), luminance(b)]
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
  }
  const same = (a, b) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), Math.abs(a[2] - b[2])) <= 8
  const ratios = []
  const pad = 6
  for (let dy = -pad; dy < at.height + pad; dy++) {
    for (let dx = -pad; dx < at.width + pad; dx++) {
      const i = offset(here, at, dx, dy)
      if (i < 0) continue
      const pixel = here.data.subarray(i, i + 3)
      const others = []
      for (let n = 0; n < theres.length; n++) {
        const j = offset(theres[n], comparable[n].box, dx, dy)
        if (j >= 0) others.push(theres[n].data.subarray(j, j + 3))
      }
      if (!others.length || others.some((other) => same(pixel, other))) continue
      let usual = others[0]
      let votes = 0
      for (const candidate of others) {
        const agreeing = others.filter((other) => same(candidate, other)).length
        if (agreeing > votes || (agreeing === votes && contrast(pixel, candidate) < contrast(pixel, usual))) {
          usual = candidate
          votes = agreeing
        }
      }
      ratios.push(contrast(pixel, usual))
    }
  }
  // Enough pixels that an anti-aliased edge or a stray dot doesn't pass for an indicator.
  const needed = Math.max(8, Math.min(48, Math.round(2 * Math.min(at.width, at.height))))
  ratios.sort((a, b) => b - a)
  return { changed: ratios.length, needed, ratio: ratios[needed - 1] ?? 0 }
}

/** Moves focus off every stop without leaving the overlay: to the dialog itself, or nowhere. */
function rest() {
  const active = document.activeElement
  const dialog = active.closest('[role="dialog"], [role="alertdialog"]')
  if (dialog && dialog !== active && dialog.hasAttribute('tabindex')) dialog.focus()
  else active.blur()
}

/** Items of a composite that the arrow keys move between, not Tab. */
const ARROW_ITEMS = new Set(['menuitem', 'menuitemcheckbox', 'menuitemradio', 'option'])

/**
 * Tabs through the page, or the open overlay, and measures what each stop draws. In an open menu or
 * list, which Tab can't move through, it presses Home and then ArrowDown instead.
 * `name(page)` gives the focused element's role and name as Chromium computes them.
 */
export async function walkFocus(page, { name, maxStops }) {
  const images = []
  const sequence = []
  const shoot = async () => images.push((await page.screenshot({ animations: 'disabled', caret: 'hide', scale: 'css' })).toString('base64')) - 1
  const take = async () => {
    const info = await page.evaluate(recordBoxes)
    if (info) Object.assign(info, await name(page))
    const shot = await shoot()
    const last = sequence.at(-1)
    sequence.push({ info, shot })
    // Moving on may have scrolled the last stop out of view. Picture it again where it was.
    if (last?.info && info?.id !== last.info.id && (await page.evaluate(scrollBack, last.shot))) {
      await settle(page)
      await page.evaluate(recordBoxes)
      last.after = await shoot()
      await page.evaluate(scrollForward)
      await settle(page)
    }
    return info
  }
  const press = async (key) => {
    await page.keyboard.press(key)
    await settle(page)
    return take()
  }
  await page.evaluate(() => delete window.__walk)

  let previous = await take()
  await page.evaluate(expectStops)
  const startedOnStop = !!previous
  const seen = new Set(previous ? [previous.id] : [])
  let order = previous ? [previous] : []
  const problems = []
  const missing = () => page.evaluate(unreached, [...seen])
  // Options aren't Tab stops, so a search field that keeps focus beside its list is no trap. Behind a
  // modal the page is inert, so whatever is left should be reachable from here.
  const cutOff = async () => (await missing()).filter((about) => !about.item).length
  let wrapped = false
  let key = 'Tab'
  // Where the page ran out: how many stops had been found, each time.
  const ends = []
  // The stops met since then. Coming back to one of these is a cycle.
  const lap = new Set(seen)
  while (order.length <= maxStops) {
    const info = await press(key)
    if (!info) {
      // The end of the page, or a stop that dropped focus. Carry on while there are stops to find.
      if (order.length === (ends.at(-1) ?? 0) || !(await missing()).length) break
      ends.push(order.length)
      lap.clear()
      previous = null
      continue
    }
    if (previous && info.id === previous.id) {
      // The last item of a list that doesn't wrap.
      if (key === 'ArrowDown' && order.length > 1) break
      const others = key === 'Tab' ? await cutOff() : 0
      if (key === 'Tab' && !others && info.inOverlay && order.length === 1 && ARROW_ITEMS.has(info.role)) {
        key = 'ArrowDown'
        // Start at the top, wherever focus was.
        previous = await press('Home')
        order = previous ? [previous] : []
        seen.clear()
        if (previous) seen.add(previous.id)
        continue
      }
      if (others) problems.push(`Tab doesn't move focus past ${label(info)}, so ${others} other stop(s) can't be reached (keyboard trap)`)
      else if (!info.inOverlay) problems.push(`Tab doesn't move focus past ${label(info)} (keyboard trap)`)
      break
    }
    // One step past the wrap, so the first stop also has a neighbor on each side.
    if (wrapped) break
    if (seen.has(info.id)) {
      wrapped = true
      if (lap.has(info.id) && key === 'Tab') {
        // A dialog may wrap, but only once it has been through everything.
        const others = await cutOff()
        if (others) problems.push(`Tab cycles back to ${label(info)}, so ${others} other stop(s) can't be reached (keyboard trap)`)
        else if (!info.inOverlay) problems.push(`Tab cycles back to ${label(info)} without leaving the page (keyboard trap)`)
      }
    } else {
      seen.add(info.id)
      order.push(info)
    }
    lap.add(info.id)
    previous = info
  }
  if (order.length > maxStops) problems.push(`Stopped after ${maxStops} stops. Raise --stops to check the rest`)
  // Focus started partway down, so what came after the end of the page comes first.
  if (startedOnStop && ends.length) order = [...order.slice(ends[0]), ...order.slice(0, ends[0])]
  await page.evaluate(expectStops)
  const left = await missing()

  // In an overlay there may be no picture without a ring on something. Take one.
  if (sequence.at(-1).info && (await page.evaluate(() => document.activeElement !== document.body))) {
    await page.evaluate(rest)
    await settle(page)
    if (await page.evaluate(() => !window.__walk.elements.includes(document.activeElement))) {
      await page.evaluate(recordBoxes)
      sequence.push({ info: null, shot: await shoot() })
    }
  }

  const picture = (shot, neighbor) => ({ shot, image: images[shot], neighbor })
  for (const stop of order) {
    const visits = sequence.flatMap((entry, index) => {
      if (entry.info?.id !== stop.id) return []
      const other = (n) => sequence[n] && sequence[n].info?.id !== stop.id
      const neighbors = [
        ...(other(index - 1) ? [picture(sequence[index - 1].shot, true)] : []),
        ...(other(index + 1) ? [picture(entry.after ?? sequence[index + 1].shot, true)] : []),
      ]
      return [{ focused: picture(entry.shot), neighbors }]
    })
    const { focused, neighbors } = visits.sort((a, b) => b.neighbors.length - a.neighbors.length)[0]
    // Pictures with focus on nothing: the page before the first Tab, after the last, or the one above.
    const resting = sequence.filter((entry) => !entry.info && !neighbors.some((n) => n.shot === entry.shot)).map((entry) => picture(entry.shot, false))
    stop.indicator = await page.evaluate(measureIndicator, { id: stop.id, focused, references: [...neighbors, ...resting] })
  }
  const items = left.filter((about) => about.item).map((about) => about.description)
  const skipped = left.filter((about) => !about.item).map((about) => `${about.description} never had focus, so its indicator wasn't measured`)
  if (items.length) skipped.push(`${items.length} item(s) of an open list or menu never had focus: ${items.slice(0, 5).join(', ')}`)
  return { order, problems, skipped, arrows: key === 'ArrowDown' }
}

export const label = (stop) => `${stop.role} "${stop.name}"${stop.className ? ` (.${stop.className})` : ''}`

// Reflow ------------------------------------------------------------------------------------------

/** What doesn't fit a narrow page (WCAG 1.4.10). Run with the viewport at 320 CSS pixels. */
export function reflow(page) {
  return page.evaluate(() => {
    const width = document.documentElement.clientWidth
    const overflow = document.scrollingElement.scrollWidth - width
    const describe = (element) => {
      const name = [...element.classList].find((c) => c.startsWith('rudi-')) ?? ''
      const style = element.getAttribute('style')
      const text = (element.innerText ?? element.textContent).trim().replace(/\s+/g, ' ').slice(0, 30)
      return `${element.tagName.toLowerCase()}${name ? `.${name}` : ''}${!name && style ? `[style="${style.slice(0, 40)}"]` : ''}${text ? ` "${text}"` : ''}`
    }
    const visible = (element) => {
      const box = element.getBoundingClientRect()
      return box.width > 1 && box.height > 1 && element.checkVisibility({ opacityProperty: true, visibilityProperty: true })
    }
    const scrollsSideways = (element) => ['auto', 'scroll'].includes(getComputedStyle(element).overflowX) && element.scrollWidth > element.clientWidth + 1
    const inside = (element, test) => {
      for (let node = element.parentElement; node && node !== document.body; node = node.parentElement) if (test(node)) return true
      return false
    }
    const found = { overflow: overflow > 1 ? overflow : 0, outside: [], clipped: [], truncated: [], scrollers: [], sideways: [], unreachable: [] }
    const outside = new Set()
    for (const element of document.body.querySelectorAll('*')) {
      if (!visible(element) || element.closest('[inert]')) continue
      const box = element.getBoundingClientRect()
      const style = getComputedStyle(element)
      if (scrollsSideways(element) && !inside(element, scrollsSideways)) {
        // Content that needs two dimensions, such as a table, may scroll. Text and forms may not.
        const twoDimensional = 'table, pre, img, canvas, video, [role="grid"], [role="table"]'
        const list = element.matches(twoDimensional) || element.querySelector(twoDimensional) ? found.scrollers : found.sideways
        list.push(`${describe(element)} scrolls ${element.scrollWidth}px in ${element.clientWidth}px`)
      }
      // Partly off the screen. Something wholly off it counts only if the page scrolls to it.
      const cut = (box.right > width + 1 && (box.left < width || overflow > 1)) || (box.left < -1 && box.right > 0)
      if (cut && !inside(element, scrollsSideways)) {
        outside.add(element)
        if (!inside(element, (node) => outside.has(node))) {
          found.outside.push(`${describe(element)} spans ${Math.round(box.left)} to ${Math.round(box.right)}px`)
        }
      }
      if (['hidden', 'clip'].includes(style.overflowX) && element.scrollWidth > element.clientWidth + 1 && element.clientWidth > 4) {
        const hasText = [...element.childNodes].some((node) => node.nodeType === 3 && node.textContent.trim())
        if (style.textOverflow === 'ellipsis') found.truncated.push(describe(element))
        else if (hasText) found.clipped.push(describe(element))
        else {
          const lost = [...element.querySelectorAll('*')].find(
            (child) =>
              visible(child) &&
              [...child.childNodes].some((node) => node.nodeType === 3 && node.textContent.trim()) &&
              child.getBoundingClientRect().right > box.right + 1,
          )
          if (lost) found.clipped.push(describe(lost))
        }
      }
    }

    // Controls that no scrolling brings onto the screen, on either axis.
    const height = document.documentElement.clientHeight
    const root = [document.documentElement, document.body].map((node) => getComputedStyle(node))
    const pageScrolls = (axis) => !root.some((style) => ['hidden', 'clip'].includes(style[axis]))
    const scrollable = (node, axis) => ['auto', 'scroll'].includes(getComputedStyle(node)[axis])
    const ancestors = (element) => {
      const list = []
      for (let node = element.parentElement; node && node !== document.body && node !== document.documentElement; node = node.parentElement) list.push(node)
      return list
    }
    /** Whether the element's middle is painted on the screen as things stand. */
    const onScreen = (element) => {
      const box = element.getBoundingClientRect()
      const [x, y] = [box.left + box.width / 2, box.top + box.height / 2]
      if (x < 0 || y < 0 || x > width || y > height) return false
      // An absolutely positioned box escapes the clipping of ancestors that don't contain it.
      let position = getComputedStyle(element).position
      for (const node of ancestors(element)) {
        const style = getComputedStyle(node)
        const contains = position === 'absolute' ? style.position !== 'static' || style.transform !== 'none' : position !== 'fixed' || style.transform !== 'none'
        if (!contains) continue
        position = style.position
        const area = node.getBoundingClientRect()
        if (style.overflowX !== 'visible' && (x < area.left || x > area.right)) return false
        if (style.overflowY !== 'visible' && (y < area.top || y > area.bottom)) return false
      }
      return true
    }
    const controls = 'a[href], button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"]), [role="button"], [role="menuitem"], [role="option"], [role="tab"]'
    for (const element of document.body.querySelectorAll(controls)) {
      if (!visible(element) || element.closest('[inert]') || window.__bc.clippedAway(element) || onScreen(element)) continue
      // Scroll the way a person can: scrolling boxes, then the page.
      const moved = ancestors(element).map((node) => [node, node.scrollLeft, node.scrollTop])
      const start = [window.scrollX, window.scrollY]
      for (const [node] of moved) {
        const [box, area] = [element.getBoundingClientRect(), node.getBoundingClientRect()]
        if (scrollable(node, 'overflowX')) node.scrollLeft += box.left - area.left - (area.width - box.width) / 2
        if (scrollable(node, 'overflowY')) node.scrollTop += box.top - area.top - (area.height - box.height) / 2
      }
      const box = element.getBoundingClientRect()
      window.scrollBy({
        left: pageScrolls('overflowX') ? box.left - (width - box.width) / 2 : 0,
        top: pageScrolls('overflowY') ? box.top - (height - box.height) / 2 : 0,
        behavior: 'instant',
      })
      let reached = onScreen(element)
      for (const [node, left, top] of moved) node.scrollTo({ left, top, behavior: 'instant' })
      window.scrollTo({ left: start[0], top: start[1], behavior: 'instant' })
      // A skip link comes onto the screen when it takes focus.
      if (!reached) {
        element.focus({ preventScroll: true })
        reached = onScreen(element)
        element.blur()
      }
      if (!reached) found.unreachable.push(window.__bc.describe(element))
    }
    return found
  })
}

// Accessibility tree ------------------------------------------------------------------------------

/** Roles that need a name, as Chromium spells them. */
const NAMED = new Set(['alertdialog', 'button', 'checkbox', 'ColorWell', 'combobox', 'Date', 'DateTime', 'dialog', 'grid', 'image', 'InputTime', 'link', 'listbox', 'menu', 'menuitem', 'menuitemcheckbox', 'menuitemradio', 'meter', 'option', 'progressbar', 'radio', 'radiogroup', 'searchbox', 'slider', 'spinbutton', 'switch', 'tab', 'textbox', 'treegrid'])
/** Roles that are better with a name, though ARIA doesn't require one. */
const BETTER_NAMED = new Set(['group', 'tablist'])
/** Roles whose children are presentational, so a drawing inside one needs no name of its own. */
const FLAT = new Set(['button', 'checkbox', 'image', 'menuitemcheckbox', 'menuitemradio', 'meter', 'option', 'progressbar', 'radio', 'separator', 'slider', 'switch', 'tab'])
const STATES = ['focused', 'disabled', 'expanded', 'checked', 'pressed', 'selected', 'required', 'invalid', 'modal', 'level', 'hasPopup']
const SKIPPED = new Set(['none', 'generic', 'LabelText', 'LineBreak', 'paragraph'])

/** Chromium's own accessibility tree, as indented lines, and the controls in it that have no name. */
export async function accessibilityTree(client) {
  const { nodes } = await client.send('Accessibility.getFullAXTree')
  const byId = new Map(nodes.map((node) => [node.nodeId, node]))
  const lines = []
  const unnamed = []
  const unlabelled = []
  const drawings = []
  const visit = (node, depth, parentText, flat) => {
    const role = node.role?.value
    const name = node.name?.value ?? ''
    const states = (node.properties ?? [])
      .filter(({ name, value }) => STATES.includes(name) && value.value !== false && value.value !== 'false')
      .map(({ name, value }) => (value.value === true || value.value === 'true' ? name : `${name}=${value.value}`))
    const shown =
      !node.ignored &&
      !(SKIPPED.has(role) && !name) &&
      role !== 'InlineTextBox' &&
      role !== 'RootWebArea' &&
      // Text that only repeats its element's name or value.
      !(role === 'StaticText' && parentText.includes(name))
    if (shown) {
      const value = node.value?.value
      const description = node.description?.value
      lines.push(
        `${'  '.repeat(depth)}${role} "${name.slice(0, 80)}"` +
          `${value !== undefined && value !== '' ? ` value="${String(value).slice(0, 40)}"` : ''}` +
          `${description ? ` description="${description.slice(0, 80)}"` : ''}` +
          `${states.length ? ` [${states.join(' ')}]` : ''}`,
      )
      if (role === 'image' && !name.trim()) {
        if (!flat) drawings.push(node.backendDOMNodeId)
      } else if (NAMED.has(role) && !name.trim()) unnamed.push(role)
      if (BETTER_NAMED.has(role) && !name.trim()) unlabelled.push(role)
    }
    for (const id of node.childIds ?? []) {
      const child = byId.get(id)
      if (child) visit(child, shown ? depth + 1 : depth, shown ? `${name} ${node.value?.value ?? ''}` : parentText, flat || (shown && FLAT.has(role)))
    }
  }
  visit(nodes[0], 0, '', false)
  // An `<img>` with no `alt` is missing its text. A bare `<svg>` may only be missing `aria-hidden`.
  for (const backendNodeId of drawings) {
    const { node } = await client.send('DOM.describeNode', { backendNodeId })
    if (node.nodeName.toLowerCase() === 'svg' && !(node.attributes ?? []).includes('img')) unlabelled.push('image')
    else unnamed.push('image')
  }
  return { lines, unnamed, unlabelled }
}

/** Controls that Tab reaches though assistive technology is told they aren't there. */
export function hiddenButTabbable(page) {
  return page.evaluate(() => window.__bc.tabbable().filter((element) => element.closest('[aria-hidden="true"]')).map(window.__bc.describe))
}
