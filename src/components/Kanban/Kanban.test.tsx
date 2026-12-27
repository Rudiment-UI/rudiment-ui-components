import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { describe, it, expect, vi } from 'vitest'
import { RudiKanbanBoard } from './KanbanBoard'
import { RudiKanbanCard } from './KanbanCard'
import { KanbanOverlayContext } from './KanbanOverlayContext'

const sampleColumns = [
  {
    id: 'todo',
    title: 'To Do',
    items: [
      { id: 'card-1', title: 'Design homepage' },
      { id: 'card-2', title: 'Fix login bug' },
    ],
  },
  {
    id: 'in-progress',
    title: 'In Progress',
    items: [{ id: 'card-3', title: 'Build API' }],
  },
  {
    id: 'done',
    title: 'Done',
    items: [],
  },
]

const renderCard = (item: { id: string; [key: string]: unknown }) => (
  <RudiKanbanCard key={item.id} id={item.id}>
    <span>{String(item.title)}</span>
  </RudiKanbanCard>
)

describe('KanbanBoard', () => {
  it('renders all columns', () => {
    render(
      <RudiKanbanBoard
        columns={sampleColumns}
        onCardMove={vi.fn()}
        renderCard={renderCard}
      />,
    )
    expect(screen.getByRole('region', { name: 'To Do' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'In Progress' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Done' })).toBeInTheDocument()
  })

  it('renders all cards', () => {
    render(
      <RudiKanbanBoard
        columns={sampleColumns}
        onCardMove={vi.fn()}
        renderCard={renderCard}
      />,
    )
    expect(screen.getByText('Design homepage')).toBeInTheDocument()
    expect(screen.getByText('Fix login bug')).toBeInTheDocument()
    expect(screen.getByText('Build API')).toBeInTheDocument()
  })

  it('displays column item counts', () => {
    render(
      <RudiKanbanBoard
        columns={sampleColumns}
        onCardMove={vi.fn()}
        renderCard={renderCard}
      />,
    )
    expect(screen.getByText('2')).toBeInTheDocument()
    expect(screen.getByText('1')).toBeInTheDocument()
    expect(screen.getByText('0')).toBeInTheDocument()
  })

  it('renders drag handles with accessible labels', () => {
    render(
      <RudiKanbanBoard
        columns={sampleColumns}
        onCardMove={vi.fn()}
        renderCard={renderCard}
      />,
    )
    const handles = screen.getAllByRole('button', { name: /^Move card-/ })
    expect(handles).toHaveLength(3)
  })

  it('applies rudi-kanban class', () => {
    const { container } = render(
      <RudiKanbanBoard
        columns={sampleColumns}
        onCardMove={vi.fn()}
        renderCard={renderCard}
      />,
    )
    expect(container.querySelector('.rudi-kanban')).toBeInTheDocument()
  })

  it('merges custom className', () => {
    const { container } = render(
      <RudiKanbanBoard
        columns={sampleColumns}
        onCardMove={vi.fn()}
        renderCard={renderCard}
        className="my-board"
      />,
    )
    const board = container.querySelector('.rudi-kanban')
    expect(board).toHaveClass('my-board')
  })

  it('has live regions for announcements', () => {
    render(
      <RudiKanbanBoard
        columns={sampleColumns}
        onCardMove={vi.fn()}
        renderCard={renderCard}
      />,
    )
    const statusRegions = screen.getAllByRole('status')
    expect(statusRegions.length).toBeGreaterThanOrEqual(1)
  })

  it('has no accessibility violations', async () => {
    const { container } = render(
      <RudiKanbanBoard
        columns={sampleColumns}
        onCardMove={vi.fn()}
        renderCard={renderCard}
      />,
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  it('names handles and announcements with the card label', async () => {
    const user = userEvent.setup()
    render(
      <RudiKanbanBoard
        columns={sampleColumns}
        onCardMove={vi.fn()}
        getCardLabel={(item) => String(item.title)}
        renderCard={(item) => (
          <RudiKanbanCard key={item.id} id={item.id} label={String(item.title)}>
            <span>{String(item.title)}</span>
          </RudiKanbanCard>
        )}
      />,
    )
    const handle = screen.getByRole('button', { name: 'Move Design homepage' })
    handle.focus()
    await user.keyboard(' ')
    expect(await screen.findByText('Picked up Design homepage from To Do, position 1 of 2.')).toBeInTheDocument()
    // dnd-kit reports the starting place next. Saying it would cut off the pick-up message.
    await new Promise((resolve) => setTimeout(resolve, 100))
    expect(screen.getByText('Picked up Design homepage from To Do, position 1 of 2.')).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(await screen.findByText('Cancelled. Design homepage was not moved.')).toBeInTheDocument()
  })
})

describe('KanbanBoard drag overlay', () => {
  it('renders one exposed, un-nested card while a keyboard drag is active', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <RudiKanbanBoard
        columns={sampleColumns}
        onCardMove={vi.fn()}
        renderCard={(item) => (
          <RudiKanbanCard key={item.id} id={item.id} label={String(item.title)}>
            {String(item.title)}
          </RudiKanbanCard>
        )}
      />,
    )
    const handle = screen.getByRole('button', { name: 'Move Design homepage' })
    handle.focus()
    await user.keyboard(' ')

    const overlay = container.ownerDocument.querySelector('.rudi-kanban__card--overlay')
    expect(overlay).not.toBeNull()
    expect(overlay).toHaveAttribute('aria-hidden', 'true')
    // Only the original handle is exposed to assistive tech.
    expect(screen.getAllByRole('button', { name: 'Move Design homepage' })).toHaveLength(1)
    expect(
      container.ownerDocument.querySelector('.rudi-kanban__card .rudi-kanban__card'),
    ).toBeNull()
    expect(overlay!.querySelector('button')).toHaveAttribute('tabindex', '-1')
  })

  it('renders a static, hidden card inside the overlay context without dnd hooks', async () => {
    const { container } = render(
      <KanbanOverlayContext.Provider value>
        <RudiKanbanCard id="x" label="X">
          Body
        </RudiKanbanCard>
      </KanbanOverlayContext.Provider>,
    )
    const card = container.querySelector('.rudi-kanban__card')!
    expect(card).toHaveClass('rudi-kanban__card--overlay')
    expect(card).toHaveAttribute('aria-hidden', 'true')
    expect(card.querySelector('button')).not.toHaveAttribute('aria-roledescription')
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('KanbanBoard drag feedback', () => {
  const startKeyboardDrag = async () => {
    const user = userEvent.setup()
    const result = render(
      <RudiKanbanBoard
        columns={sampleColumns}
        onCardMove={vi.fn()}
        renderCard={(item) => (
          <RudiKanbanCard key={item.id} id={item.id} label={String(item.title)}>
            {String(item.title)}
          </RudiKanbanCard>
        )}
      />,
    )
    screen.getByRole('button', { name: 'Move Design homepage' }).focus()
    await user.keyboard(' ')
    return { user, ...result }
  }

  it('portals the drag overlay to <body>, outside any transformed ancestor', async () => {
    const { container } = await startKeyboardDrag()
    const overlay = document.querySelector('.rudi-kanban__card--overlay')!
    expect(container.contains(overlay)).toBe(false)
    expect(overlay.closest('.rudi-kanban')).toBeNull()
  })

  it('marks the dragged card as the drop slot and highlights its column', async () => {
    const { user } = await startKeyboardDrag()
    const slot = document.querySelector('.rudi-kanban__card--dragging')!
    expect(slot).not.toBeNull()
    expect(slot.closest('.rudi-kanban__column')).toHaveClass('rudi-kanban__column--over')
    expect(screen.getByRole('region', { name: 'In Progress' })).not.toHaveClass('rudi-kanban__column--over')
    await user.keyboard('{Escape}')
    expect(document.querySelector('.rudi-kanban__card--dragging')).toBeNull()
    expect(document.querySelector('.rudi-kanban__column--over')).toBeNull()
  })
})

describe('KanbanCard onPress', () => {
  const renderBoard = (onPress?: () => void, label?: string, content: React.ReactNode = 'Design homepage') =>
    render(
      <RudiKanbanBoard
        columns={[{ id: 'todo', title: 'To Do', items: [{ id: 'card-1' }] }]}
        onCardMove={vi.fn()}
        renderCard={(item) => (
          <RudiKanbanCard key={item.id} id={item.id} label={label} onPress={onPress}>
            {content}
          </RudiKanbanCard>
        )}
      />,
    )

  it('adds no button without onPress', () => {
    renderBoard()
    expect(screen.getAllByRole('button')).toHaveLength(1)
  })

  it('opens the card by pointer and keyboard, named by its label', async () => {
    const user = userEvent.setup()
    const onPress = vi.fn()
    const { container } = renderBoard(onPress, 'Homepage')
    const open = screen.getByRole('button', { name: 'Homepage' })
    await user.click(open)
    open.focus()
    await user.keyboard('{Enter}')
    expect(onPress).toHaveBeenCalledTimes(2)
    expect(await axe(container)).toHaveNoViolations()
  })

  it('is named by the card content without a label', () => {
    renderBoard(vi.fn())
    expect(screen.getByRole('button', { name: 'Design homepage' })).toBeInTheDocument()
  })

  it('does not fire from the drag handle or from controls in the card', async () => {
    const user = userEvent.setup()
    const onPress = vi.fn()
    const onInner = vi.fn()
    renderBoard(onPress, 'Homepage', <button onClick={onInner}>Assign</button>)
    await user.click(screen.getByRole('button', { name: 'Assign' }))
    screen.getByRole('button', { name: 'Move Homepage' }).focus()
    await user.keyboard(' ')
    await user.keyboard('{Escape}')
    expect(onInner).toHaveBeenCalledTimes(1)
    expect(onPress).not.toHaveBeenCalled()
  })
})

describe('KanbanCard handleVisibility="focus"', () => {
  const drag = (target: Element, pointerType = 'mouse') => {
    const at = (clientX: number) => ({ clientX, clientY: 0, button: 0, isPrimary: true, pointerType, bubbles: true })
    fireEvent.pointerDown(target, at(0))
    fireEvent.pointerMove(document, at(20))
  }
  const renderBoard = () =>
    render(
      <RudiKanbanBoard
        columns={[{ id: 'todo', title: 'To Do', items: [{ id: 'card-1' }] }]}
        onCardMove={vi.fn()}
        renderCard={(item) => (
          <RudiKanbanCard key={item.id} id={item.id} label="Homepage" handleVisibility="focus" onPress={vi.fn()}>
            <button>Assign</button>
          </RudiKanbanCard>
        )}
      />,
    )
  const dragging = () => document.querySelector('.rudi-kanban__card--dragging')

  it('drags from the card itself', async () => {
    renderBoard()
    drag(screen.getByRole('button', { name: 'Homepage' }))
    await waitFor(() => expect(dragging()).not.toBeNull())
  })

  it('does not drag from a control in the card, or by touch', () => {
    renderBoard()
    drag(screen.getByRole('button', { name: 'Assign' }))
    expect(dragging()).toBeNull()
    drag(screen.getByRole('button', { name: 'Homepage' }), 'touch')
    expect(dragging()).toBeNull()
  })

  it('keeps the handle in the tab order for keyboard dragging', async () => {
    const user = userEvent.setup()
    const { container } = renderBoard()
    await user.tab()
    expect(screen.getByRole('button', { name: 'Move Homepage' })).toHaveFocus()
    await user.keyboard(' ')
    expect(dragging()).not.toBeNull()
    await user.keyboard('{Escape}')
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('KanbanBoard slots', () => {
  it('replaces the column header and keeps the region name', () => {
    render(
      <RudiKanbanBoard
        columns={sampleColumns}
        onCardMove={vi.fn()}
        renderCard={renderCard}
        renderColumnHeader={(column) => <h3>{`${column.title} (${column.items.length})`}</h3>}
      />,
    )
    expect(screen.getByRole('heading', { name: 'To Do (2)' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'To Do' })).toBeInTheDocument()
    expect(screen.queryByText('2')).not.toBeInTheDocument()
  })

  it('renders columnsEnd after the last column', () => {
    const { container } = render(
      <RudiKanbanBoard
        columns={sampleColumns}
        onCardMove={vi.fn()}
        renderCard={renderCard}
        columnsEnd={<button>New column</button>}
      />,
    )
    const last = container.querySelector('.rudi-kanban')!.lastElementChild!
    expect(last).toContainElement(screen.getByRole('button', { name: 'New column' }))
  })
})
