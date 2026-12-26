import React from 'react'
import { useObjectRef } from '@react-aria/utils'
import type { AriaButtonProps } from 'react-aria'
import { cn } from '@/utils/cn'
import { useLoadingButton } from '@/hooks/useLoadingButton'
import './icon-button.css'

/**
 * Props for `RudiIconButton`. Also accepts React Aria's `AriaButtonProps` (`onPress`, `isDisabled`, `type`, ...), minus the link props (`href`, `target`, `rel`, `elementType`):
 * it always renders a `<button>`, so those would do nothing. Use `RudiLink` to navigate.
 */
export interface RudiIconButtonProps
  extends Omit<AriaButtonProps, 'href' | 'target' | 'rel' | 'elementType'> {
  /** Accessible name. Required because the button has no visible text. */
  'aria-label': string
  /**
   * Visual emphasis: `primary` for the main action, `secondary` for an outlined supporting action, `neutral` for a filled supporting action, `destructive` for irreversible actions, `ghost` for low-emphasis ones.
   * @default 'secondary'
   */
  variant?: 'primary' | 'secondary' | 'neutral' | 'destructive' | 'ghost'
  /**
   * Button height and icon size.
   * @default 'md'
   */
  size?: 'sm' | 'md' | 'lg'
  /**
   * Sets `aria-busy` and `aria-disabled`, and ignores presses. The button keeps keyboard focus. Unlike `RudiButton`, it shows no spinner.
   * @default false
   */
  isLoading?: boolean
  /**
   * Makes this a toggle button and sets `aria-pressed` to match: `true` shows the pressed style, `false` the normal one. Leave it unset for an ordinary button, which then has no `aria-pressed`. The label must not change with the state, because the pressed state already tells assistive tech what changed. An `aria-pressed` you pass yourself works the same and gets the same style.
   */
  isSelected?: boolean
  /** Extra class names, merged with the component's own classes. */
  className?: string
  /** The icon element, for example `<RudiIcon icon="mdi:close" />`. Must be a single element. */
  children: React.ReactElement
}

/**
 * A button that shows only an icon. Requires `aria-label` since there is no visible text; use `RudiButton` with `iconBefore` when a text label fits. Handle activation with `onPress`. `onClick` also works, as React Aria's compatibility alias, but prefer `onPress`.
 *
 * @example
 * <RudiIconButton aria-label="Close" onPress={close}>
 *   <RudiIcon icon="mdi:close" />
 * </RudiIconButton>
 */
export const RudiIconButton = React.forwardRef<HTMLButtonElement, RudiIconButtonProps>(
  function RudiIconButton(
    {
      variant = 'secondary',
      size = 'md',
      isLoading = false,
      isSelected,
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
          'rudi-icon-button',
          `rudi-icon-button--${variant}`,
          `rudi-icon-button--${size}`,
          className,
        )}
      >
        {children}
      </button>
    )
  },
)
