import { useCallback, useId, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
  type DragOverEvent,
  MeasuringStrategy,
  type Announcements,
} from '@dnd-kit/core'
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import { cn } from '@/utils/cn'
import { RudiKanbanColumn } from './KanbanColumn'
import { KanbanOverlayContext } from './KanbanOverlayContext'
import { findColumnOfItem, landingPlace, previewMove, resolveDrop, type KanbanPlace } from './kanbanMoves'
import './kanban.css'

/** A card's data. Any extra fields are passed through to `renderCard`. */
export interface RudiKanbanItem {
  /** Unique across the whole board, not just its column. Used as the drag id. */
  id: string
  /** Any other data your `renderCard` needs. */
  [key: string]: unknown
}

/** Data for one board column. */
export interface RudiKanbanColumnData {
  /** Unique column id. Reported as `fromColumnId` / `toColumnId` in move events. */
  id: string
  /** Column heading. Also the column region's accessible name and used in drag announcements. */
  title: string
  /** Cards in display order. */
  items: RudiKanbanItem[]
}

/** Describes a completed card drag. Use it to update your own column state. */
export interface RudiKanbanCardMoveEvent {
  /** `id` of the card that moved. */
  cardId: string
  /** `id` of the column the card started in. */
  fromColumnId: string
  /** `id` of the column the card was dropped in. */
  toColumnId: string
  /** Index of the card in its source column before the move. */
  fromIndex: number
  /** The card's index in the destination column after the move, counted with the card removed from its source (so `items.splice(fromIndex, 1)` then `splice(toIndex, 0, card)` applies it). */
  toIndex: number
}

/** Props for `RudiKanbanBoard`. */
export interface RudiKanbanBoardProps {
  /** Columns and their cards. The board is controlled: it never reorders them itself. */
  columns: RudiKanbanColumnData[]
  /** Called once when a drag ends in a new position. Update `columns` here. Not called when the card is dropped where it started. */
  onCardMove: (event: RudiKanbanCardMoveEvent) => void
  /** Renders one card. Return a `RudiKanbanCard` with the item's `id`, which makes it draggable. */
  renderCard: (item: RudiKanbanItem) => React.ReactNode
  /** Names a card in drag announcements ("Picked up REF-1042 from Pending"). Defaults to its id. */
  getCardLabel?: (item: RudiKanbanItem) => string
  /**
   * Replaces each column's heading and count, for example to add a colored dot or a menu. Receives the column with its current cards, which update during a drag. The column's accessible name is still its `title`.
   */
  renderColumnHeader?: (column: RudiKanbanColumnData) => React.ReactNode
  /** Content after the last column, such as a "New column" button. It scrolls with the columns and is not a drop target. */
  columnsEnd?: React.ReactNode
  /** Class merged onto the board's column container. */
  className?: string
}

const subscribeNever = () => () => {}

/** `false` in server HTML and while hydrating it, `true` afterwards. */
function useIsClient() {
  return useSyncExternalStore(subscribeNever, () => true, () => false)
}

/** "Active, position 2 of 3" */
const inWords = ({ column, index }: KanbanPlace) => `${column.title}, position ${index + 1} of ${column.items.length}`

function KanbanBoardRoot({
  columns,
  onCardMove,
  renderCard,
  getCardLabel,
  renderColumnHeader,
  columnsEnd,
  className,
}: RudiKanbanBoardProps) {
  const [activeId, setActiveId] = useState<string | null>(null)
  // While dragging, the board renders this copy so the card sits in the column and slot
  // where it will land. `columns` itself is never touched; the move is reported on drop.
  const [preview, setPreview] = useState<RudiKanbanColumnData[] | null>(null)
  const view = preview ?? columns
  // The announcements are made before React renders the new copy, so they read these instead.
  const drag = useRef<{ preview: RudiKanbanColumnData[]; place: string } | null>(null)
  /** The place in the last announcement. */
  const said = useRef<string>(undefined)
  // Without an id, dnd-kit numbers its aria-describedby ids from a global counter that differs between server and client.
  const dndId = useId()
  const isClient = useIsClient()

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  )

  const labelOf = useCallback(
    (id: string) => {
      const item = columns.flatMap((col) => col.items).find((i) => i.id === id)
      return item && getCardLabel ? getCardLabel(item) : id
    },
    [columns, getCardLabel],
  )

  // Screen-reader announcements go through dnd-kit's own live region so they're
  // spoken once, with card labels and column titles instead of raw ids. It calls these after the
  // board's own handlers, below.
  const announcements = useMemo<Announcements>(
    () => ({
      onDragStart: ({ active }) => {
        said.current = drag.current?.place
        return `Picked up ${labelOf(String(active.id))}${drag.current ? ` from ${drag.current.place}` : ''}.`
      },
      onDragOver: ({ active }) => {
        const place = drag.current?.place
        // Said already. Right after a pick-up, this would cut off the pick-up message.
        if (place === undefined || place === said.current) return undefined
        said.current = place
        return place ? `${labelOf(String(active.id))} is over ${place}.` : `${labelOf(String(active.id))} is no longer over a column.`
      },
      onDragEnd: ({ active, over }) => {
        const place = over && drag.current ? landingPlace(drag.current.preview, String(active.id), String(over.id)) : null
        return place ? `Dropped ${labelOf(String(active.id))} in ${inWords(place)}.` : `Dropped ${labelOf(String(active.id))}. It was not moved.`
      },
      onDragCancel: ({ active }) => `Cancelled. ${labelOf(String(active.id))} was not moved.`,
    }),
    [labelOf],
  )

  const activeItem = activeId
    ? columns.flatMap((col) => col.items).find((item) => item.id === activeId)
    : null

  const handleDragStart = useCallback(
    (event: DragStartEvent) => {
      const id = String(event.active.id)
      setActiveId(id)
      setPreview(columns)
      const place = landingPlace(columns, id, id)
      drag.current = { preview: columns, place: place ? inWords(place) : '' }
    },
    [columns],
  )

  // Moving into another column happens live, so the card's placeholder shows the drop
  // slot. Reordering inside a column is previewed by the sortable strategy instead.
  const handleDragOver = useCallback((event: DragOverEvent) => {
    const { active, over } = event
    if (!drag.current) return
    if (!over) {
      drag.current.place = ''
      return
    }
    const activeIdStr = String(active.id)
    const overIdStr = String(over.id)
    const translated = active.rect.current.translated
    const below = translated != null && translated.top > over.rect.top + over.rect.height / 2
    const next = previewMove(drag.current.preview, activeIdStr, overIdStr, below)
    const place = landingPlace(next, activeIdStr, overIdStr)
    drag.current = { preview: next, place: place ? inWords(place) : '' }
    setPreview(next)
  }, [])

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event
      const finalView = drag.current?.preview ?? columns
      setActiveId(null)
      setPreview(null)
      if (!over) return

      const move = resolveDrop(columns, finalView, String(active.id), String(over.id))
      if (move) onCardMove(move)
    },
    [columns, onCardMove],
  )

  const handleDragCancel = useCallback(() => {
    setActiveId(null)
    setPreview(null)
  }, [])

  return (
    <DndContext
      id={dndId}
      sensors={sensors}
      collisionDetection={closestCorners}
      // Cards change columns mid-drag, so droppable rects must be re-measured as they move.
      measuring={{ droppable: { strategy: MeasuringStrategy.Always } }}
      accessibility={{ announcements }}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <div className={cn('rudi-kanban', className)}>
        {view.map((column) => (
          <RudiKanbanColumn
            key={column.id}
            id={column.id}
            title={column.title}
            items={column.items}
            renderCard={renderCard}
            renderColumnHeader={renderColumnHeader && ((shown) => renderColumnHeader({ ...column, ...shown }))}
          />
        ))}
        {columnsEnd && <div className="rudi-kanban__end">{columnsEnd}</div>}
      </div>
      {/* Portalled to <body>: DragOverlay is position: fixed, and any transformed ancestor
          (a Storybook docs block, an animated panel) would otherwise offset it from the cursor. */}
      {isClient &&
        createPortal(
          <DragOverlay>
            {activeItem ? (
              <KanbanOverlayContext.Provider value>
                {renderCard(activeItem)}
              </KanbanOverlayContext.Provider>
            ) : null}
          </DragOverlay>,
          document.body,
        )}
    </DndContext>
  )
}

/**
 * Drag-and-drop board of columns and cards, with pointer and keyboard dragging and screen-reader
 * announcements. Fully controlled: pass `columns`, and apply each `onCardMove` event to your own
 * state. Render each card as a `RudiKanbanCard` inside `renderCard`. Card ids must be unique
 * across all columns. Use `RudiTable` instead for non-draggable tabular data.
 *
 * @example
 * <RudiKanbanBoard
 *   columns={columns}
 *   onCardMove={(e) => setColumns((prev) => moveCard(prev, e))}
 *   renderCard={(item) => <RudiKanbanCard key={item.id} id={item.id}>{String(item.title)}</RudiKanbanCard>}
 * />
 */
export const RudiKanbanBoard = Object.assign(KanbanBoardRoot, {
  /** A single column. The board renders these for you; use directly only when composing a custom layout inside the board's drag context. */
  Column: RudiKanbanColumn,
})
