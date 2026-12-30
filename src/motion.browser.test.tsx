// What moves, and what keeps still for people who ask for less motion. Each "still" check has a
// control that sees the movement with the preference off.
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  addStyle,
  can,
  centerOf,
  click,
  emulateMedia,
  mount,
  mouse,
  nextFrame,
  press,
  recordTransitions,
  settle,
} from './test-browser'
import { RudiButton } from './components/Button/Button'
import { RudiCircularProgress } from './components/CircularProgress/CircularProgress'
import { RudiDot } from './components/Dot/Dot'
import { RudiKanbanBoard, type RudiKanbanColumnData } from './components/Kanban/KanbanBoard'
import { RudiKanbanCard } from './components/Kanban/KanbanCard'
import { RudiProgressBar } from './components/ProgressBar/ProgressBar'
import { RudiSwitch } from './components/Switch/Switch'

const reduceMotion = () => emulateMedia({ 'prefers-reduced-motion': 'reduce' })

afterEach(() => {
  vi.restoreAllMocks()
})

describe('RudiSwitch', () => {
  async function toggle() {
    mount(<RudiSwitch aria-label="Alerts" />)
    await settle()
    const transitions = recordTransitions()
    await click(document.querySelector('.rudi-switch__track')!)
    expect(document.querySelector('input')!.checked).toBe(true)
    return transitions
  }

  it('slides its thumb and fades its track', async () => {
    expect(await toggle()).toEqual(expect.arrayContaining(['transform', 'background-color']))
  })

  it('moves its thumb at once when motion is reduced, and still fades its track', async () => {
    await reduceMotion()
    const transitions = await toggle()
    expect(transitions).not.toContain('transform')
    expect(transitions).toContain('background-color')
  })
})

describe.each([
  ['RudiProgressBar', 'width', (value: number) => <RudiProgressBar label="Storage" value={value} />],
  ['RudiCircularProgress', 'stroke-dashoffset', (value: number) => <RudiCircularProgress label="Storage" value={value} />],
])('%s', (_name, property, render) => {
  async function raise() {
    const { rerender } = mount(<div style={{ width: 300 }}>{render(20)}</div>)
    await settle()
    const transitions = recordTransitions()
    rerender(<div style={{ width: 300 }}>{render(80)}</div>)
    await settle()
    return transitions
  }

  it('grows to a new value', async () => {
    expect(await raise()).toContain(property)
  })

  it('takes a new value at once when motion is reduced', async () => {
    await reduceMotion()
    expect(await raise()).not.toContain(property)
  })
})

describe('a loading RudiButton', () => {
  async function spinner() {
    mount(<RudiButton isLoading>Save</RudiButton>)
    await settle()
    const element = document.querySelector<HTMLElement>('.rudi-button__spinner')!
    const [animation, ...others] = element.getAnimations()
    expect(others).toHaveLength(0)
    const effect = animation.effect as KeyframeEffect
    return { element, timing: effect.getTiming(), keyframes: effect.getKeyframes() }
  }

  it('spins', async () => {
    const { keyframes, timing } = await spinner()
    expect(keyframes.some((keyframe) => 'transform' in keyframe)).toBe(true)
    expect(timing.iterations).toBe(Infinity)
  })

  async function expectFade() {
    const { element, keyframes, timing } = await spinner()
    expect(keyframes.some((keyframe) => 'transform' in keyframe)).toBe(false)
    expect(keyframes.map((keyframe) => Number(keyframe.opacity))).toEqual([1, 0.75, 1])
    expect(timing).toMatchObject({ duration: 2000, iterations: Infinity })
    return element
  }

  it('fades its ring instead of spinning when motion is reduced', async () => {
    await reduceMotion()
    await expectFade()
  })

  it.skipIf(!can.forceColors)('fades it in a contrast theme too, and keeps the gap in the ring', async () => {
    await emulateMedia({ 'prefers-reduced-motion': 'reduce', 'forced-colors': 'active' })
    const style = getComputedStyle(await expectFade())
    expect(style.borderRightColor).toBe('rgba(0, 0, 0, 0)')
    expect(style.borderLeftColor).not.toBe('rgba(0, 0, 0, 0)')
  })
})

describe('a pulsing RudiDot', () => {
  async function halo() {
    mount(<RudiDot pulse label="Live" />)
    await settle()
    const dot = document.querySelector('.rudi-dot')!
    const animations = document.getAnimations().filter((animation) => (animation.effect as KeyframeEffect).target === dot)
    return { dot, animations }
  }

  /** How long the whole pulse takes, in milliseconds. */
  const total = ([animation]: Animation[]) => Number(animation.effect!.getComputedTiming().endTime)

  it('pulses twice, then rests out of sight', async () => {
    const { dot, animations } = await halo()
    expect(animations).toHaveLength(1)
    expect(animations[0].effect!.getComputedTiming().iterations).toBe(2)
    expect(total(animations)).toBe(3600)
    animations[0].finish()
    expect(getComputedStyle(dot, '::after').opacity).toBe('0')
  })

  // WCAG 2.2.2: motion that starts by itself stops within five seconds, however slow the pulse is made.
  it('never takes more than five seconds', async () => {
    addStyle('.rudi-dot--pulse { --_rudi-dot-pulse-duration: 30s; }')
    const { animations } = await halo()
    expect(total(animations)).toBe(5000)
  })

  it('keeps still when motion is reduced', async () => {
    await reduceMotion()
    const { dot, animations } = await halo()
    expect(animations).toHaveLength(0)
    expect(getComputedStyle(dot, '::after').opacity).toBe('0')
  })
})

describe('RudiKanbanBoard', () => {
  const start: RudiKanbanColumnData[] = [
    { id: 'todo', title: 'To do', items: [{ id: 'A' }, { id: 'B' }, { id: 'C' }] },
    { id: 'doing', title: 'Doing', items: [{ id: 'D' }] },
    { id: 'done', title: 'Done', items: [{ id: 'E' }] },
  ]

  function Board() {
    const [columns, setColumns] = useState(start)
    return (
      <RudiKanbanBoard
        columns={columns}
        onCardMove={({ cardId, toColumnId, toIndex }) =>
          setColumns((current) => {
            const card = current.flatMap((column) => column.items).find((item) => item.id === cardId)!
            return current.map((column) => {
              const items = column.items.filter((item) => item.id !== cardId)
              if (column.id === toColumnId) items.splice(toIndex, 0, card)
              return { ...column, items }
            })
          })
        }
        renderCard={(item) => (
          <RudiKanbanCard key={item.id} id={item.id} label={item.id}>
            Card {item.id}
          </RudiKanbanCard>
        )}
      />
    )
  }

  const handle = (id: string) => document.querySelector<HTMLElement>(`[aria-label="Move ${id}"]`)!

  /** Long enough for a card to slide into its slot and dnd-kit to measure it again. */
  async function moved() {
    for (let i = 0; i < 20; i++) await nextFrame()
  }

  async function board(width = 900) {
    mount(
      <div style={{ width }}>
        <Board />
      </div>,
    )
    await settle()
  }

  /** Picks up card A with the keyboard, moves it down a place and drops it. */
  async function moveDown() {
    await board()
    const transitions = recordTransitions()
    handle('A').focus()
    for (const key of [' ', '{ArrowDown}', ' ']) {
      await press(key)
      await moved()
    }
    return transitions
  }

  it('slides cards and the dragged copy between places', async () => {
    expect(await moveDown()).toContain('transform')
  })

  it('moves them at once when motion is reduced', async () => {
    await reduceMotion()
    expect(await moveDown()).not.toContain('transform')
  })

  /** Drops card A part of the way to the next place and lists the Web Animations that follow. */
  async function drop() {
    await board()
    const animate = vi.spyOn(Element.prototype, 'animate')
    const from = centerOf(handle('A'))
    await mouse.drag(from, { x: from.x + 60, y: from.y + 30 })
    await moved()
    return animate.mock.calls
  }

  it('glides a dropped card into its place', async () => {
    expect(await drop()).not.toHaveLength(0)
  })

  it('puts it there at once when motion is reduced', async () => {
    await reduceMotion()
    expect(await drop()).toHaveLength(0)
  })

  /** Carries a card across a board too narrow to show every column, and lists how it was scrolled. */
  async function carryAcross() {
    await board(320)
    const behaviors: (ScrollBehavior | undefined)[] = []
    const scroller = document.querySelector('.rudi-kanban')!
    for (const method of ['scrollTo', 'scrollBy'] as const) {
      const original = Element.prototype[method] as (options: ScrollToOptions) => void
      vi.spyOn(scroller, method).mockImplementation(function (this: Element, options?: ScrollToOptions | number) {
        behaviors.push((options as ScrollToOptions).behavior)
        original.call(this, options as ScrollToOptions)
      })
    }
    handle('A').focus()
    for (const key of [' ', '{ArrowRight}', '{ArrowRight}']) {
      await press(key)
      await moved()
    }
    await press('{Escape}')
    expect(behaviors).not.toHaveLength(0)
    return behaviors
  }

  it('scrolls smoothly to follow a card moved with the keyboard', async () => {
    expect(await carryAcross()).toContain('smooth')
  })

  it('jumps there when motion is reduced', async () => {
    await reduceMotion()
    expect(new Set(await carryAcross())).toEqual(new Set(['instant']))
  })
})
