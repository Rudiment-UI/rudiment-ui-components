import { useId, VisuallyHidden } from 'react-aria'
import { cn } from '@/utils/cn'
import './stacked-bar.css'

/** One part of a `RudiStackedBar`. */
export interface RudiStackedBarSegment {
  /** Name of the part, shown in the legend and read by screen readers. */
  label: string
  /** Size of the part. Negative and non-numeric values count as 0. A part of 0 is not drawn but still appears in the legend. */
  value: number
  /**
   * Fill color, as any CSS color including `var(--rudi-...)`. Without it the part takes the next chart series color by position, which follows the active theme.
   */
  color?: string
}

/** Props for `RudiStackedBar`. */
export interface RudiStackedBarProps {
  /** Name of the whole bar, for example "Budget used". It is the accessible name of the group. */
  label: string
  /**
   * Hides the label visually. It stays the accessible name.
   * @default false
   */
  labelHidden?: boolean
  /** The parts, in order from the start of the track. */
  segments: RudiStackedBarSegment[]
  /**
   * The value the whole track stands for. Without it the track is full: the parts are shown as shares of their sum.
   * Set it to show progress toward a limit, so the unused part stays empty. If the parts add up to more than `maxValue`, the bar is drawn full with the parts in proportion to each other, since the track cannot hold more.
   */
  maxValue?: number
  /**
   * Thickness of the track.
   * @default 'md'
   */
  size?: 'sm' | 'md'
  /**
   * Shows a legend listing each part with its color and formatted value. With the legend shown, the bar itself is hidden from screen readers because the legend already carries the same information.
   * Without it, the bar is a single image whose name lists the parts and their values.
   * @default true
   */
  showLegend?: boolean
  /**
   * Formats a part's value for the legend and the screen reader text, for example as a currency. Without it the value is printed as is.
   * @default String
   */
  formatValue?: (value: number) => string
  /** Extra class names, merged with the component's own classes rather than replacing them. */
  className?: string
}

const SERIES_COUNT = 8

const clean = (value: number) => (Number.isFinite(value) && value > 0 ? value : 0)

/**
 * Horizontal bar that splits one track between several labelled values, such as budget spent per category. Use `RudiProgressBar` for a single value.
 * Parts are separated by a gap, not just color, and a part never shrinks below a few pixels so a small value stays visible. Default colors come from the chart series tokens.
 * `label` names the group. The legend (on by default) lists every part as text; without it the bar becomes one image whose name lists the parts. It is not a `progressbar`, which holds a single value.
 * @example
 * ```tsx
 * <RudiStackedBar
 *   label="Budget used"
 *   segments={[
 *     { label: 'Rent', value: 1200 },
 *     { label: 'Food', value: 480 },
 *     { label: 'Fun', value: 140 },
 *   ]}
 *   maxValue={2500}
 *   formatValue={(value) => `$${value}`}
 * />
 * ```
 */
export function RudiStackedBar({
  label,
  labelHidden = false,
  segments,
  maxValue,
  size = 'md',
  showLegend = true,
  formatValue = String,
  className,
}: RudiStackedBarProps) {
  const labelId = useId()
  const values = segments.map((segment) => clean(segment.value))
  const sum = values.reduce((total, value) => total + value, 0)
  // The track can't hold more than 100%, so an overflow scales the parts down together.
  const whole = Math.max(maxValue !== undefined ? clean(maxValue) : sum, sum)
  const summary = segments
    .map((segment, i) => `${segment.label} ${formatValue(values[i])}`)
    .join(', ')

  // Both the bar and the legend take their color from here, so they agree by construction.
  const colorStyle = (segment: RudiStackedBarSegment, i: number) =>
    ({
      '--stacked-bar-item-color':
        segment.color ?? `var(--rudi-component-stacked-bar-series-${(i % SERIES_COUNT) + 1})`,
    }) as React.CSSProperties

  return (
    <div
      role="group"
      aria-labelledby={labelId}
      className={cn('rudi-stacked-bar', `rudi-stacked-bar--${size}`, className)}
    >
      {labelHidden ? (
        <VisuallyHidden>
          <span id={labelId}>{label}</span>
        </VisuallyHidden>
      ) : (
        <span id={labelId} className="rudi-stacked-bar__label">
          {label}
        </span>
      )}
      <div
        className="rudi-stacked-bar__track"
        // The legend lists the same parts as text, so the bar is skipped when it shows.
        {...(showLegend ? { 'aria-hidden': true } : { role: 'img', 'aria-label': summary })}
      >
        {segments.map((segment, i) =>
          values[i] > 0 ? (
            <span
              key={`${segment.label}-${i}`}
              className="rudi-stacked-bar__segment"
              style={{ flexBasis: `${(values[i] / whole) * 100}%`, ...colorStyle(segment, i) }}
            />
          ) : null,
        )}
      </div>
      {showLegend && (
        <ul className="rudi-stacked-bar__legend">
          {segments.map((segment, i) => (
            <li key={`${segment.label}-${i}`} className="rudi-stacked-bar__legend-item" style={colorStyle(segment, i)}>
              <span className="rudi-stacked-bar__swatch" aria-hidden="true" />
              <span className="rudi-stacked-bar__legend-label">{segment.label}</span>
              <span className="rudi-stacked-bar__legend-value">{formatValue(values[i])}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
