// What the board says while a card moves, and whether it's true. The announcements depend on where
// things are on screen, so jsdom can't check them.
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { centerOf, mount, mouse, nextFrame, press, settle } from '@/test-browser'
import { RudiKanbanBoard, type RudiKanbanColumnData } from './KanbanBoard'
import { RudiKanbanCard } from './KanbanCard'

const start: RudiKanbanColumnData[] = [
  { id: 'todo', title: 'To do', items: [{ id: 'A' }, { id: 'B' }, { id: 'C' }] },
  { id: 'doing', title: 'Doing', items: [{ id: 'D' }, { id: 'E' }] },
  { id: 'done', title: 'Done', items: [] },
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
      getCardLabel={(item) => `Card ${item.id}`}
      renderCard={(item) => (
        <RudiKanbanCard key={item.id} id={item.id} label={`Card ${item.id}`}>Card {item.id}</RudiKanbanCard>
      )}
    />
  )
}

/** Mounts the board and records everything its live region says, in order. */
async function setup() {
  mount(<Board />)
  await settle()
  const region = document.querySelector('.rudi-kanban__status')!
  const said: string[] = []
  new MutationObserver(() => {
    const text = region.textContent!.trim()
    if (text && text !== said.at(-1)) said.push(text)
  }).observe(region, { childList: true, characterData: true, subtree: true })
  return said
}

const handle = (id: string) => document.querySelector<HTMLElement>(`[aria-label="Move Card ${id}"]`)!

/** Where a card really is: "To do, position 2 of 3". */
function placeOf(id: string) {
  const column = handle(id).closest('[role="region"]')!
  const handles = [...column.querySelectorAll('[aria-label^="Move Card"]')]
  return `${column.getAttribute('aria-label')}, position ${handles.indexOf(handle(id)) + 1} of ${handles.length}`
}

/** Long enough for a card to slide into its slot and dnd-kit to measure it again. */
async function moved() {
  for (let i = 0; i < 20; i++) await nextFrame()
}

describe('with the keyboard', () => {
  async function drive(id: string, ...keys: string[]) {
    const said = await setup()
    handle(id).focus()
    for (const key of [' ', ...keys, ' ']) {
      await press(key)
      await moved()
    }
    return said
  }

  it('says the card was picked up, and from where', async () => {
    const said = await drive('B')
    expect(said).toEqual(['Picked up Card B from To do, position 2 of 3.', 'Dropped Card B in To do, position 2 of 3.'])
  })

  it('says each new position when a card moves down', async () => {
    const said = await drive('A', '{ArrowDown}', '{ArrowDown}')
    expect(said).toEqual([
      'Picked up Card A from To do, position 1 of 3.',
      'Card A is over To do, position 2 of 3.',
      'Card A is over To do, position 3 of 3.',
      'Dropped Card A in To do, position 3 of 3.',
    ])
    expect(placeOf('A')).toBe('To do, position 3 of 3')
  })

  it('says each new position when a card moves up', async () => {
    const said = await drive('C', '{ArrowUp}', '{ArrowUp}')
    expect(said).toEqual([
      'Picked up Card C from To do, position 3 of 3.',
      'Card C is over To do, position 2 of 3.',
      'Card C is over To do, position 1 of 3.',
      'Dropped Card C in To do, position 1 of 3.',
    ])
    expect(placeOf('C')).toBe('To do, position 1 of 3')
  })

  it.each(['A', 'B', 'C'])('is right when card %s moves to another column, then within it', async (id) => {
    const said = await drive(id, '{ArrowRight}', '{ArrowDown}')
    expect(said.at(-1)).toBe(`Dropped Card ${id} in ${placeOf(id)}.`)
    expect(placeOf(id)).toMatch(/^Doing/)
    expect(said.at(-2)).toBe(`Card ${id} is over ${placeOf(id)}.`)
  })

  it('is right in an empty column', async () => {
    const said = await drive('D', '{ArrowRight}')
    expect(said).toEqual([
      'Picked up Card D from Doing, position 1 of 2.',
      'Card D is over Done, position 1 of 1.',
      'Dropped Card D in Done, position 1 of 1.',
    ])
    expect(placeOf('D')).toBe('Done, position 1 of 1')
  })

  it('says nothing moved after Escape', async () => {
    const said = await setup()
    handle('A').focus()
    for (const key of [' ', '{ArrowDown}', '{Escape}']) {
      await press(key)
      await moved()
    }
    expect(said.at(-1)).toBe('Cancelled. Card A was not moved.')
    expect(placeOf('A')).toBe('To do, position 1 of 3')
  })
})

describe('with a mouse', () => {
  it.each([
    ['down one', 'A', 'B', 'To do, position 2 of 3'],
    ['down two', 'A', 'C', 'To do, position 3 of 3'],
    ['up one', 'C', 'B', 'To do, position 2 of 3'],
    ['up two', 'C', 'A', 'To do, position 1 of 3'],
    ['to the top of another column', 'B', 'D', undefined],
    ['to the end of another column', 'B', 'E', undefined],
  ])('is right when a card moves %s', async (_way, id, target, expected) => {
    const said = await setup()
    await mouse.drag(centerOf(handle(id)), centerOf(handle(target)))
    await moved()
    const place = placeOf(id)
    if (expected) expect(place).toBe(expected)
    else expect(place).toMatch(/^Doing/)
    expect(said[0]).toMatch(/^Picked up/)
    expect(said.slice(-2)).toEqual([`Card ${id} is over ${place}.`, `Dropped Card ${id} in ${place}.`])
    // One message per place the card passes, at most.
    expect(new Set(said).size).toBe(said.length)
  })
})
