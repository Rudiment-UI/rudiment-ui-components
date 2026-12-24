import React, { useId, useRef, useState } from 'react'
import {
  mergeProps,
  useFocusRing,
  useLocale,
  useNumberFormatter,
  useSlider,
  useSliderThumb,
  VisuallyHidden,
  type AriaSliderThumbOptions,
} from 'react-aria'
import { useSliderState, type SliderState } from 'react-stately'
import { useFormReset } from '@react-aria/utils'
import { cn } from '@/utils/cn'
import './slider.css'

/** Props for `RudiSlider`. A number for `value` or `defaultValue` gives one thumb, and a `[low, high]` pair gives a range. */
export interface RudiSliderProps<T extends number | [number, number] = number> {
  /** Visible label and accessible name. Required. */
  label: string
  /**
   * Hides the label visually but keeps it as the accessible name. The value stays visible.
   * @default false
   */
  labelHidden?: boolean
  /** Controlled value. Its type `T` is `number` for one thumb, or `[number, number]` (low, high) for a range, and the other `T` props match it. Pair with `onChange`. */
  value?: T
  /** Initial value, uncontrolled. Without `value` or `defaultValue`, there is one thumb at `minValue`. */
  defaultValue?: T
  /** Called with the new value on every change, including each step of a drag. A form reset calls it too, sometimes more than once, and the last call has the default value. */
  onChange?: (value: T) => void
  /** Called once with the final value, when a drag or a press on the track ends, a key is pressed, or assistive technology changes the value. Use it to save or load data. A form reset doesn't call it. */
  onChangeEnd?: (value: T) => void
  /** Lowest value. React Aria uses 0 when it's unset. */
  minValue?: number
  /** Highest value. React Aria uses 100 when it's unset. */
  maxValue?: number
  /** Distance between two values. It should divide the range evenly, or the highest value can't be reached. React Aria uses 1 when it's unset. */
  step?: number
  /** Number formatting for the visible value and the value assistive technology reads, such as `{ style: 'currency', currency: 'USD' }`. Same as `RudiNumberField`. */
  formatOptions?: Intl.NumberFormatOptions
  /** Returns custom text for one value, such as "Medium". Overrides `formatOptions`. It's also called for values that aren't showing, to reserve space for the longest text, so it must have no side effects. If it returns nothing for a value, the formatted number shows instead. */
  formatValue?: (value: number) => string
  /**
   * Names of the low and high thumbs in a range. Each one comes before the label in the thumb's accessible name, as in "Minimum Price". Translate them with the label.
   * @default ['Minimum', 'Maximum']
   */
  thumbLabels?: [string, string]
  /** Form field name. A range takes a pair, one for each value. With one string, a range submits both values under that name. */
  name?: string | [string, string]
  /** Help text under the slider. Hidden while `errorMessage` shows. */
  description?: string
  /** Error text shown under the slider. Setting it marks every thumb invalid. */
  errorMessage?: string
  /**
   * Disables the slider. Its value isn't submitted.
   * @default false
   */
  isDisabled?: boolean
  /** `id` for the group element. A `RudiForm` error with this `fieldId` focuses the first thumb. Generated when unset. */
  id?: string
  /** Extra class names for the group element, merged with the component's own classes. */
  className?: string
}

interface ThumbProps extends Omit<AriaSliderThumbOptions, 'inputRef'> {
  state: SliderState
  index: number
  helpId?: string
}

function Thumb({ state, helpId, index, ...options }: ThumbProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const { thumbProps, inputProps, isDragging } = useSliderThumb({ ...options, index, inputRef }, state)
  const { focusProps, isFocusVisible } = useFocusRing()

  return (
    <div
      {...thumbProps}
      // The stylesheet positions the thumb and sets `touch-action`.
      style={undefined}
      className={cn(
        'rudi-slider__thumb',
        isDragging && 'rudi-slider__thumb--dragging',
        isFocusVisible && 'rudi-slider__thumb--focus-visible',
      )}
    >
      <input
        {...mergeProps(inputProps, focusProps)}
        ref={inputRef}
        className="rudi-slider__input"
        // Only assistive technology changes the input itself; React Aria handles keys and pointers. It treats
        // this as a change with no end, so wrap it in a drag, as its own Home and End keys do.
        onChange={(event) => {
          state.setThumbDragging(index, true)
          inputProps.onChange?.(event)
          state.setThumbDragging(index, false)
        }}
        // React Aria sets both to an empty string when there's nothing to reference.
        aria-describedby={helpId}
        aria-details={undefined}
      />
    </div>
  )
}

/** The longest text any value can show: every step, or the first and last 51 steps of a longer range. */
function longestText(state: SliderState, isRange: boolean) {
  const min = state.getThumbMinValue(0)
  const max = state.getThumbMaxValue(state.values.length - 1)
  const steps = Math.floor((max - min) / state.step + 1e-9)
  let longest = ''
  for (let i = 0; i <= Math.min(steps, 50); i++) {
    for (const n of [i, steps - i]) {
      // toFixed removes float noise, such as 0.30000000000000004.
      const text = state.getFormattedValue(+(min + n * state.step).toFixed(10))
      if (text.length > longest.length) longest = text
    }
  }
  return isRange ? `${longest} – ${longest}` : longest
}

/**
 * Chooses a number, or a low and high number, by dragging or with the arrow keys. Use it when an approximate value is fine and seeing the range helps. `label` is required, and the value always shows beside it. A number for `value` or `defaultValue` gives one thumb, and a `[low, high]` pair gives a range. Pair it with `RudiNumberField` when the exact value matters. In a right-to-left language, wrap the app in React Aria's `I18nProvider`; `dir` alone doesn't mirror it.
 *
 * @example
 * <RudiSlider label="Volume" defaultValue={60} onChangeEnd={saveVolume} />
 *
 * @example
 * const [price, setPrice] = useState<[number, number]>([20, 80])
 *
 * <RudiSlider
 *   label="Price"
 *   value={price}
 *   onChange={setPrice}
 *   formatOptions={{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }}
 *   name={['minPrice', 'maxPrice']}
 * />
 */
export const RudiSlider = function RudiSlider({
  label,
  labelHidden = false,
  value,
  defaultValue,
  onChange,
  onChangeEnd,
  minValue,
  maxValue,
  step,
  formatOptions,
  formatValue,
  thumbLabels = ['Minimum', 'Maximum'],
  name,
  description,
  errorMessage,
  isDisabled = false,
  id,
  className,
}: RudiSliderProps<number | [number, number]>) {
  const trackRef = useRef<HTMLDivElement>(null)
  // Untyped, because useFormReset doesn't list <output>. It only reads `form`, which an output has too.
  const outputRef = useRef(null)
  const helpId = useId()
  const { direction } = useLocale()
  const numberFormatter = useNumberFormatter(formatOptions)

  // The value is held here, not in React Aria, so that a form reset can set both thumbs at once.
  const [initialValue] = useState(value ?? defaultValue ?? minValue ?? 0)
  const [ownValue, setOwnValue] = useState(initialValue)
  const change = (next: number | number[]) => {
    setOwnValue(next as typeof ownValue)
    onChange?.(next as typeof ownValue)
  }
  // React Aria resets one thumb at a time and stops each at the other's old value, so 0 and 10 would reset
  // to 10 and 80, not 20 and 80. Its handlers are added by the thumbs, so this one runs last and wins.
  useFormReset(outputRef, defaultValue ?? initialValue, change)

  const sliderProps = {
    id,
    label,
    value: value ?? ownValue,
    defaultValue: defaultValue ?? initialValue,
    onChange: change,
    onChangeEnd: onChangeEnd as ((value: number | number[]) => void) | undefined,
    minValue,
    maxValue,
    step,
    isDisabled,
    // React Aria only calls `format`, for the visible value and for `aria-valuetext`. A list lookup in
    // `formatValue` can have no text for a value, so show the number.
    numberFormatter: formatValue
      ? ({ format: (number: number) => formatValue(number) ?? numberFormatter.format(number) } as Intl.NumberFormat)
      : numberFormatter,
  }
  const state = useSliderState<number | number[]>(sliderProps)
  const { groupProps, labelProps, outputProps, trackProps } = useSlider(sliderProps, state, trackRef)

  const isRange = state.values.length > 1
  const help = errorMessage || description
  const position = {
    '--slider-low': `${state.getThumbPercent(0) * 100}%`,
    '--slider-high': `${state.getThumbPercent(state.values.length - 1) * 100}%`,
  } as React.CSSProperties

  return (
    <div
      {...groupProps}
      className={cn(
        'rudi-slider',
        isRange && 'rudi-slider--range',
        errorMessage && 'rudi-slider--invalid',
        isDisabled && 'rudi-slider--disabled',
        className,
      )}
    >
      <div className="rudi-slider__header">
        {labelHidden ? (
          <VisuallyHidden>
            <label {...labelProps}>{label}</label>
          </VisuallyHidden>
        ) : (
          <label {...labelProps} className="rudi-slider__label">
            {label}
          </label>
        )}
        {/* The stylesheet draws a hidden copy of the longest text, so the row's height never changes. */}
        <div className="rudi-slider__value" data-longest={longestText(state, isRange)}>
          {/* Text only: a form reset replaces an output's children with plain text in Firefox and WebKit. */}
          <output {...outputProps} ref={outputRef}>
            {state.values.map((_, index) => state.getThumbValueLabel(index)).join(' – ')}
          </output>
        </div>
      </div>
      {/* React Aria's pointer and key math follows the locale, not the page's `dir`, so the layout does too. */}
      <div className="rudi-slider__track" dir={direction}>
        <div {...trackProps} ref={trackRef} className="rudi-slider__axis" style={position}>
          <div className="rudi-slider__fill" />
          {state.values.map((_, index) => (
            <Thumb
              key={index}
              index={index}
              state={state}
              trackRef={trackRef}
              // Without its own name, each thumb would have only the label's.
              aria-label={isRange ? thumbLabels[index] : undefined}
              name={typeof name === 'string' ? name : name?.[index]}
              isInvalid={!!errorMessage}
              helpId={help ? helpId : undefined}
            />
          ))}
        </div>
      </div>
      {help && (
        <p id={helpId} className={errorMessage ? 'rudi-slider__error' : 'rudi-slider__description'}>
          {help}
        </p>
      )}
    </div>
  )
} as {
  // Two signatures instead of a generic, which would infer `defaultValue={50}` as the type `50`.
  (props: RudiSliderProps<number>): React.ReactElement
  (props: RudiSliderProps<[number, number]>): React.ReactElement
}
