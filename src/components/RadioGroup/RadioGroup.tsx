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
   * `id` for the group element (`role="radiogroup"`); `RudiForm` focuses its selected (or first) radio. Set it to link to the field, for example from a `RudiForm` error with a matching `fieldId`. The label and help text stay wired to it. Generated when unset.
   */
  id?: string
  /** Group legend and accessible name. Required. */
  label: string
  /**
   * Hides the label visually but keeps it as the accessible name. With `isRequired`, the group keeps `aria-required`; only the asterisk goes.
   * @default false
   */
  labelHidden?: boolean
  /**
   * Text size of the label. Use `lg` or `xl` when the group is the main question of a step. The label is not a heading.
   * @default 'md'
   */
  labelSize?: 'md' | 'lg' | 'xl'
  /** Help text under the group. Hidden while `errorMessage` is shown. */
  description?: string
  /**
   * Shows `description` under the options, or under the label when people should read it before choosing. An error always shows under the options, and a `top` description stays visible with it.
   * @default 'bottom'
   */
  descriptionPosition?: 'top' | 'bottom'
  /**
   * Controlled value of the selected `RudiRadio`. Pair with `onChange`. Pass `null` or `''` when nothing is selected; either keeps every option in the Tab order, so keyboard users can reach the group. (An option whose `value` is `''` can't be shown as selected.)
   */
  value?: string | null
  /** Initial selected value for an uncontrolled group. */
  defaultValue?: string
  /** Called with the selected option's `value` (a string, not an event). */
  onChange?: (value: string) => void
  /**
   * Lays the options out in a row or a column. Also sets arrow-key behavior for assistive tech. Unset renders vertically.
   */
  orientation?: 'horizontal' | 'vertical'
  /**
   * `default` shows a small radio control beside each label. `card` makes each option a bordered, fully clickable row whose border and background show the selection; the radio control stays visible. Both work in either `orientation`.
   * @default 'default'
   */
  variant?: 'default' | 'card'
  /** Disables every option in the group. */
  isDisabled?: boolean
  /**
   * Marks the group required for assistive tech (`aria-required` on the group) and adds an asterisk to the label. It does not select an option, show an error or block native form submission: set `errorMessage` when the choice is missing.
   * @default false
   */
  isRequired?: boolean
  /** Error text shown under the group. Setting it marks the group invalid. */
  errorMessage?: string
  /** The `RudiRadio` elements. */
  children: React.ReactNode
  /** Extra class names for the group element, merged with the component's own classes. */
  className?: string
}

/**
 * A labeled set of mutually exclusive `RudiRadio` options. `label` is required. The value is the selected
 * option's `value` string.
 *
 * @example
 * <RudiRadioGroup label="Billing" value={plan} onChange={setPlan}>
 *   <RudiRadio value="monthly">Monthly</RudiRadio>
 *   <RudiRadio value="yearly">Yearly</RudiRadio>
 * </RudiRadioGroup>
 */
export function RudiRadioGroup(props: RudiRadioGroupProps) {
  const { variant = 'default', isRequired = false } = props
  // isInvalid links the error message to the group and marks it invalid for assistive tech.
  // React Aria treats any string, '' included, as a selection and drops the other radios from the Tab order.
  const ariaProps = {
    ...props,
    ...(props.value === '' && { value: null }),
    isInvalid: !!props.errorMessage,
    // 'aria' keeps `required` off the inputs: no native validation bubble, no blocked submit,
    // and no invalid state on an untouched group. aria-required goes on the radiogroup instead.
    validationBehavior: 'aria' as const,
  }
  const state = useRadioGroupState(ariaProps)
  const { radioGroupProps, labelProps, descriptionProps, errorMessageProps } =
    useRadioGroup(ariaProps, state)

  const descriptionOnTop = props.descriptionPosition === 'top'
  const description = props.description && (
    <p {...descriptionProps} className="rudi-radio-group__description">
      {props.description}
    </p>
  )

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
          <span
            {...labelProps}
            className={cn(
              'rudi-radio-group__label',
              props.labelSize && props.labelSize !== 'md' && `rudi-radio-group__label--${props.labelSize}`,
            )}
          >
            {props.label}
            {isRequired && (
              <span className="rudi-radio-group__required" aria-hidden="true">
                {' '}
                *
              </span>
            )}
          </span>
        )}
        {descriptionOnTop && description}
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
        {!descriptionOnTop && !props.errorMessage && description}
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
