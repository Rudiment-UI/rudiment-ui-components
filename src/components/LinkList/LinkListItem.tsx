import React, { forwardRef } from 'react'
import { useButton, useLink } from 'react-aria'
import { useObjectRef } from '@react-aria/utils'
import { cn } from '@/utils/cn'

/** Props for `RudiLinkListItem`. */
export interface RudiLinkListItemProps {
  /** Main text of the row. */
  title: React.ReactNode
  /** Supporting text below the title, such as a date or a summary. */
  description?: React.ReactNode
  /** Content before the text, such as a `RudiAvatar` or `RudiIcon`. The whole row is one control, so it can't hold a button or link. */
  start?: React.ReactNode
  /** Content after the text, such as a `RudiBadge` or a time. The whole row is one control, so it can't hold a button or link. */
  end?: React.ReactNode
  /** Renders the row as a link to this URL; without it the row is a button. Routes client-side under `RudiRouterProvider`. */
  href?: string
  /** Called when the row is activated by pointer, keyboard, or touch. Use this, not `onClick`. */
  onPress?: () => void
  /**
   * Marks the row as the current item and applies the active style; sets `aria-current`.
   * @default false
   */
  isActive?: boolean
  /**
   * Prevents interaction and applies the disabled style.
   * @default false
   */
  isDisabled?: boolean
  /** Extra class names for the link or button, merged with the component's own classes. */
  className?: string
}

interface RowProps {
  href?: string
  onPress?: () => void
  isActive: boolean
  isDisabled: boolean
  className: string
  children: React.ReactNode
}

const RowLink = forwardRef<HTMLAnchorElement, RowProps>(function RowLink(
  { href, onPress, isActive, isDisabled, className, children },
  forwardedRef,
) {
  const ref = useObjectRef(forwardedRef)
  const { linkProps } = useLink({ href, isDisabled, onPress }, ref)
  return (
    <a
      {...linkProps}
      ref={ref}
      href={href}
      aria-current={isActive ? 'page' : undefined}
      className={className}
    >
      {children}
    </a>
  )
})

const RowButton = forwardRef<HTMLButtonElement, RowProps>(function RowButton(
  { onPress, isActive, isDisabled, className, children },
  forwardedRef,
) {
  const ref = useObjectRef(forwardedRef)
  const { buttonProps } = useButton({ onPress, isDisabled }, ref)
  return (
    <button
      {...buttonProps}
      ref={ref}
      aria-current={isActive ? 'true' : undefined}
      className={className}
    >
      {children}
    </button>
  )
})

/**
 * One row of a `RudiLinkList`: an `a` when `href` is set, otherwise a `button`. The entire row is the target. Use it only inside `RudiLinkList`. It does not spread DOM props. The ref points to whichever element renders.
 *
 * @example
 * <RudiLinkListItem
 *   title="Ada Lovelace"
 *   description="Sent you the final draft"
 *   start={<RudiAvatar name="Ada Lovelace" size="sm" />}
 *   end={<RudiBadge size="sm">2</RudiBadge>}
 *   href="/messages/ada"
 * />
 */
export const RudiLinkListItem = forwardRef<HTMLElement, RudiLinkListItemProps>(
  function RudiLinkListItem(
    {
      title,
      description,
      start,
      end,
      href,
      onPress,
      isActive = false,
      isDisabled = false,
      className,
    },
    ref,
  ) {
    const rowProps = {
      onPress,
      isActive,
      isDisabled,
      className: cn('rudi-link-list__row', isActive && 'rudi-link-list__row--active', className),
      children: (
        <>
          {start != null && <span className="rudi-link-list__start">{start}</span>}
          <span className="rudi-link-list__text">
            <span className="rudi-link-list__title">{title}</span>
            {description != null && (
              <span className="rudi-link-list__description">{description}</span>
            )}
          </span>
          {end != null && <span className="rudi-link-list__end">{end}</span>}
        </>
      ),
    }
    return (
      <li className="rudi-link-list__item">
        {href ? (
          <RowLink {...rowProps} href={href} ref={ref as React.ForwardedRef<HTMLAnchorElement>} />
        ) : (
          <RowButton {...rowProps} ref={ref as React.ForwardedRef<HTMLButtonElement>} />
        )}
      </li>
    )
  },
)
