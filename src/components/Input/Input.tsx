import React, { useId, useState } from 'react'
import { useTextField, VisuallyHidden } from 'react-aria'
import { useObjectRef } from '@react-aria/utils'
import { cn } from '@/utils/cn'
import { RudiIconButton } from '../IconButton/IconButton'
import { RudiIcon } from '../Icon/Icon'
import {
  CharacterCount,
  defaultCharacterCountLabel,
  useCharacterCount,
  type RudiCharacterCountLabel,
} from './CharacterCount'
import { FieldLabelRow } from './FieldLabelRow'
import './input.css'

/** Props for `RudiInput`. */
export interface RudiInputProps {
  /**
   * `id` for the `<input>`. Set it to link to the field, for example from a `RudiForm` error with a matching `fieldId`. The label and help text stay wired to it. Generated when unset.
   */
  id?: string
  /** Visible label and the field's accessible name. Required. */
  label: string
  /**
   * Hides the label visually but keeps it as the accessible name. A required field is still announced as required.
   * @default false
   */
  labelHidden?: boolean
  /**
   * Places the label above the control, or beside it at the start of the row, such as "Sort by" in a toolbar. Ignored with `labelHidden`.
   * @default 'top'
   */
  labelPosition?: 'top' | 'start'
  /** Content at the end of the label row, such as a "Forgot password?" link. It comes before the field in the Tab order. */
  labelEnd?: React.ReactNode
  /**
   * Native input type. Prefer `RudiNumberField` over `"number"` for numeric entry.
   * @default 'text'
   */
  type?: 'text' | 'email' | 'password' | 'url' | 'tel' | 'search' | 'number'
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
  onBlur?: (event: React.FocusEvent<HTMLInputElement>) => void
  /** Form field name, for native form submission and password managers. */
  name?: string
  /** Autofill hint, for example `email`, `one-time-code`, `current-password`. */
  autoComplete?: string
  /** Virtual-keyboard hint, for example `numeric` for a one-time code. */
  inputMode?: 'none' | 'text' | 'tel' | 'url' | 'email' | 'numeric' | 'decimal' | 'search'
  /** Maximum number of characters the user can enter. */
  maxLength?: number
  /** Makes the value selectable and focusable but not editable. */
  isReadOnly?: boolean
  /** Focuses the field on mount. */
  autoFocus?: boolean
  /**
   * Content before the text, such as a search icon or a `$` prefix. Clicking it focuses the input, unless it holds a button, link or other control, which keeps its own click. Decorative content should be hidden from assistive tech (`RudiIcon` already is); interactive content needs its own accessible name. Using it wraps the input in a bordered container.
   */
  start?: React.ReactNode
  /**
   * Content after the text, such as a unit or an action button. Behaves like `start`. A password reveal button (`isRevealable`) sits after it.
   */
  end?: React.ReactNode
  /**
   * Adds a button that shows and hides the text of a password field. Only works with `type="password"`. The button never submits a form, and `autoComplete` keeps working.
   * @default false
   */
  isRevealable?: boolean
  /**
   * Accessible name of the reveal button while the password is hidden. The name changes with the state, so the button does not also set `aria-pressed`.
   * @default 'Show password'
   */
  showPasswordLabel?: string
  /**
   * Accessible name of the reveal button while the password is shown.
   * @default 'Hide password'
   */
  hidePasswordLabel?: string
  /**
   * `outlined` draws a border and background. `plain` draws neither, for editing in place. The focus ring and the error border stay.
   * @default 'outlined'
   */
  variant?: 'outlined' | 'plain'
  /**
   * Height and text size. `xl` suits a large amount field.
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

const INTERACTIVE =
  'button, a[href], input, select, textarea, summary, [role="button"], [role="link"], [tabindex], [contenteditable="true"]'

/**
 * A single-line text field with label, description and error message. `label` is required and is the accessible name. `onChange` receives the string value, not an event. The ref points at the `<input>`.
 *
 * @example
 * <RudiInput label="Email" type="email" value={email} onChange={setEmail} />
 */
export const RudiInput = React.forwardRef<HTMLInputElement, RudiInputProps>(
  function RudiInput(
    {
      id,
      label,
      labelHidden = false,
      labelPosition = 'top',
      labelEnd,
      type = 'text',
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
      autoComplete,
      inputMode,
      maxLength,
      isReadOnly,
      autoFocus,
      start,
      end,
      isRevealable = false,
      showPasswordLabel = 'Show password',
      hidePasswordLabel = 'Hide password',
      variant = 'outlined',
      size = 'md',
      showCount = false,
      countLabel = defaultCharacterCountLabel,
      className,
    },
    forwardedRef,
  ) {
    const ref = useObjectRef(forwardedRef)
    const [isRevealed, setRevealed] = useState(false)
    const countId = useId()
    const counter = useCharacterCount({
      ref,
      enabled: showCount,
      value,
      defaultValue,
      onChange,
    })
    const canReveal = isRevealable && type === 'password'
    const hasControl = start != null || end != null || canReveal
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
        type: canReveal && isRevealed ? 'text' : type,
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
        autoComplete,
        inputMode,
        maxLength,
        isReadOnly,
        autoFocus,
        isInvalid: !!errorMessage,
      },
      ref,
    )

    const hasError = isInvalid && errorMessage
    const fieldProps = {
      ...inputProps,
      ...(showCount && {
        'aria-describedby': [inputProps['aria-describedby'], countId]
          .filter(Boolean)
          .join(' '),
      }),
    }
    const footerText = (
      <>
        {description && !isInvalid && (
          <p {...descriptionProps} className="rudi-input__description">
            {description}
          </p>
        )}
        {hasError && (
          <p {...errorMessageProps} className="rudi-input__error">
            {errorMessage}
          </p>
        )}
      </>
    )
    const count = showCount && (
      <CharacterCount
        id={countId}
        count={counter.count}
        maxLength={maxLength}
        countLabel={countLabel}
      />
    )

    const labelText = (
      <>
        {label}
        {isRequired && !labelHidden && (
          <span className="rudi-input__required" aria-hidden="true">
            {' '}
            *
          </span>
        )}
      </>
    )

    // A click on the padding or on decorative slot content focuses the input; controls keep their own click.
    const focusOnSlotClick = (event: React.MouseEvent<HTMLDivElement>) => {
      const target = event.target as HTMLElement
      if (target === ref.current || target.closest(INTERACTIVE)) return
      ref.current?.focus()
    }

    const input = (
      <input
        {...fieldProps}
        ref={ref}
        className={cn(
          'rudi-input__field',
          hasControl && 'rudi-input__field--bare',
          !hasControl && isInvalid && 'rudi-input__field--error',
        )}
      />
    )

    return (
      <div
        className={cn(
          'rudi-input',
          size !== 'md' && `rudi-input--${size}`,
          variant === 'plain' && 'rudi-input--plain',
          labelPosition === 'start' && !labelHidden && 'rudi-field--label-start',
          className,
        )}
      >
        <FieldLabelRow end={labelEnd}>
          {labelHidden ? (
            <VisuallyHidden>
              <label {...labelProps}>{labelText}</label>
            </VisuallyHidden>
          ) : (
            <label {...labelProps} className="rudi-input__label">
              {labelText}
            </label>
          )}
        </FieldLabelRow>
        {hasControl ? (
          // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
          <div
            className={cn(
              'rudi-input__control',
              isInvalid && 'rudi-input__control--error',
              isDisabled && 'rudi-input__control--disabled',
              isReadOnly && 'rudi-input__control--readonly',
            )}
            onClick={focusOnSlotClick}
          >
            {start != null && (
              <span className="rudi-input__slot rudi-input__slot--start">
                {start}
              </span>
            )}
            {input}
            {(end != null || canReveal) && (
              <span className="rudi-input__slot rudi-input__slot--end">
                {end}
                {canReveal && (
                  <RudiIconButton
                    aria-label={isRevealed ? hidePasswordLabel : showPasswordLabel}
                    variant="ghost"
                    size="sm"
                    isDisabled={isDisabled}
                    onPress={() => setRevealed((r) => !r)}
                  >
                    <RudiIcon icon={isRevealed ? 'lucide:eye-off' : 'lucide:eye'} />
                  </RudiIconButton>
                )}
              </span>
            )}
          </div>
        ) : (
          input
        )}
        {showCount ? (
          <div className="rudi-character-count-footer">
            {footerText}
            {count}
          </div>
        ) : (
          footerText
        )}
      </div>
    )
  },
)
