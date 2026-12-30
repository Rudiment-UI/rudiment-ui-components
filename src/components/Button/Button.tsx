import React from 'react'
import { useObjectRef } from '@react-aria/utils'
import type { AriaButtonProps } from 'react-aria'
import { cn } from '@/utils/cn'
import { RudiIcon } from '@/components/Icon/Icon'
import { useLoadingButton } from '@/hooks/useLoadingButton'
import './button.css'

/**
 * Props for `RudiButton`. Also accepts React Aria's `AriaButtonProps` (`onPress`, `isDisabled`, `type`, `aria-label`, ...), minus the link props (`href`, `target`, `rel`, `elementType`):
 * it always renders a `<button>`, so those would do nothing. Use `RudiLink` to navigate.
 */
export interface RudiButtonProps
  extends Omit<AriaButtonProps, 'href' | 'target' | 'rel' | 'elementType'> {
  /**
   * Visual emphasis: `primary` for the main action, `secondary` for an outlined supporting action, `neutral` for a filled supporting action, `destructive` for irreversible actions, `ghost` for low-emphasis ones.
   * @default 'primary'
   */
  variant?: 'primary' | 'secondary' | 'neutral' | 'destructive' | 'ghost'
  /**
   * Button height and text size.
   * @default 'md'
   */
  size?: 'sm' | 'md' | 'lg'
  /**
   * Replaces the icons with a spinner, sets `aria-busy` and `aria-disabled`, and ignores presses. The button keeps keyboard focus.
   * For people who ask for less motion, the spinner fades in place instead of turning.
   * Use it for an action the person started.
   * @default false
   */
  isLoading?: boolean
  /**
   * Iconify name shown before the label, for example `"mdi:plus"`. Not rendered while `isLoading`.
   */
  iconBefore?: string
  /**
   * Iconify name shown after the label, for example `"mdi:arrow-right"`. Not rendered while `isLoading`.
   */
  iconAfter?: string
  /**
   * Makes this a toggle button and sets `aria-pressed` to match: `true` shows the pressed style, `false` the normal one. Leave it unset for an ordinary button, which then has no `aria-pressed`. The label must not change with the state, because the pressed state already tells assistive tech what changed. An `aria-pressed` you pass yourself works the same and gets the same style.
   */
  isSelected?: boolean
  /** Extra class names, merged with the component's own classes. */
  className?: string
  /**
   * Button label, rendered in a `span`. It is the accessible name unless `aria-label` is set.
   */
  children: React.ReactNode
}

/**
 * A text button built on React Aria's `useButton`. Use it for actions on the page (save, delete, open a dialog); use a link for navigation. Handle activation with `onPress`. `onClick` also works, as React Aria's compatibility alias, but prefer `onPress`. For an icon-only button use `RudiIconButton`.
 *
 * @example
 * <RudiButton variant="primary" iconBefore="mdi:plus" onPress={addItem}>
 *   Add item
 * </RudiButton>
 */
export const RudiButton = React.forwardRef<HTMLButtonElement, RudiButtonProps>(
  function RudiButton(
    {
      variant = 'primary',
      size = 'md',
      isLoading = false,
      isSelected,
      iconBefore,
      iconAfter,
      className,
      children,
      ...ariaProps
    },
    forwardedRef,
  ) {
    const ref = useObjectRef(forwardedRef)
    const { buttonProps } = useLoadingButton(
      isSelected === undefined ? ariaProps : { ...ariaProps, 'aria-pressed': isSelected },
      isLoading,
      ref,
    )

    return (
      <button
        {...buttonProps}
        ref={ref}
        className={cn(
          'rudi-button',
          `rudi-button--${variant}`,
          `rudi-button--${size}`,
          isLoading && 'rudi-button--loading',
          className,
        )}
      >
        {isLoading ? (
          <>
            <span className="rudi-button__spinner" role="img" aria-hidden="true" />
            <span>{children}</span>
          </>
        ) : (
          <>
            {iconBefore && <RudiIcon icon={iconBefore} size={size} className="rudi-button__icon" />}
            <span>{children}</span>
            {iconAfter && <RudiIcon icon={iconAfter} size={size} className="rudi-button__icon" />}
          </>
        )}
      </button>
    )
  },
)
