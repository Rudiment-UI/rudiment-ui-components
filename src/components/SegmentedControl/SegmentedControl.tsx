import { createContext } from 'react'
import { VisuallyHidden, useRadioGroup } from 'react-aria'
import { useRadioGroupState } from 'react-stately'
import type { RadioGroupState } from 'react-stately'
import { cn } from '@/utils/cn'
import './segmented-control.css'

/** Internal context that shares the control's state and size with `RudiSegment`. Not part of the public API. */
export const SegmentedControlContext = createContext<{
  state: RadioGroupState
  size: 'sm' | 'md'
} | null>(null)

/** Props for `RudiSegmentedControl`. */
export interface RudiSegmentedControlProps {
  /**
   * `id` for the group element (`role="radiogroup"`). Generated when unset.
   */
  id?: string
  /** Accessible name for the control. Required. Shown above the segments unless `labelHidden` is set. */
  label: string
  /**
   * Hides the label visually. It stays the accessible name. Use it when the segments explain themselves, such as `1D 1W 1M 1Y` beside a chart. The default shows the label, so nothing is hidden unless you choose it.
   * @default false
   */
  labelHidden?: boolean
  /** Controlled value of the selected `RudiSegment`. Pair with `onChange`. Pass `null` for no selection. */
  value?: string | null
  /** Initial selected value for an uncontrolled control. */
  defaultValue?: string
  /** Called with the selected segment's `value` (a string, not an event). */
  onChange?: (value: string) => void
  /**
   * Segment height and text size.
   * @default 'md'
   */
  size?: 'sm' | 'md'
  /**
   * Stretches the control to the width of its container, with equal-width segments.
   * @default false
   */
  fullWidth?: boolean
  /** Disables every segment. */
  isDisabled?: boolean
  /** The `RudiSegment` elements. */
  children: React.ReactNode
  /** Extra class names for the outer element, merged with the component's own classes. */
  className?: string
}

/**
 * A row of connected segments for choosing exactly one option from a short set, such as a chart range (1D, 1W, 1M, 1Y).
 * It is a radio group: one Tab stop, arrow keys move the selection, and the value is the selected segment's `value` string.
 * To switch between views of a page, use `RudiTabs` instead.
 *
 * @example
 * <RudiSegmentedControl label="Range" labelHidden value={range} onChange={setRange}>
 *   <RudiSegment value="1d">1D</RudiSegment>
 *   <RudiSegment value="1w">1W</RudiSegment>
 *   <RudiSegment value="1m">1M</RudiSegment>
 * </RudiSegmentedControl>
 */
export function RudiSegmentedControl({
  label,
  labelHidden = false,
  size = 'md',
  fullWidth = false,
  className,
  children,
  ...props
}: RudiSegmentedControlProps) {
  const ariaProps = {
    ...props,
    label,
    orientation: 'horizontal' as const,
    ...(props.value === '' && { value: null }),
  }
  const state = useRadioGroupState(ariaProps)
  const { radioGroupProps, labelProps } = useRadioGroup(ariaProps, state)

  return (
    <SegmentedControlContext.Provider value={{ state, size }}>
      <div
        {...radioGroupProps}
        className={cn(
          'rudi-segmented-control',
          fullWidth && 'rudi-segmented-control--full',
          className,
        )}
      >
        {labelHidden ? (
          <VisuallyHidden>
            <span {...labelProps}>{label}</span>
          </VisuallyHidden>
        ) : (
          <span {...labelProps} className="rudi-segmented-control__label">
            {label}
          </span>
        )}
        <div className="rudi-segmented-control__track">{children}</div>
      </div>
    </SegmentedControlContext.Provider>
  )
}
