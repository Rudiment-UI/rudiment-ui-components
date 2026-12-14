import { useRef } from 'react'
import {
  LineChart as RechartsLineChart,
  AreaChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts'
import { useChartTheme } from '@/hooks/useChartTheme'
import { cn } from '@/utils/cn'
import { ChartDataTable } from '../ChartDataTable'
import { ChartTooltipContent, type RudiChartTooltipPayload } from '../ChartTooltip'
import '../charts.css'

/** Props for `RudiLineChart`. */
export interface RudiLineChartProps {
  /** Row data. Values may be `null` to represent gaps in a series (for example a burndown line that stops partway through the sprint). Strongly-typed data objects are accepted directly, with no cast required. */
  data: Array<Record<string, string | number | null>>
  /** Keys of `data` rows to plot, one line each. Colors come from the chart theme in order, unless `colors` sets one. */
  dataKeys: string[]
  /** Key of `data` rows used for the x axis labels. */
  indexKey: string
  /**
   * Draws smoothed lines instead of straight segments.
   * @default true
   */
  curved?: boolean
  /**
   * Draws a dot at each data point.
   * @default true
   */
  showDots?: boolean
  /**
   * Shows grid lines.
   * @default true
   */
  showGrid?: boolean
  /**
   * Shows the series legend.
   * @default true
   */
  showLegend?: boolean
  /**
   * Chart height in px.
   * @default 300
   */
  height?: number
  /** Accessible name describing the chart. */
  label: string
  /**
   * Horizontal guide lines, for example a temperature set-point or a target. The y axis extends to keep them in view.
   * @default []
   */
  referenceLines?: RudiChartReferenceLine[]
  /** Y-axis range; use `'auto'` for either end. Keeps reference lines in view. */
  yDomain?: [number | 'auto', number | 'auto']
  /**
   * Unit suffix for tooltip values and, unless `formatYTick` is set, y-axis ticks, for example `°C`.
   * `formatYTick` replaces the unit on the ticks only: the function returns the whole tick text. Tooltips keep the unit.
   */
  unit?: string
  /**
   * Fills the area under each line with a faint wash of its color.
   * @default false
   */
  showArea?: boolean
  /**
   * Colors by data key, as any CSS color, including `var(--rudi-...)`. A key without an entry keeps its chart theme color.
   * The legend, tooltip and line all use it.
   */
  colors?: Record<string, string>
  /**
   * Values at which the y axis draws ticks and grid lines, for example `[1, 2, 3, 4, 5]`. Unless `yDomain` is set, the y axis extends to include them.
   * Without it Recharts picks the ticks.
   */
  yTicks?: number[]
  /**
   * Formats each y-axis tick label, for example to turn `5` into `"Very happy"`. The axis widens to fit the longest label.
   * Return the whole label: it replaces the `unit` on ticks. The tooltip and the hidden data table are not affected and keep the raw values.
   */
  formatYTick?: (value: number) => string
  /**
   * Formats each x-axis tick label. It receives the row's `indexKey` value.
   * The tooltip heading and the hidden data table keep the raw value.
   */
  formatXTick?: (value: string | number) => string
  /**
   * Renders the tooltip content yourself. It receives the hovered label and one item per series, with the name, raw value, formatted value and color.
   * Return only the content: the chart draws the tooltip box (background, border, padding) from its tokens.
   */
  renderTooltip?: (payload: RudiChartTooltipPayload) => React.ReactNode
  /** Extra class names, merged with the component's own classes rather than replacing them. */
  className?: string
}

/** A horizontal guide line drawn across a `RudiLineChart`. */
export interface RudiChartReferenceLine {
  /** Value on the y axis where the line is drawn. */
  y: number
  /** Text shown on the line, at its top inline-end. */
  label: string
  /**
   * Semantic color of the line and its label.
   * @default 'default'
   */
  tone?: 'default' | 'success' | 'warning' | 'error' | 'info'
}

/**
 * Line chart with one series per data key, built on Recharts and the library chart theme. Use `RudiBarChart` to compare categories.
 * `label` is required; the graphic is exposed as a single `role="img"` with that name, so summarize the data in it. A visually hidden table (captioned with `label`, one row per data point) carries the exact values for screen readers. It fills its container's width.
 * @example
 * ```tsx
 * <RudiLineChart
 *   label="Temperature over 24 hours"
 *   data={readings}
 *   indexKey="time"
 *   dataKeys={['temp']}
 *   unit="°C"
 *   referenceLines={[{ y: 8, label: 'Set point', tone: 'warning' }]}
 * />
 * ```
 */
export function RudiLineChart({
  data,
  dataKeys,
  indexKey,
  curved = true,
  showDots = true,
  showGrid = true,
  showLegend = true,
  height = 300,
  label,
  referenceLines = [],
  yDomain,
  unit,
  showArea = false,
  colors,
  yTicks,
  formatYTick,
  formatXTick,
  renderTooltip,
  className,
}: RudiLineChartProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const theme = useChartTheme(rootRef)
  const tooltipBox = {
    backgroundColor: theme.tooltipBg,
    color: theme.tooltipText,
    border: `1px solid ${theme.tooltipBorder}`,
    borderRadius: '0.375rem',
  }
  // Ticks the app picked must stay in view, unless it set the range itself.
  const domain =
    yDomain ??
    (yTicks && yTicks.length > 0
      ? ([
          (dataMin: number) => Math.min(dataMin, ...yTicks),
          (dataMax: number) => Math.max(dataMax, ...yTicks),
        ] as unknown as [number, number])
      : undefined)
  // LineChart does not draw Area series, and AreaChart does not draw Line series.
  const ChartComponent = showArea ? AreaChart : RechartsLineChart
  const SeriesComponent = showArea ? Area : Line
  const customTooltip = renderTooltip !== undefined

  return (
    <div ref={rootRef} className={cn('rudi-chart', className)}>
      <div role="img" aria-label={label}>
      <ResponsiveContainer width="100%" height={height}>
        <ChartComponent
          data={data}
          // The data table below carries the numbers; the layer's live tooltip would announce on every hover.
          accessibilityLayer={false}
        >
          {showGrid && (
            <CartesianGrid
              strokeDasharray="3 3"
              stroke={theme.gridColor}
            />
          )}
          <XAxis
            dataKey={indexKey}
            tick={{ fill: theme.axisColor }}
            tickFormatter={formatXTick ? (value) => formatXTick(value) : undefined}
          />
          <YAxis
            tick={{ fill: theme.axisColor }}
            domain={domain}
            ticks={yTicks}
            // A custom label can be longer than the default 60px, so measure instead.
            width={formatYTick ? 'auto' : undefined}
            unit={formatYTick ? undefined : unit}
            tickFormatter={formatYTick ? (value) => formatYTick(value) : undefined}
          />
          <Tooltip
            content={
              customTooltip ? (
                <ChartTooltipContent
                  renderTooltip={renderTooltip}
                  formatValue={(value) => (unit && value !== null ? `${value}${unit}` : String(value ?? ''))}
                />
              ) : undefined
            }
            contentStyle={tooltipBox}
            formatter={unit ? (value) => `${value}${unit}` : undefined}
          />
          {showLegend && (
            <Legend
              wrapperStyle={{ color: theme.legendColor }}
              // Recharts colors each label like its series; keep the swatch colored
              // and the text readable (series hues can fall well under 4.5:1).
              formatter={(value) => <span style={{ color: theme.legendColor }}>{value}</span>}
            />
          )}
          {referenceLines.map((line) => (
            <ReferenceLine
              key={`${line.y}-${line.label}`}
              y={line.y}
              stroke={theme.tones[line.tone ?? 'default']}
              strokeDasharray="6 4"
              ifOverflow="extendDomain"
              label={{ value: line.label, position: 'insideTopRight', fill: theme.tones[line.tone ?? 'default'] }}
            />
          ))}
          {dataKeys.map((key, i) => {
            const color = colors?.[key] ?? theme.colors[i % theme.colors.length]
            return (
              <SeriesComponent
                key={key}
                type={curved ? 'monotone' : 'linear'}
                dataKey={key}
                stroke={color}
                {...(showArea ? { fill: color } : {})}
                dot={showDots}
                strokeWidth={2}
                activeDot={{ r: 5 }}
              />
            )
          })}
        </ChartComponent>
      </ResponsiveContainer>
      </div>
      <ChartDataTable
        caption={label}
        columns={[indexKey, ...dataKeys]}
        rows={data.map((row) => [row[indexKey], ...dataKeys.map((key) => row[key])])}
      />
    </div>
  )
}
