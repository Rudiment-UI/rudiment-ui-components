import React, { forwardRef, useId } from 'react'
import { VisuallyHidden } from 'react-aria'
import { cn } from '@/utils/cn'
import './link-list.css'

/** Props for `RudiLinkList`. */
export interface RudiLinkListProps {
  /** Text above the list and its accessible name. */
  label: string
  /**
   * Hides the label visually but keeps it as the accessible name. Use it when a heading beside the list already says the same thing.
   * @default false
   */
  labelHidden?: boolean
  /**
   * Row height and text size. `compact` fits more rows in a narrow pane or a long list.
   * @default 'default'
   */
  density?: 'default' | 'compact'
  /** `RudiLinkListItem` elements. */
  children: React.ReactNode
  /** Extra class names for the wrapper element, merged with the component's own classes. */
  className?: string
}

/**
 * List of links with a divider between rows, for moving between records such as notes, threads or files. `label` names the list and is visible unless `labelHidden` is set. Wrap it in a `nav` element when it is the page's navigation. Use `RudiNavItem` for an app's main sections, and `RudiTable` for rows with several columns. The ref points to the `ul`.
 *
 * @example
 * <RudiLinkList label="Recent notes">
 *   <RudiLinkListItem title="Meal plan" description="29 Oct 2026" href="/notes/1" isActive />
 *   <RudiLinkListItem title="Reading list" description="28 Oct 2026" href="/notes/2" />
 * </RudiLinkList>
 */
export const RudiLinkList = forwardRef<HTMLUListElement, RudiLinkListProps>(
  function RudiLinkList(
    { label, labelHidden = false, density = 'default', children, className },
    ref,
  ) {
    const labelId = useId()
    return (
      <div className={cn('rudi-link-list', `rudi-link-list--${density}`, className)}>
        {labelHidden ? (
          <VisuallyHidden id={labelId}>{label}</VisuallyHidden>
        ) : (
          <div id={labelId} className="rudi-link-list__label">
            {label}
          </div>
        )}
        {/* Safari drops list semantics from a list without markers unless the role is explicit. */}
        <ul ref={ref} role="list" aria-labelledby={labelId} className="rudi-link-list__list">
          {children}
        </ul>
      </div>
    )
  },
)
