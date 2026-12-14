import React, { useId } from 'react'
import { useTextField, VisuallyHidden } from 'react-aria'
import { useObjectRef } from '@react-aria/utils'
import { cn } from '@/utils/cn'
import {
  CharacterCount,
  defaultCharacterCountLabel,
  useCharacterCount,
  type RudiCharacterCountLabel,
} from '../Input/CharacterCount'
import { FieldLabelRow } from '../Input/FieldLabelRow'
import './textarea.css'

/** Props for `RudiTextarea`. */
export interface RudiTextareaProps {
  /**
   * `id` for the `<textarea>`. Set it to link to the field, for example from a `RudiForm` error with a matching `fieldId`. The label and help text stay wired to it. Generated when unset.
   */
  id?: string
  /** Visible label and the field's accessible name. Required. */
  label: string
  /**
   * Hides the label visually but keeps it as the accessible name. A required field is still announced as required.
   * @default false
   */
  labelHidden?: boolean
  /** Content at the end of the label row, such as a "Forgot password?" link. It comes before the field in the Tab order. */
  labelEnd?: React.ReactNode
  /** Hint text shown while the field is empty. Not a substitute for `label`. */
  placeholder?: string
  /** Help text under the field. Hidden while `errorMessage` is shown. */
  description?: string
  /**
   * Error text shown under the field. Setting it marks the field invalid; leave it unset when the value is valid.
   */
  errorMessage?: string
  /**
   * Marks the field required and adds an asterisk to the label.
   * @default false
   */
  isRequired?: boolean
  /**
   * Disables the field.
   * @default false
   */
  isDisabled?: boolean
  /** Controlled value. Pair with `onChange`. */
  value?: string
  /** Initial value for an uncontrolled field. */
  defaultValue?: string
  /** Called with the new text (a string, not an event) on every edit. */
  onChange?: (value: string) => void
  /** Called when the field loses focus, for example to validate on blur. */
  onBlur?: (event: React.FocusEvent<HTMLTextAreaElement>) => void
  /** Form field name, for native form submission. */
  name?: string
  /** Maximum number of characters the user can enter. */
  maxLength?: number
  /** Makes the value selectable and focusable but not editable. */
  isReadOnly?: boolean
  /** Focuses the field on mount. */
  autoFocus?: boolean
  /**
   * Visible height in text rows.
   * @default 4
   */
  rows?: number
  /**
   * Which directions the user can drag-resize the field.
   * @default 'vertical'
   */
  resize?: 'none' | 'vertical' | 'horizontal' | 'both'
  /**
   * `outlined` draws a border and background. `plain` draws neither, for editing in place. The focus ring and the error border stay.
   * @default 'outlined'
   */
  variant?: 'outlined' | 'plain'
  /**
   * Text size.
   * @default 'md'
   */
  size?: 'md' | 'lg' | 'xl'
  /**
   * Shows the number of characters typed, as `12/100` when `maxLength` is set and just the number otherwise. Works controlled and uncontrolled, including a form reset. Screen readers get it as part of the field's description, and a polite announcement only close to the limit.
   * @default false
   */
  showCount?: boolean
  /**
   * Builds the spoken text for the count, for example to translate it. Receives the current length and `maxLength`. The default reads "12 of 100 characters", or "12 characters" without `maxLength`.
   * @default defaultCharacterCountLabel
   */
  countLabel?: RudiCharacterCountLabel
  /** Extra class names for the wrapper element, merged with the component's own classes. */
  className?: string
}

/**
 * A multi-line text field with label, description and error message. `label` is required and is the accessible name. `onChange` receives the string value, not an event. The ref points at the `<textarea>`.
 *
 * @example
 * <RudiTextarea label="Notes" rows={6} value={notes} onChange={setNotes} />
 */
export const RudiTextarea = React.forwardRef<
  HTMLTextAreaElement,
  RudiTextareaProps
>(function RudiTextarea(
  {
    id,
    label,
    labelHidden = false,
    labelEnd,
    placeholder,
    description,
    errorMessage,
    isRequired = false,
    isDisabled = false,
    value,
    defaultValue,
    onChange,
    onBlur,
    name,
    maxLength,
    isReadOnly,
    autoFocus,
    rows = 4,
    resize = 'vertical',
    variant = 'outlined',
    size = 'md',
    showCount = false,
    countLabel = defaultCharacterCountLabel,
    className,
  },
  forwardedRef,
) {
  const ref = useObjectRef(forwardedRef)
  const countId = useId()
  const counter = useCharacterCount({
    ref,
    enabled: showCount,
    value,
    defaultValue,
    onChange,
  })
  const {
    labelProps,
    inputProps,
    descriptionProps,
    errorMessageProps,
    isInvalid,
  } = useTextField(
    {
      id,
      label,
      placeholder,
      description,
      errorMessage,
      isRequired,
      isDisabled,
      value,
      defaultValue,
      onChange: counter.onChange,
      onBlur,
      name,
      maxLength,
      isReadOnly,
      autoFocus,
      isInvalid: !!errorMessage,
      inputElementType: 'textarea',
    },
    ref,
  )

  const labelText = (
    <>
      {label}
      {isRequired && !labelHidden && (
        <span className="rudi-textarea__required" aria-hidden="true">
          {' '}
          *
        </span>
      )}
    </>
  )
  const footerText = (
    <>
      {description && !isInvalid && (
        <p {...descriptionProps} className="rudi-textarea__description">
          {description}
        </p>
      )}
      {isInvalid && errorMessage && (
        <p {...errorMessageProps} className="rudi-textarea__error">
          {errorMessage}
        </p>
      )}
    </>
  )

  return (
    <div
      className={cn(
        'rudi-textarea',
        size !== 'md' && `rudi-textarea--${size}`,
        variant === 'plain' && 'rudi-textarea--plain',
        className,
      )}
    >
      <FieldLabelRow end={labelEnd}>
        {labelHidden ? (
          <VisuallyHidden>
            <label {...labelProps}>{labelText}</label>
          </VisuallyHidden>
        ) : (
          <label {...labelProps} className="rudi-textarea__label">
            {labelText}
          </label>
        )}
      </FieldLabelRow>
      <textarea
        {...inputProps}
        {...(showCount && {
          'aria-describedby': [inputProps['aria-describedby'], countId]
            .filter(Boolean)
            .join(' '),
        })}
        ref={ref}
        rows={rows}
        className={cn(
          'rudi-textarea__field',
          `rudi-textarea__field--resize-${resize}`,
          isInvalid && 'rudi-textarea__field--error',
        )}
      />
      {showCount ? (
        <div className="rudi-character-count-footer">
          {footerText}
          <CharacterCount
            id={countId}
            count={counter.count}
            maxLength={maxLength}
            countLabel={countLabel}
          />
        </div>
      ) : (
        footerText
      )}
    </div>
  )
})
