import { forwardRef, useContext } from 'react'
import { useRadio } from 'react-aria'
import { useObjectRef } from '@react-aria/utils'
import { cn } from '@/utils/cn'
import { RudiIcon } from '@/components/Icon/Icon'
import { SegmentedControlContext } from './SegmentedControl'
import './segmented-control.css'

/** Props for `RudiSegment`. */
export interface RudiSegmentProps {
  /** The value reported to the control's `onChange` when this segment is selected. */
  value: string
  /**
   * Visible label. Leave it out for an icon-only segment, and then set `aria-label`.
   */
  children?: React.ReactNode
  /**
   * Iconify name shown before the label, for example `"mdi:chart-line"`. With no `children` the segment shows only the icon.
   */
  icon?: string
  /**
   * Accessible name. Required when the segment has no `children`, because an icon alone has no name. Otherwise it replaces the visible label as the name, so keep it containing that text.
   */
  'aria-label'?: string
  /** Disables just this segment. A disabled control disables every segment. */
  isDisabled?: boolean
  /** Extra class names, merged with the component's own classes. */
  className?: string
}

/**
 * One option inside `RudiSegmentedControl`. Must be rendered inside one, which owns the selection.
 * The ref points at the `<input>`.
 *
 * @example
 * <RudiSegment value="1w">1W</RudiSegment>
 */
export const RudiSegment = forwardRef<HTMLInputElement, RudiSegmentProps>(
  function RudiSegment(props, forwardedRef) {
    const context = useContext(SegmentedControlContext)
    if (!context) {
      throw new Error('RudiSegment must be rendered inside a RudiSegmentedControl.')
    }
    const { state, size } = context
    const ref = useObjectRef(forwardedRef)
    const hasLabel = props.children != null && props.children !== false
    const { inputProps, isSelected, isDisabled } = useRadio(
      { ...props, children: hasLabel ? props.children : undefined },
      state,
      ref,
    )

    return (
      <label
        className={cn(
          'rudi-segment',
          `rudi-segment--${size}`,
          isSelected && 'rudi-segment--selected',
          isDisabled && 'rudi-segment--disabled',
          !hasLabel && 'rudi-segment--icon-only',
          props.className,
        )}
      >
        <input {...inputProps} ref={ref} className="rudi-segment__input" />
        {props.icon && <RudiIcon icon={props.icon} className="rudi-segment__icon" />}
        {hasLabel && <span className="rudi-segment__label">{props.children}</span>}
      </label>
    )
  },
)
