import { useState } from 'react'
import { I18nProvider } from 'react-aria'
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
  settle,
  themes,
  touchSwipe,
} from '@/test-browser'
import { RudiForm } from '../Form/Form'
import { RudiSlider } from './Slider'

const query = (selector: string) => document.querySelector<HTMLElement>(selector)!
const thumbs = () => [...document.querySelectorAll<HTMLElement>('.rudi-slider__thumb')]
const inputs = () => [...document.querySelectorAll<HTMLInputElement>('.rudi-slider__input')]
const values = () => inputs().map((input) => Number(input.value))
const top = (element: Element) => element.getBoundingClientRect().top

/** Drags a thumb by `dx` pixels. */
async function dragThumb(index: number, dx: number, onStep?: (x: number) => void) {
  const from = centerOf(thumbs()[index])
  await mouse.drag(from, { x: from.x + dx, y: from.y }, onStep)
}

const range = (defaultValue: [number, number], width = 400) => (
  <div style={{ width, padding: 20 }}>
    <RudiSlider label="Price" defaultValue={defaultValue} />
  </div>
)

describe('pointer', () => {
  it('moves the nearest thumb when the track is pressed, up to both ends of the rail (S10)', async () => {
    mount(range([20, 80]))
    const axis = query('.rudi-slider__axis').getBoundingClientRect()
    const rail = query('.rudi-slider__track').getBoundingClientRect()
    const y = axis.top + axis.height / 2
    await mouse.click(axis.left + axis.width * 0.4, y)
    expect(values()).toEqual([40, 80])
    await mouse.click(axis.left + axis.width * 0.7, y)
    expect(values()).toEqual([40, 70])
    await mouse.click(rail.left + 1, y)
    await mouse.click(rail.right - 1, y)
    expect(values()).toEqual([0, 100])
  })

  // Thumbs at the same value must both stay visible and draggable.
  it.each([
    { start: [50, 50], thumb: 0, dx: -40, moved: 'low' },
    { start: [50, 50], thumb: 1, dx: 40, moved: 'high' },
    { start: [100, 100], thumb: 0, dx: -200, moved: 'low' },
    { start: [0, 0], thumb: 1, dx: 200, moved: 'high' },
  ])('separates thumbs that share a value: $start, $moved thumb (S11, S12)', async ({ start, thumb, dx, moved }) => {
    mount(range(start as [number, number]))
    const [low, high] = thumbs().map((element) => element.getBoundingClientRect())
    expect(high.left).toBeGreaterThanOrEqual(low.right - 0.5)
    await dragThumb(thumb, dx)
    const [newLow, newHigh] = values()
    if (moved === 'low') {
      expect(newLow).toBeLessThan(start[0])
      expect(newHigh).toBe(start[1])
    } else {
      expect(newLow).toBe(start[0])
      expect(newHigh).toBeGreaterThan(start[1])
    }
  })

  it("doesn't change the value when a corner of a thumb is pressed (S13)", async () => {
    mount(range([20, 80]))
    for (const index of [0, 1]) {
      for (const [right, bottom] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
        const box = thumbs()[index].getBoundingClientRect()
        expect([box.width, box.height]).toEqual([24, 24])
        await mouse.click(right ? box.right - 1 : box.left + 1, bottom ? box.bottom - 1 : box.top + 1)
        expect(values(), `thumb ${index}, corner ${right},${bottom}`).toEqual([20, 80])
      }
    }
  })

  it('accepts a press over at least 24px of height (S13)', async () => {
    mount(range([20, 80]))
    const axis = query('.rudi-slider__axis').getBoundingClientRect()
    expect(axis.height).toBeGreaterThanOrEqual(24)
    await mouse.click(axis.left + axis.width / 2 - 20, axis.top + 1)
    expect(values()[0]).toBeGreaterThan(40)
  })

  it('follows the pointer without lag, and moves nothing else (S33)', async () => {
    mount(range([20, 80]))
    const gaps: number[] = []
    const transitions = recordTransitions()
    await dragThumb(0, 150, (x) => {
      gaps.push(Math.abs(centerOf(thumbs()[0]).x - x))
    })
    expect(Math.max(...gaps)).toBeLessThan(6)
    await press('{ArrowRight}')
    expect(transitions).toEqual([])
    expect(document.getAnimations()).toEqual([])
  })

  it('shows the pressed color while the mouse holds a thumb', async () => {
    addStyle('.probe { background-color: var(--rudi-component-slider-thumb-pressed-bg) }')
    const { container } = mount(<>{range([20, 80])}<div className="probe" /></>)
    const color = () => getComputedStyle(thumbs()[0]).backgroundColor
    const { x, y } = centerOf(thumbs()[0])
    await mouse.move(x, y)
    const hover = color()
    await mouse.down(x, y)
    await settle()
    const pressed = color()
    await mouse.up(x, y)
    expect(pressed).toBe(getComputedStyle(container.querySelector('.probe')!).backgroundColor)
    expect(pressed).not.toBe(hover)
  })

  it('ignores the pointer and leaves the tab order while disabled (S23)', async () => {
    mount(<RudiSlider label="Volume" defaultValue={50} isDisabled />)
    const axis = query('.rudi-slider__axis').getBoundingClientRect()
    await mouse.click(axis.left + 20, axis.top + 12)
    await dragThumb(0, 100)
    expect(values()).toEqual([50])
    await press('{Tab}')
    expect(document.activeElement).not.toBe(inputs()[0])
  })
})

describe('keyboard', () => {
  it('moves by a step, by about 10%, and to each end (S7, S9)', async () => {
    mount(range([20, 80]))
    await press('{Tab}')
    expect(document.activeElement).toBe(inputs()[0])
    const seen: number[] = []
    for (const key of ['ArrowRight', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'PageUp', 'PageDown', 'End', 'Home']) {
      await press(`{${key}}`)
      seen.push(values()[0])
    }
    // End stops at the high thumb's value (S8).
    expect(seen).toEqual([21, 22, 21, 20, 30, 20, 80, 0])
    await press('{Tab}')
    expect(document.activeElement).toBe(inputs()[1])
  })

  it('mirrors in a right-to-left locale, where Left increases the value (S25)', async () => {
    mount(
      <I18nProvider locale="ar-EG">
        <div style={{ width: 400 }}><RudiSlider label="Volume" defaultValue={20} /></div>
      </I18nProvider>,
    )
    const track = query('.rudi-slider__track').getBoundingClientRect()
    expect(centerOf(thumbs()[0]).x).toBeGreaterThan(track.left + track.width / 2)
    inputs()[0].focus()
    await press('{ArrowLeft}')
    expect(values()).toEqual([21])
    await dragThumb(0, -100)
    expect(values()[0]).toBeGreaterThan(40)
  })

  it('focuses the first thumb from a RudiForm error', async () => {
    mount(
      <RudiForm errors={[{ message: 'Raise the price.', fieldId: 'price' }]}>
        <RudiSlider id="price" label="Price" defaultValue={[20, 80]} />
      </RudiForm>,
    )
    await click(query('.rudi-form a'))
    expect(document.activeElement).toBe(inputs()[0])
  })
})

describe('focus ring', () => {
  it('shows for the keyboard only, on the thumb that has focus (S17)', async () => {
    mount(range([20, 80]))
    await click(thumbs()[0])
    expect(getComputedStyle(thumbs()[0]).outlineStyle).toBe('none')
    await press('{ArrowRight}')
    expect(getComputedStyle(thumbs()[0]).outlineStyle).toBe('solid')
    expect(getComputedStyle(thumbs()[1]).outlineStyle).toBe('none')
  })

  it('draws the focused thumb on top (S18)', async () => {
    mount(range([50, 50]))
    for (const index of [0, 1]) {
      inputs()[index].focus()
      await settle()
      const [own, other] = [thumbs()[index], thumbs()[1 - index]].map((thumb) => Number(getComputedStyle(thumb).zIndex))
      expect(own).toBeGreaterThan(other)
    }
  })
})

describe('forced colors (S19)', () => {
  /** The color a system color keyword resolves to. */
  const systemColor = (name: string) => {
    const probe = document.body.appendChild(document.createElement('div'))
    probe.style.cssText = `forced-color-adjust: none; background-color: ${name}`
    const color = getComputedStyle(probe).backgroundColor
    probe.remove()
    return color
  }

  it('keeps the fill, rail and thumbs visible', async () => {
    await emulateMedia({ 'forced-colors': 'active' })
    mount(range([20, 80]))
    const canvas = systemColor('Canvas')
    const fill = getComputedStyle(query('.rudi-slider__fill')).backgroundColor
    expect(fill).toBe(systemColor('Highlight'))
    expect(fill).not.toBe(canvas)
    expect(getComputedStyle(query('.rudi-slider__axis'), '::before').borderTopColor).not.toBe(canvas)
    expect(getComputedStyle(thumbs()[0]).borderTopColor).not.toBe(canvas)
  })

  it('uses the system color for the fill of an invalid slider', async () => {
    await emulateMedia({ 'forced-colors': 'active' })
    mount(<RudiSlider label="Price" defaultValue={[20, 80]} errorMessage="Pick a wider range." />)
    expect(getComputedStyle(query('.rudi-slider__fill')).backgroundColor).toBe(systemColor('Highlight'))
  })

  it.each([undefined, 'Pick a wider range.'])('grays out a disabled slider, error: %s', async (errorMessage) => {
    await emulateMedia({ 'forced-colors': 'active' })
    mount(<RudiSlider label="Volume" defaultValue={50} isDisabled errorMessage={errorMessage} />)
    const gray = systemColor('GrayText')
    expect(getComputedStyle(query('.rudi-slider__fill')).backgroundColor).toBe(gray)
    expect(getComputedStyle(query('.rudi-slider__axis'), '::before').borderTopColor).toBe(gray)
    expect(getComputedStyle(thumbs()[0]).borderTopColor).toBe(gray)
  })
})

describe.each(themes)('contrast in %s', (theme) => {
  it.each([undefined, 'Pick a wider range.'])('is 3:1 for the thumb, rail, fill and focus ring (S14 to S17), error: %s', async (errorMessage) => {
    if (theme !== 'default') document.documentElement.dataset.theme = theme
    mount(<div style={{ width: 400 }}><RudiSlider label="Price" defaultValue={[20, 80]} errorMessage={errorMessage} /></div>)
    const thumb = thumbs()[0]
    // The thumb's border and the ring's shadow are the only colors the thumb and the ring touch.
    const gap = () => getComputedStyle(thumb).borderTopColor
    const color = () => getComputedStyle(thumb).backgroundColor
    const rail = getComputedStyle(query('.rudi-slider__axis'), '::before')
    const root = getComputedStyle(document.documentElement)
    const card = root.getPropertyValue('--rudi-component-card-bg')
    expect(card).not.toBe('')

    expect(gap()).toBe(rail.backgroundColor)
    expect(contrast(color(), gap())).toBeGreaterThanOrEqual(3)
    expect(contrast(rail.borderTopColor, gap())).toBeGreaterThanOrEqual(3)
    expect(contrast(rail.borderTopColor, card)).toBeGreaterThanOrEqual(3)
    expect(contrast(getComputedStyle(query('.rudi-slider__fill')).backgroundColor, rail.backgroundColor)).toBeGreaterThanOrEqual(3)

    await press('{Tab}')
    expect(getComputedStyle(thumb).outlineStyle).toBe('solid')
    expect(getComputedStyle(thumb).boxShadow).toContain(gap())
    expect(contrast(getComputedStyle(thumb).outlineColor, gap())).toBeGreaterThanOrEqual(3)

    const { x, y } = centerOf(thumb)
    await mouse.move(x, y)
    expect(contrast(color(), gap())).toBeGreaterThanOrEqual(3)
    await mouse.drag({ x, y }, { x: x + 20, y }, () => {
      expect(thumb.className).toContain('--dragging')
      expect(contrast(color(), gap())).toBeGreaterThanOrEqual(3)
    })
  })
})

describe('layout', () => {
  it('fits in 320px at 200% text, with a thumb at each end (S26)', () => {
    addStyle('html { font-size: 200% }')
    mount(
      <div data-box style={{ width: 320, overflow: 'auto' }}>
        <RudiSlider
          label="Representative price per night"
          defaultValue={[0, 10000]}
          maxValue={10000}
          formatOptions={{ style: 'currency', currency: 'USD' }}
        />
      </div>,
    )
    const box = query('[data-box]')
    expect(box.scrollWidth).toBe(box.clientWidth)
  })

  // Behavior rule 8: the value reserves space for its longest text, so the track stays under the pointer.
  describe('keeps the track in place while the value changes', () => {
    const dollars = { style: 'currency', currency: 'USD', maximumFractionDigits: 0 } as const
    const price = (
      <div style={{ width: 180, fontFamily: 'sans-serif' }}>
        <RudiSlider label="Price per night" defaultValue={[0, 100]} maxValue={10000} step={100} formatOptions={dollars} />
      </div>
    )
    const layout = () => [top(query('.rudi-slider__axis')), query('.rudi-slider').getBoundingClientRect().height]

    it('with the End key', async () => {
      mount(price)
      const before = layout()
      inputs()[1].focus()
      await press('{End}')
      expect(query('.rudi-slider__value').textContent).toBe('$0 – $10,000')
      expect(layout()).toEqual(before)
    })

    it('during a drag', async () => {
      mount(price)
      const before = layout()
      const seen: number[][] = []
      await dragThumb(1, 200, () => seen.push(layout()))
      expect(values()).toEqual([0, 10000])
      for (const each of seen) expect(each).toEqual(before)
    })

    it.each([
      ['a long label', { label: 'Representative price per night including fees' }, ''],
      ['long custom text', { formatValue: (n: number) => (n === 5000 ? 'Around the middle of the range' : `Level ${n}`), step: 1000 }, ''],
      ['200% text', {}, 'html { font-size: 200% }'],
      ['a right-to-left page', {}, 'html { direction: rtl }'],
    ])('across every value, with %s', async (_name, props, css) => {
      if (css) addStyle(css)
      let set!: (value: [number, number]) => void
      function Controlled() {
        const [value, setValue] = useState<[number, number]>([0, 0])
        set = setValue
        return (
          <div style={{ width: 240 }}>
            <RudiSlider label="Price" maxValue={10000} step={100} formatOptions={dollars} {...props} value={value} onChange={setValue} />
          </div>
        )
      }
      mount(<Controlled />)
      const before = layout()
      for (let n = 0; n <= 10000; n += 1000) {
        for (const value of [[0, n], [n, n], [n, 10000]] as [number, number][]) {
          set(value)
          await nextFrame()
          expect(layout(), String(value)).toEqual(before)
        }
      }
    })
  })
})

describe('callbacks (S28)', () => {
  function mountWithSpies() {
    const onChange = vi.fn()
    const onChangeEnd = vi.fn()
    mount(<div style={{ width: 400 }}><RudiSlider label="Volume" defaultValue={20} onChange={onChange} onChangeEnd={onChangeEnd} /></div>)
    return { onChange, onChangeEnd }
  }

  it('reports each change, and the final value once, during a drag', async () => {
    const { onChange, onChangeEnd } = mountWithSpies()
    await dragThumb(0, 100)
    expect(onChange.mock.calls.length).toBeGreaterThan(5)
    expect(onChangeEnd.mock.calls).toEqual([[values()[0]]])
  })

  it('reports the final value once for each key and each track press', async () => {
    const { onChangeEnd } = mountWithSpies()
    inputs()[0].focus()
    for (const [key, value] of [['ArrowRight', 21], ['PageUp', 31], ['End', 100], ['Home', 0]] as const) {
      onChangeEnd.mockClear()
      await press(`{${key}}`)
      expect(onChangeEnd.mock.calls, key).toEqual([[value]])
    }
    onChangeEnd.mockClear()
    const axis = query('.rudi-slider__axis').getBoundingClientRect()
    await mouse.click(axis.left + axis.width / 2, axis.top + axis.height / 2)
    expect(onChangeEnd.mock.calls).toEqual([[50]])
  })
})

describe('touch', () => {
  /** Swipes up from the middle of an element and returns how far the page scrolled. */
  async function swipe(selector = '.rudi-slider__axis') {
    window.scrollTo({ top: 0, behavior: 'instant' })
    const { x, y } = centerOf(query(selector))
    await touchSwipe({ x, y }, { x, y: y - 150 })
    return window.scrollY
  }
  const page = (isDisabled: boolean) => (
    <div style={{ paddingBlock: '300px 3000px' }}><p className="beside">Text</p><RudiSlider label="Volume" defaultValue={50} isDisabled={isDisabled} /></div>
  )

  it('scrolls the page from a disabled slider, and not from an enabled one', async () => {
    const { rerender } = mount(page(false))
    // Shows that a swipe scrolls at all, or the next line would prove nothing.
    expect(await swipe('.beside')).toBeGreaterThan(50)
    expect(await swipe()).toBe(0)
    rerender(page(true))
    expect(await swipe()).toBeGreaterThan(50)
  })
})
