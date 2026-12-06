import React from 'react'
import { useButton } from 'react-aria'
import { useObjectRef } from '@react-aria/utils'
import { cn } from '@/utils/cn'
import { RudiIcon } from '../Icon/Icon'
import './floating-action-button.css'

/** Props for `RudiFloatingActionButton`. */
export interface RudiFloatingActionButtonProps {
  /** What the button does, such as "New note". The accessible name, and the visible text with `showLabel`. */
  label: string
  /** Iconify icon name, such as `"lucide:plus"`. */
  icon: string
  /**
   * Shows `label` beside the icon. Use it when the icon alone doesn't say what the button does.
   * @default false
   */
  showLabel?: boolean
  /** Called when the button is pressed. */
  onPress?: () => void
  /**
   * Disables the button.
   * @default false
   */
  isDisabled?: boolean
  /** Extra class names, merged with the component's own classes. */
  className?: string
}

/**
 * A round button fixed to the bottom corner of the viewport, for the one main action of a small-screen view, such as "New note". It sits above a visible `RudiBottomNav` and the device's safe area. Use one per view, and `RudiButton` for actions that belong in the page. The ref points to the `button`.
 *
 * @example
 * <RudiFloatingActionButton label="New note" icon="lucide:plus" onPress={createNote} />
 */
export const RudiFloatingActionButton = React.forwardRef<HTMLButtonElement, RudiFloatingActionButtonProps>(
  function RudiFloatingActionButton(
    { label, icon, showLabel = false, onPress, isDisabled = false, className },
    forwardedRef,
  ) {
    const ref = useObjectRef(forwardedRef)
    const { buttonProps } = useButton(
      { onPress, isDisabled, 'aria-label': showLabel ? undefined : label },
      ref,
    )
    return (
      <button
        {...buttonProps}
        ref={ref}
        className={cn(
          'rudi-floating-action-button',
          showLabel && 'rudi-floating-action-button--extended',
          className,
        )}
      >
        <RudiIcon icon={icon} className="rudi-floating-action-button__icon" />
        {showLabel && label}
      </button>
    )
  },
)
