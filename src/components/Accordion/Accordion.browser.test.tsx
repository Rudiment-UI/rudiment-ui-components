import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import {
  addStyle,
  centerOf,
  click,
  contrast,
  emulateMedia,
  mount,
  mouse,
  nextFrame,
  press,
  recordTransitions,
  sample,
  settle,
  themes,
} from '@/test-browser'
import { RudiButton } from '../Button/Button'
import { RudiForm } from '../Form/Form'
import { RudiInput } from '../Input/Input'
import { RudiAccordion, type RudiAccordionProps } from './Accordion'

const modes = ['multiple', 'single'] as const

const header = (name: string) =>
  [...document.querySelectorAll<HTMLElement>('.rudi-accordion__trigger')].find((el) => el.textContent === name)!
const panelOf = (name: string) => document.getElementById(header(name).getAttribute('aria-controls')!)!
const isOpen = (name: string) => header(name).getAttribute('aria-expanded') === 'true'
const top = (element: Element) => element.getBoundingClientRect().top
const isInView = (element: Element) => {
  const box = element.getBoundingClientRect()
  return box.top >= 0 && box.bottom <= window.innerHeight
}

/** Presses Tab `count` times and lists what took focus. */
async function tabStops(count: number) {
  const stops: (string | null)[] = []
  for (let i = 0; i < count; i++) {
    await press('{Tab}')
    stops.push(document.activeElement!.getAttribute('aria-label') ?? document.activeElement!.textContent)
  }
  return stops
}

describe('keyboard and focus', () => {
  it('opens with Enter and Space, keeps focus on the header, and tabs through open content only (A6, A7, A8)', async () => {
    mount(
      <RudiAccordion>
        <RudiAccordion.Item id="a" title="A"><input aria-label="In A" /></RudiAccordion.Item>
        <RudiAccordion.Item id="b" title="B"><input aria-label="In B" /></RudiAccordion.Item>
        <RudiAccordion.Item id="c" title="C" isDisabled><input aria-label="In C" /></RudiAccordion.Item>
        <RudiAccordion.Item id="d" title="D"><input aria-label="In D" /></RudiAccordion.Item>
      </RudiAccordion>,
    )
    expect(await tabStops(3)).toEqual(['A', 'B', 'D'])
    header('A').focus()
    await press('{Enter}')
    expect(isOpen('A')).toBe(true)
    expect(document.activeElement).toBe(header('A'))
    expect(await tabStops(2)).toEqual(['In A', 'B'])
    await press(' ')
    expect(isOpen('B')).toBe(true)
    expect(document.activeElement).toBe(header('B'))
  })

  it.each(modes)('takes a closing panel out of the page in the same step (A9, %s)', async (expansionMode) => {
    const accordion = (expandedKeys: string[]) => (
      <RudiAccordion expansionMode={expansionMode} expandedKeys={expandedKeys}>
        <RudiAccordion.Item id="a" title="A"><input aria-label="In A" /></RudiAccordion.Item>
        <RudiAccordion.Item id="b" title="B">Text</RudiAccordion.Item>
      </RudiAccordion>
    )
    const { rerender } = mount(accordion(['a']))
    const field = panelOf('A').querySelector('input')!
    field.focus()
    expect(document.activeElement).toBe(field)
    field.blur()
    rerender(accordion([]))
    // No await: React Aria hides the panel in a promise callback, which hasn't run yet.
    field.focus()
    expect(document.activeElement).not.toBe(field)
    expect(panelOf('A').getBoundingClientRect().height).toBe(0)
  })

  it.each(modes)('goes to the next header with Tab right after closing by key (A9, %s)', async (expansionMode) => {
    mount(
      <RudiAccordion expansionMode={expansionMode} defaultExpandedKeys={['a']}>
        <RudiAccordion.Item id="a" title="A"><input aria-label="In A" /></RudiAccordion.Item>
        <RudiAccordion.Item id="b" title="B">Text</RudiAccordion.Item>
      </RudiAccordion>,
    )
    header('A').focus()
    await press('{Enter}{Tab}')
    expect(isOpen('A')).toBe(false)
    expect(document.activeElement).toBe(header('B'))
  })

  describe.each(modes)('when the app closes a panel that holds focus (A10, %s)', (expansionMode) => {
    const accordion = (expandedKeys: string[], isDisabled = false) => (
      <RudiAccordion expansionMode={expansionMode} expandedKeys={expandedKeys}>
        <RudiAccordion.Item id="a" title="A" isDisabled={isDisabled}><input aria-label="In A" /></RudiAccordion.Item>
        <RudiAccordion.Item id="b" title="B">Text</RudiAccordion.Item>
      </RudiAccordion>
    )

    it('moves focus to the header', async () => {
      const { rerender } = mount(accordion(['a']))
      panelOf('A').querySelector('input')!.focus()
      rerender(accordion(['b']))
      await settle()
      expect(document.activeElement).toBe(header('A'))
      expect(isInView(header('A'))).toBe(true)
    })

    it('moves focus to the heading, with a visible ring, when the item is disabled in the same update', async () => {
      const { rerender } = mount(accordion(['a']))
      panelOf('A').querySelector('input')!.focus()
      rerender(accordion(['b'], true))
      await settle()
      const heading = header('A').parentElement!
      expect(document.activeElement).toBe(heading)
      expect(heading.matches(':focus-visible')).toBe(true)
      expect(getComputedStyle(heading).outlineStyle).toBe('solid')
      // The heading isn't a Tab stop.
      await press('{Tab}')
      expect(document.activeElement).toBe(header('B'))
      await press('{Shift>}{Tab}{/Shift}')
      expect(document.activeElement).not.toBe(heading)
    })
  })

  it("doesn't move or open when the app ignores the change (A11)", async () => {
    const onExpandedChange = vi.fn()
    mount(
      <RudiAccordion expandedKeys={[]} onExpandedChange={onExpandedChange}>
        <RudiAccordion.Item id="a" title="A"><p id="refused">Text</p></RudiAccordion.Item>
      </RudiAccordion>,
    )
    await click(header('A'))
    location.hash = 'refused'
    await settle()
    expect(onExpandedChange.mock.calls).toEqual([[['a']], [['a']]])
    expect(isOpen('A')).toBe(false)
    expect(panelOf('A').getBoundingClientRect().height).toBe(0)
  })
})

describe('links into a panel', () => {
  it.each(modes)('opens the panel and reports it once (A24, %s)', async (expansionMode) => {
    const onExpandedChange = vi.fn()
    mount(
      <RudiAccordion expansionMode={expansionMode} defaultExpandedKeys={['a']} onExpandedChange={onExpandedChange}>
        <RudiAccordion.Item id="a" title="A">
          <a href="#deep">Go</a>
          <div style={{ height: 1200 }} />
        </RudiAccordion.Item>
        <RudiAccordion.Item id="b" title="B">
          <div style={{ height: 900 }} />
          <p id="deep">Target</p>
        </RudiAccordion.Item>
      </RudiAccordion>,
    )
    await click(document.querySelector('a')!)
    expect(isOpen('B')).toBe(true)
    expect(isOpen('A')).toBe(expansionMode === 'multiple')
    expect(onExpandedChange.mock.calls).toEqual([[expansionMode === 'multiple' ? ['a', 'b'] : ['b']]])
    expect(isInView(document.getElementById('deep')!)).toBe(true)
  })

  it.each(modes)("doesn't open a disabled item by link, pointer or key (A12, %s)", async (expansionMode) => {
    const onExpandedChange = vi.fn()
    mount(
      <RudiAccordion expansionMode={expansionMode} onExpandedChange={onExpandedChange}>
        <RudiAccordion.Item id="a" title="A" isDisabled><p id="blocked">Text</p></RudiAccordion.Item>
      </RudiAccordion>,
    )
    const heights = sample(() => panelOf('A').getBoundingClientRect().height)
    location.hash = 'blocked'
    expect(new Set(await heights)).toEqual(new Set([0]))
    await click(header('A'))
    header('A').focus()
    await press('{Enter}')
    expect(isOpen('A')).toBe(false)
    expect(onExpandedChange).not.toHaveBeenCalled()
  })

  it('closes a disabled open item when another opens in single mode', async () => {
    mount(
      <RudiAccordion expansionMode="single" defaultExpandedKeys={['a']}>
        <RudiAccordion.Item id="a" title="A" isDisabled>Text</RudiAccordion.Item>
        <RudiAccordion.Item id="b" title="B">Text</RudiAccordion.Item>
      </RudiAccordion>,
    )
    expect(isOpen('A')).toBe(true)
    await click(header('B'))
    expect([isOpen('A'), isOpen('B')]).toEqual([false, true])
  })

  it.each(modes)('reaches a field deep in a closed panel from a RudiForm error (A25, %s)', async (expansionMode) => {
    mount(
      <RudiForm errors={[{ message: 'Enter a city.', fieldId: 'city' }]}>
        <RudiAccordion expansionMode={expansionMode} defaultExpandedKeys={['a']}>
          <RudiAccordion.Item id="a" title="A"><div style={{ height: 600 }} /></RudiAccordion.Item>
          <RudiAccordion.Item id="b" title="B">
            <div style={{ height: 900 }} />
            <RudiInput id="city" label="City" />
          </RudiAccordion.Item>
        </RudiAccordion>
      </RudiForm>,
    )
    await click(document.querySelector('.rudi-form a')!)
    const field = document.getElementById('city')!
    expect(isOpen('B')).toBe(true)
    expect(document.activeElement).toBe(field)
    // RudiForm scrolls smoothly.
    await vi.waitFor(() => expect(isInView(field)).toBe(true), { timeout: 5000 })
  })

  it('reaches a field inside two closed accordions from a RudiForm error', async () => {
    mount(
      <RudiForm errors={[{ message: 'Enter a city.', fieldId: 'city' }]}>
        <RudiAccordion>
          <RudiAccordion.Item id="a" title="Outer">
            <RudiAccordion headingLevel={4}>
              <RudiAccordion.Item id="a" title="Inner"><RudiInput id="city" label="City" /></RudiAccordion.Item>
            </RudiAccordion>
          </RudiAccordion.Item>
        </RudiAccordion>
      </RudiForm>,
    )
    await click(document.querySelector('.rudi-form a')!)
    expect([isOpen('Outer'), isOpen('Inner')]).toEqual([true, true])
    expect(document.activeElement).toBe(document.getElementById('city'))
  })
})

// The pressed header must stay where it was, on every frame, when the open section above it closes.
describe('single mode keeps the pressed header in place (A22)', () => {
  const sections = (props: Partial<RudiAccordionProps> = {}) => (
    <RudiAccordion expansionMode="single" defaultExpandedKeys={['a']} {...props}>
      <RudiAccordion.Item id="a" title="A"><div style={{ height: 1500 }} /></RudiAccordion.Item>
      <RudiAccordion.Item id="b" title="B"><div style={{ height: 400 }} /></RudiAccordion.Item>
      <RudiAccordion.Item id="c" title="C"><div style={{ height: 400 }} /></RudiAccordion.Item>
    </RudiAccordion>
  )
  const above = <div style={{ height: 600 }} />
  const below = <div style={{ height: 3000 }} />

  /** Scrolls the header to `at`, activates it, and returns its position on every frame after that. */
  async function positions(name: string, at: number, scroller: Element = document.scrollingElement!, activate = () => click(header(name))) {
    scroller.scrollBy({ top: top(header(name)) - at, behavior: 'instant' })
    await settle()
    expect(Math.round(top(header(name)))).toBe(at)
    const tops = sample(() => Math.round(top(header(name))), 40)
    await activate()
    const seen = [...new Set(await tops)]
    expect(isOpen(name)).toBe(true)
    return seen
  }

  it('when the window scrolls, with a pointer', async () => {
    mount(<>{above}{sections()}{below}</>)
    expect(await positions('B', 300)).toEqual([300])
  })

  it('when the window scrolls, with Enter', async () => {
    mount(<>{above}{sections()}{below}</>)
    header('B').focus({ preventScroll: true })
    expect(await positions('B', 120, undefined, () => press('{Enter}'))).toEqual([120])
  })

  it('when the page scrolls smoothly', async () => {
    addStyle('html { scroll-behavior: smooth }')
    mount(<>{above}{sections()}{below}</>)
    expect(await positions('B', 300)).toEqual([300])
  })

  it('in a scroll box, without scrolling the window', async () => {
    const { container } = mount(
      <>
        <div data-box style={{ height: 500, overflow: 'auto' }}>{above}{sections()}{below}</div>
        {below}
      </>,
    )
    expect(await positions('B', 200, container.querySelector('[data-box]')!)).toEqual([200])
    expect(window.scrollY).toBe(0)
  })

  it('in a fixed box, without scrolling the page behind it', async () => {
    const { container } = mount(
      <>
        <div data-box style={{ position: 'fixed', inset: '100px 0 0', overflow: 'auto', background: 'white' }}>{above}{sections()}{below}</div>
        {below}
      </>,
    )
    expect(await positions('B', 350, container.querySelector('[data-box]')!)).toEqual([350])
    expect(window.scrollY).toBe(0)
  })

  it('when the app updates expandedKeys later', async () => {
    function Delayed() {
      const [keys, setKeys] = useState(['a'])
      return sections({ expandedKeys: keys, onExpandedChange: (next) => setTimeout(() => setKeys(next), 60) })
    }
    mount(<>{above}<Delayed />{below}</>)
    expect(await positions('B', 300)).toEqual([300])
  })

  it.each(modes)("keeps the person's own scrolling when the app opens the item later (%s)", async (expansionMode) => {
    let open!: () => void
    function Delayed() {
      const [keys, setKeys] = useState<string[]>([])
      return sections({ expansionMode, expandedKeys: keys, onExpandedChange: (next) => (open = () => setKeys(next)) })
    }
    mount(<>{above}<Delayed />{below}</>)
    await click(header('B'))
    window.scrollTo({ top: 200, behavior: 'instant' })
    await settle()
    open()
    await settle()
    expect(isOpen('B')).toBe(true)
    expect(window.scrollY).toBe(200)
  })

  // The tall open section above closes when the app updates. The box starts 100px down the window.
  describe.each(['window', 'box'])('when the person scrolls before a late update (%s)', (where) => {
    async function scrollThenUpdate(distance: number) {
      let open!: () => void
      function Delayed() {
        const [keys, setKeys] = useState(['a'])
        return sections({ expandedKeys: keys, onExpandedChange: (next) => (open = () => setKeys(next)) })
      }
      const content = <>{above}<Delayed />{below}</>
      const { container } = mount(
        where === 'window' ? content : <div data-box style={{ marginTop: 100, height: 500, overflow: 'auto' }}>{content}</div>,
      )
      const scroller = container.querySelector('[data-box]') ?? document.scrollingElement!
      scroller.scrollBy({ top: top(header('B')) - 300, behavior: 'instant' })
      await settle()
      await click(header('B'))
      scroller.scrollBy({ top: distance, behavior: 'instant' })
      await settle()
      const before = { top: Math.round(top(header('B'))), scrollTop: scroller.scrollTop }
      const tops = sample(() => Math.round(top(header('B'))))
      open()
      const seen = [...new Set(await tops)]
      expect(isOpen('B')).toBe(true)
      return { before, seen, scrollTop: scroller.scrollTop }
    }

    // In the box, 250px puts the header above the box's edge but still inside the window.
    it.each([
      ['down', 100],
      ['up', -100],
      ['past the header', where === 'window' ? 350 : 250],
    ])('keeps the header where they scrolled it: %s', async (_name, distance) => {
      const { before, seen } = await scrollThenUpdate(distance)
      expect(before.top).toBe(300 - distance)
      expect(seen).toEqual([before.top])
    })

    it('leaves the page alone when the header is below what they can see', async () => {
      // The browser may move the page itself, to hold what's on screen in place. This is about our scrolling.
      addStyle('* { overflow-anchor: none !important }')
      const { before, scrollTop } = await scrollThenUpdate(where === 'window' ? -500 : -350)
      expect(scrollTop).toBe(before.scrollTop)
    })
  })

  it('still corrects a late update after something else on the page scrolls', async () => {
    let open!: () => void
    function Delayed() {
      const [keys, setKeys] = useState(['a'])
      return sections({ expandedKeys: keys, onExpandedChange: (next) => (open = () => setKeys(next)) })
    }
    const { container } = mount(
      <>
        <div data-other style={{ height: 100, overflow: 'auto' }}>{below}</div>
        {above}<Delayed />{below}
      </>,
    )
    const tops = await positions('B', 300, undefined, async () => {
      await click(header('B'))
      container.querySelector('[data-other]')!.scrollTop = 50
      await settle()
      open()
      await settle()
    })
    expect(tops).toEqual([300])
  })

  it('moves it into view when too little content is left to scroll', async () => {
    mount(<>{above}{sections()}</>)
    const at = Math.round(top(header('B'))) - (document.documentElement.scrollHeight - window.innerHeight)
    await positions('B', at)
    expect(isInView(header('B'))).toBe(true)
  })

  it('moves it into view in a scroll box taller than the window', async () => {
    const { container } = mount(
      <>
        <div data-box style={{ height: 1400, overflow: 'auto' }}>{above}{sections()}{below}</div>
        {below}
      </>,
    )
    const box = container.querySelector('[data-box]')!
    window.scrollTo({ top: 400, behavior: 'instant' })
    box.scrollTop = 10
    await positions('B', 400, box)
    expect(isInView(header('B'))).toBe(true)
  })

  it('when the open item is below the pressed header', async () => {
    mount(<>{below}{sections({ defaultExpandedKeys: ['c'] })}{below}</>)
    expect(await positions('B', 200)).toEqual([200])
  })

  it('when <body> has its own overflow, which the browser applies to the window', async () => {
    addStyle('html, body { height: 100% } body { overflow-y: auto }')
    mount(<>{above}{sections()}{below}</>)
    expect(await positions('B', 300)).toEqual([300])
  })

  it("doesn't scroll later for a press that has already been handled", async () => {
    let open!: (keys: string[]) => void
    function Controlled() {
      const [keys, setKeys] = useState(['b'])
      open = setKeys
      return sections({ expandedKeys: keys, onExpandedChange: setKeys })
    }
    mount(<>{above}<Controlled />{below}</>)
    header('B').focus()
    await press('{Enter}')
    expect(isOpen('B')).toBe(false)
    window.scrollTo({ top: 660, behavior: 'instant' })
    open(['b'])
    await settle()
    expect(isOpen('B')).toBe(true)
    expect(window.scrollY).toBe(660)
  })
})

describe('appearance', () => {
  const simple = (
    <RudiAccordion defaultExpandedKeys={['a']}>
      <RudiAccordion.Item id="a" title="A">Text</RudiAccordion.Item>
      <RudiAccordion.Item id="b" title="B">Text</RudiAccordion.Item>
    </RudiAccordion>
  )

  it.each([['light', 44], ['compressed', 24], ['roomy', 44], ['soft-dark', 44]])('makes the whole row the button (A16, %s)', (theme, min) => {
    document.documentElement.dataset.theme = theme
    mount(simple)
    const row = header('A').getBoundingClientRect()
    expect(row.height).toBeGreaterThanOrEqual(min)
    expect(row.width).toBe(document.querySelector('.rudi-accordion')!.getBoundingClientRect().width)
  })

  it('drops the hover background while the focus ring shows (A15)', async () => {
    await emulateMedia({ 'prefers-reduced-motion': 'reduce' })
    mount(simple)
    await click(header('B'))
    expect(getComputedStyle(header('B')).backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
    await press('{Shift>}{Tab}{/Shift}{Tab}')
    expect(document.activeElement).toBe(header('B'))
    expect(header('B').matches(':hover')).toBe(true)
    expect(getComputedStyle(header('B')).backgroundColor).toBe('rgba(0, 0, 0, 0)')
    expect(getComputedStyle(header('B')).outlineStyle).toBe('solid')
  })

  it('wraps a long title in a narrow container, at 200% text (A19)', () => {
    addStyle('html { font-size: 200% }')
    const { container } = mount(
      <div style={{ width: 320 }}>
        <RudiAccordion>
          <RudiAccordion.Item id="a" title="Internationalization and representative considerations">Text</RudiAccordion.Item>
        </RudiAccordion>
      </div>,
    )
    const box = container.firstElementChild!
    expect(box.scrollWidth).toBe(box.clientWidth)
    expect(container.querySelector('.rudi-accordion__icon')!.getBoundingClientRect().right).toBeLessThanOrEqual(box.getBoundingClientRect().right)
  })

  it('puts the chevron at the end of the row in either direction (A26)', () => {
    const { container } = mount(<><div dir="ltr">{simple}</div><div dir="rtl">{simple}</div></>)
    const isIconAfterTitle = [...container.querySelectorAll('[dir]')].map((side) => {
      const left = (selector: string) => side.querySelector(selector)!.getBoundingClientRect().left
      return left('.rudi-accordion__icon') > left('.rudi-accordion__title')
    })
    expect(isIconAfterTitle).toEqual([true, false])
  })

  it.each(themes)('keeps 3:1 contrast for the arrow and the focus ring in %s (A15, A17)', async (theme) => {
    if (theme !== 'default') document.documentElement.dataset.theme = theme
    addStyle('* { transition: none !important }')
    mount(simple)
    const page = getComputedStyle(document.documentElement).getPropertyValue('--rudi-color-background-surface')
    const card = getComputedStyle(document.documentElement).getPropertyValue('--rudi-component-card-bg')
    expect(page && card).not.toBe('')
    const arrow = () => getComputedStyle(header('B').querySelector('.rudi-accordion__icon')!).color
    await press('{Tab}')
    const ring = getComputedStyle(document.activeElement!).outlineColor
    for (const background of [page, card]) {
      expect(contrast(arrow(), background)).toBeGreaterThanOrEqual(3)
      expect(contrast(ring, background)).toBeGreaterThanOrEqual(3)
    }
    const { x, y } = centerOf(header('B'))
    await mouse.move(x, y)
    const hover = getComputedStyle(header('B')).backgroundColor
    expect(hover).not.toBe('rgba(0, 0, 0, 0)')
    expect(contrast(arrow(), hover)).toBeGreaterThanOrEqual(3)
  })

  it('moves nothing at load, and only the chevron after a key press', async () => {
    const transitions = recordTransitions()
    mount(simple)
    await settle()
    expect(transitions).toEqual([])
    header('B').focus()
    await press('{Enter}')
    expect(transitions).toEqual(['transform'])
  })

  it('moves nothing with reduced motion (A20)', async () => {
    await emulateMedia({ 'prefers-reduced-motion': 'reduce' })
    const transitions = recordTransitions()
    mount(simple)
    await click(header('B'))
    expect(isOpen('B')).toBe(true)
    expect(transitions).toEqual([])
  })

  it('ends in the right state after two quick presses', async () => {
    mount(simple)
    header('B').click()
    await nextFrame()
    header('B').click()
    await new Promise((resolve) => setTimeout(resolve, 250))
    expect(isOpen('B')).toBe(false)
    expect(getComputedStyle(header('B').querySelector('.rudi-accordion__icon')!).transform).toBe('none')
  })
})

it('keeps focus on a control outside the accordion that closes it', async () => {
  function CollapseAll() {
    const [keys, setKeys] = useState(['a'])
    return (
      <>
        <RudiButton onPress={() => setKeys([])}>Collapse all</RudiButton>
        <RudiAccordion expandedKeys={keys} onExpandedChange={setKeys}>
          <RudiAccordion.Item id="a" title="A">Text</RudiAccordion.Item>
        </RudiAccordion>
      </>
    )
  }
  const { container } = mount(<CollapseAll />)
  const button = container.querySelector('button')!
  button.focus()
  await press('{Enter}')
  expect(isOpen('A')).toBe(false)
  expect(document.activeElement).toBe(button)
})
