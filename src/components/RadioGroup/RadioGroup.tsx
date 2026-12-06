import { createContext } from 'react'
import { useRadioGroup, VisuallyHidden } from 'react-aria'
import { useRadioGroupState } from 'react-stately'
import type { RadioGroupState } from 'react-stately'
import { cn } from '@/utils/cn'
import './radio-group.css'

/** Internal context that shares the group's selection state with `RudiRadio`. Not part of the public API. */
export const RadioGroupContext = createContext<RadioGroupState | null>(null)

/** Internal context that shares the group's `variant` with `RudiRadio`. Not part of the public API. */
export const RadioVariantContext = createContext<'default' | 'card'>('default')

/** Props for `RudiRadioGroup`. */
export interface RudiRadioGroupProps {
  /**
   * `id` for the group element (`role="radiogroup"`); `RudiForm` focuses its selected (or first) radio. Set it to link to the field, e.g. from a `RudiForm` error with a matching `fieldId`. The label and help text stay wired to it. Generated when unset.
   */
  id?: string
  /** Group legend and accessible name. Required. */
  label: string
  /**
   * Hides the label visually but keeps it as the accessible name. A required field is still announced as required.
   * @default false
   */
  labelHidden?: boolean
  /** Help text under the group. Hidden while `errorMessage` is shown. */
  description?: string
  /**
   * Controlled value of the selected `RudiRadio`. Pair with `onChange`. Pass `null` or `''` when nothing is selected; either keeps every option in the Tab order, so keyboard users can reach the group. (An option whose `value` is `''` can't be shown as selected.)
   */
  value?: string | null
  /** Initial selected value for an uncontrolled group. */
  defaultValue?: string
  /** Called with the selected option's `value` (a string, not an event). */
  onChange?: (value: string) => void
  /**
   * Lays the options out in a row or a column. Also sets arrow-key behaviour for assistive tech. Unset renders vertically.
   */
  orientation?: 'horizontal' | 'vertical'
  /**
   * `default` shows a small radio control beside each label. `card` makes each option a bordered, fully clickable row whose border and background show the selection; the radio control stays visible. Both work in either `orientation`.
   * @default 'default'
   */
  variant?: 'default' | 'card'
  /** Disables every option in the group. */
  isDisabled?: boolean
  /** Error text shown under the group. Setting it marks the group invalid. */
  errorMessage?: string
  /** The `RudiRadio` elements. */
  children: React.ReactNode
  /** Extra class names for the group element, merged with the component's own classes. */
  className?: string
}

/**
 * A labelled set of mutually exclusive `RudiRadio` options. `label` is required. The value is the selected
 * option's `value` string.
 *
 * @example
 * <RudiRadioGroup label="Billing" value={plan} onChange={setPlan}>
 *   <RudiRadio value="monthly">Monthly</RudiRadio>
 *   <RudiRadio value="yearly">Yearly</RudiRadio>
 * </RudiRadioGroup>
 */
export function RudiRadioGroup(props: RudiRadioGroupProps) {
  const { variant = 'default' } = props
  // isInvalid links the error message to the group and marks it invalid for assistive tech.
  // React Aria treats any string, '' included, as a selection and drops the other radios from the Tab order.
  const ariaProps = {
    ...props,
    ...(props.value === '' && { value: null }),
    isInvalid: !!props.errorMessage,
  }
  const state = useRadioGroupState(ariaProps)
  const { radioGroupProps, labelProps, descriptionProps, errorMessageProps } =
    useRadioGroup(ariaProps, state)

  return (
    <RadioGroupContext.Provider value={state}>
      <RadioVariantContext.Provider value={variant}>
      <div
        {...radioGroupProps}
        className={cn('rudi-radio-group', props.className)}
      >
        {props.labelHidden ? (
          <VisuallyHidden>
            <span {...labelProps}>{props.label}</span>
          </VisuallyHidden>
        ) : (
          <span {...labelProps} className="rudi-radio-group__label">
            {props.label}
          </span>
        )}
        <div
          className={cn(
            'rudi-radio-group__options',
            props.orientation === 'horizontal' &&
              'rudi-radio-group__options--horizontal',
            variant === 'card' && 'rudi-radio-group__options--card',
          )}
        >
          {props.children}
        </div>
        {props.description && !props.errorMessage && (
          <p {...descriptionProps} className="rudi-radio-group__description">
            {props.description}
          </p>
        )}
        {props.errorMessage && (
          <p {...errorMessageProps} className="rudi-radio-group__error">
            {props.errorMessage}
          </p>
        )}
      </div>
      </RadioVariantContext.Provider>
    </RadioGroupContext.Provider>
  )
}
