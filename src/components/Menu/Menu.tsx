import { useId } from 'react'
import {
  Menu as AriaMenu,
  type MenuProps as AriaMenuProps,
  Popover,
} from 'react-aria-components'
import { cn } from '@/utils/cn'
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
  /** Class merged onto the menu list element, not the popover. */
  className?: string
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
export function RudiMenu<T extends object>({ className, header, ...props }: RudiMenuProps<T>) {
  const headerId = useId()
  const describedBy = [props['aria-describedby'], header ? headerId : undefined]
    .filter(Boolean)
    .join(' ')
  return (
    <Popover className="rudi-menu__popover">
      {header && (
        <div id={headerId} className="rudi-menu__header">
          {header}
        </div>
      )}
      <AriaMenu
        {...props}
        aria-describedby={describedBy || undefined}
        className={cn('rudi-menu__list', className)}
      />
    </Popover>
  )
}
