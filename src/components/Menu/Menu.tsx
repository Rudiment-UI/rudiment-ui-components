import { useId, type RefObject } from 'react'
import {
  Menu as AriaMenu,
  PopoverContext,
  type MenuProps as AriaMenuProps,
  useSlottedContext,
} from 'react-aria-components'
import { cn } from '@/utils/cn'
import { ThemedPopover } from '@/utils/ThemedPopover'
import './menu.css'

/** Props for `RudiMenu`. Inherits the collection, selection and `onAction` props of React Aria's `Menu`. */
export interface RudiMenuProps<T extends object> extends AriaMenuProps<T> {
  /**
   * Non-interactive content shown in the popover above the list, such as a name and email.
   * It sits outside `role="menu"`, so arrow keys and typeahead skip it, and the menu references
   * it with `aria-describedby` so screen readers read it when the menu opens. Do not put
   * controls in it. Use a `RudiMenuItem` for anything the user can act on.
   */
  header?: React.ReactNode
  /**
   * Class merged onto the menu list element, not the popover. The popover renders in `<body>`, outside
   * the trigger. To style it, use `popoverClassName`.
   */
  className?: string
  /**
   * Extra class names for the menu's popover, merged with `rudi-menu__popover`. The popover renders in
   * `<body>`, so tokens set on a wrapper don't reach it. Set `--rudi-component-menu-*` tokens on this class
   * instead, in a stylesheet loaded after `rudiment-ui/styles`. A submenu is its own `RudiMenu`: it doesn't
   * inherit this class, so give it its own.
   *
   * @example
   * // .toolbar-menu { --rudi-component-menu-popover-bg: #f4f4f5; }
   * <RudiMenu popoverClassName="toolbar-menu">…</RudiMenu>
   */
  popoverClassName?: string
}

/** The text that names a trigger: what it's labelled by, its label, or its content. */
function nameOf(trigger: Element): string {
  const labels = trigger.getAttribute('aria-labelledby')?.split(/\s+/) ?? []
  const labelled = labels.map((id) => trigger.ownerDocument.getElementById(id)?.textContent ?? '').join(' ')
  return (labelled.trim() || trigger.getAttribute('aria-label') || trigger.textContent || '').trim()
}

/**
 * Names the menu after its trigger. React Aria points `aria-labelledby` at the trigger itself, but the page
 * is `inert` while the menu is open, and Chromium then drops the trigger's text and leaves the menu unnamed.
 * A `hidden` copy inside the popover still counts.
 */
function TriggerName({ id, triggerRef }: { id: string; triggerRef?: RefObject<Element | null> }) {
  const trigger = triggerRef?.current
  return (
    <span id={id} hidden>
      {trigger && nameOf(trigger)}
    </span>
  )
}

/**
 * The popover and item list of a menu. Place it inside `RudiMenuTrigger`, after the trigger
 * element, and fill it with `RudiMenuItem`, `RudiMenuSection` and `RudiMenuSeparator`. It renders
 * its own popover, so do not wrap it in one. Handle activation with `onAction` (receives the item
 * key), or use `selectionMode` and `onSelectionChange` for checkable items.
 *
 * @example
 * <RudiMenu onAction={(key) => console.log(key)}>
 *   <RudiMenuItem id="edit" label="Edit" />
 * </RudiMenu>
 */
export function RudiMenu<T extends object>({
  className,
  popoverClassName,
  header,
  ...props
}: RudiMenuProps<T>) {
  const headerId = useId()
  const nameId = useId()
  // Read out here, because newer versions of React Aria empty this context inside the popover.
  const triggerRef = useSlottedContext(PopoverContext)?.triggerRef
  const isNamed = Boolean(props['aria-label'] || props['aria-labelledby'])
  const describedBy = [props['aria-describedby'], header ? headerId : undefined]
    .filter(Boolean)
    .join(' ')
  return (
    <ThemedPopover className={cn('rudi-menu__popover', popoverClassName)}>
      {!isNamed && <TriggerName id={nameId} triggerRef={triggerRef} />}
      {header && (
        <div id={headerId} className="rudi-menu__header">
          {header}
        </div>
      )}
      <AriaMenu
        {...props}
        aria-labelledby={isNamed ? props['aria-labelledby'] : nameId}
        aria-describedby={describedBy || undefined}
        className={cn('rudi-menu__list', className)}
      />
    </ThemedPopover>
  )
}
