import { useContext, useEffect, useId, useRef } from 'react'
import { useButton, type PressEvent } from 'react-aria'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { cn } from '@/utils/cn'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { KanbanOverlayContext } from './KanbanOverlayContext'

/** Props for `RudiKanbanCard`. */
export interface RudiKanbanCardProps {
  /** Matches the `id` of the card's `RudiKanbanItem`. */
  id: string
  /**
   * Human name for the card (for example its title or reference). Names the drag handle
   * ("Move REF-1042") so screen-reader users hear which card they're on. Falls back to `id`.
   */
  label?: string
  /**
   * Called when the card is pressed, for example to open its details. Makes the whole card a button (named by `label`, or by its content), separate from the drag handle. Links and controls inside the card keep their own behavior.
   */
  onPress?: () => void
  /**
   * When the drag handle shows. With `focus` the whole card drags with a mouse or pen, and the handle appears only when a keyboard user focuses it. On touch screens it always shows, because dragging the card itself would block scrolling.
   * @default 'always'
   */
  handleVisibility?: 'always' | 'focus'
  /** Card content, shown beside the drag handle. */
  children: React.ReactNode
  /** Class merged onto the card element. */
  className?: string
}

/**
 * A draggable card with a drag handle. Return it from `RudiKanbanBoard`'s `renderCard`, passing
 * the item's `id`. Pass `label` so the handle is announced as "Move <label>", and `onPress` to open the card.
 *
 * @example
 * <RudiKanbanCard id={item.id} label={String(item.ref)}>{String(item.ref)}</RudiKanbanCard>
 */
export function RudiKanbanCard(props: RudiKanbanCardProps) {
  const isOverlay = useContext(KanbanOverlayContext)
  return isOverlay ? <KanbanCardView {...props} isOverlay /> : <SortableKanbanCard {...props} />
}

interface KanbanCardViewProps extends Omit<RudiKanbanCardProps, 'onPress'> {
  onPress?: (event: PressEvent) => void
  onPointerDownCapture?: React.PointerEventHandler<HTMLDivElement>
  isOverlay?: boolean
  isDragging?: boolean
  style?: React.CSSProperties
  cardRef?: React.Ref<HTMLDivElement>
  /** Sortable attributes and listeners for the handle. Absent in the overlay. */
  handleProps?: React.ButtonHTMLAttributes<HTMLButtonElement>
}

/** Transparent button stretched over the card. A sibling of the content, so the content may hold its own controls. */
function CardPressButton({ onPress, label, contentId }: { onPress: (event: PressEvent) => void; label?: string; contentId: string }) {
  const ref = useRef<HTMLButtonElement>(null)
  const { buttonProps } = useButton(
    { onPress, 'aria-label': label, 'aria-labelledby': label ? undefined : contentId },
    ref,
  )
  return <button {...buttonProps} ref={ref} className="rudi-kanban__card-press" />
}

/** Presentational card markup with no dnd-kit hooks, shared by the sortable and overlay cards. */
function KanbanCardView({
  id,
  label,
  onPress,
  onPointerDownCapture,
  handleVisibility = 'always',
  children,
  className,
  isOverlay,
  isDragging,
  style,
  cardRef,
  handleProps,
}: KanbanCardViewProps) {
  const contentId = useId()
  return (
    <div
      ref={cardRef}
      style={style}
      onPointerDownCapture={onPointerDownCapture}
      // The overlay is a visual clone; hide it from assistive tech.
      aria-hidden={isOverlay || undefined}
      className={cn(
        'rudi-kanban__card',
        onPress && 'rudi-kanban__card--pressable',
        handleVisibility === 'focus' && 'rudi-kanban__card--handle-on-focus',
        isDragging && 'rudi-kanban__card--dragging',
        isOverlay && 'rudi-kanban__card--overlay',
        className,
      )}
    >
      <button
        type="button"
        className="rudi-kanban__card-handle"
        aria-label={`Move ${label ?? id}`}
        tabIndex={isOverlay ? -1 : undefined}
        {...handleProps}
        // After the spread so it wins — `attributes` also carries
        // aria-roledescription and would otherwise overwrite it.
        aria-roledescription={isOverlay ? undefined : 'sortable'}
      >
        <svg
          width="12"
          height="12"
          viewBox="0 0 12 12"
          fill="currentColor"
          aria-hidden="true"
        >
          <circle cx="3.5" cy="2" r="1.25" />
          <circle cx="8.5" cy="2" r="1.25" />
          <circle cx="3.5" cy="6" r="1.25" />
          <circle cx="8.5" cy="6" r="1.25" />
          <circle cx="3.5" cy="10" r="1.25" />
          <circle cx="8.5" cy="10" r="1.25" />
        </svg>
      </button>
      {onPress && !isOverlay && <CardPressButton onPress={onPress} label={label} contentId={contentId} />}
      <div id={onPress ? contentId : undefined} className="rudi-kanban__card-content">
        {children}
      </div>
    </div>
  )
}

const CONTROLS = 'a, button, input, select, textarea, label, summary, [role="button"], [contenteditable]'

function SortableKanbanCard({ onPress, ...props }: RudiKanbanCardProps) {
  const isReducedMotion = useReducedMotion()
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: props.id,
    // `null` turns sliding off. Undefined keeps dnd-kit's own transition.
    transition: isReducedMotion ? null : undefined,
  })
  const wasDragged = useRef(false)
  useEffect(() => {
    if (isDragging) wasDragged.current = true
  }, [isDragging])

  // In the capture phase because the press button stops pointerdown from bubbling.
  const startCardDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    wasDragged.current = false
    if (event.pointerType === 'touch') return
    const control = (event.target as Element).closest(CONTROLS)
    const isInnerControl =
      control && event.currentTarget.contains(control) && !control.classList.contains('rudi-kanban__card-press')
    if (!isInnerControl) listeners?.onPointerDown(event)
  }

  // Releasing a dragged card must not also open it.
  const pressUnlessDragged = (event: PressEvent) => {
    const isPointer = event.pointerType !== 'keyboard' && event.pointerType !== 'virtual'
    if (!(isPointer && wasDragged.current)) onPress?.()
  }

  return (
    <KanbanCardView
      {...props}
      onPress={onPress && pressUnlessDragged}
      onPointerDownCapture={props.handleVisibility === 'focus' ? startCardDrag : undefined}
      cardRef={setNodeRef}
      isDragging={isDragging}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      handleProps={{ ...attributes, ...listeners }}
    />
  )
}
