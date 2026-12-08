import { useRef } from 'react'
import {
  BarChart as RechartsBarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import { useChartTheme } from '@/hooks/useChartTheme'
import { cn } from '@/utils/cn'
import { ChartDataTable } from '../ChartDataTable'
import { ChartTooltipContent, type RudiChartTooltipPayload } from '../ChartTooltip'
import '../charts.css'

/** Props for `RudiBarChart`. */
export interface RudiBarChartProps {
  /** Row data. Values may be `null` to represent gaps in a series. Strongly-typed data objects are accepted directly, with no cast required. */
  data: Array<Record<string, string | number | null>>
  /** Keys of `data` rows to plot, one bar series each. Colors come from the chart theme in order, unless `colors` or `getBarColor` sets them. */
  dataKeys: string[]
  /** Key of `data` rows used for the category axis labels. */
  indexKey: string
  /**
   * `vertical` draws upright columns with categories along the x axis; `horizontal` draws sideways bars with categories along the y axis.
   * @default 'vertical'
   */
  layout?: 'vertical' | 'horizontal'
  /**
   * Stacks the series instead of placing them side by side.
   * @default false
   */
  stacked?: boolean
  /**
   * Shows the series legend.
   * @default true
   */
  showLegend?: boolean
  /**
   * Shows grid lines along the value axis.
   * @default true
   */
  showGrid?: boolean
  /**
   * Colors by data key, as any CSS color, including `var(--rudi-...)`. A key without an entry keeps its chart theme color.
   * The legend, tooltip and bars all use it.
   */
  colors?: Record<string, string>
  /**
   * Colors single bars, for example one color per category. Return `undefined` to keep the series color (from `colors` or the chart theme).
   * The tooltip shows the color drawn for the hovered bar.
   * The legend has one swatch per series, so it lists a series only while all of its bars share one color. If `getBarColor` makes the bars of a series differ, that series is left out of the legend: label the bars on the axis instead, or hide the legend.
   */
  getBarColor?: (row: Record<string, string | number | null>, dataKey: string) => string | undefined
  /**
   * Values at which the value axis draws ticks and grid lines. In a `horizontal` chart the value axis is the horizontal one.
   * The value axis extends to include them.
   * Without it Recharts picks the ticks.
   */
  yTicks?: number[]
  /**
   * Formats each tick label of the value axis, which is the y axis in a `vertical` chart and the x axis in a `horizontal` one. The names follow the data, not the screen: `y` is always the value, `x` always the category.
   * The axis widens to fit the longest label. The tooltip and the hidden data table keep the raw values.
   */
  formatYTick?: (value: number) => string
  /**
   * Formats each tick label of the category axis, which is the x axis in a `vertical` chart and the y axis in a `horizontal` one. It receives the row's `indexKey` value.
   * In a `horizontal` chart the axis widens to fit the longest label. The tooltip heading and the hidden data table keep the raw value.
   */
  formatXTick?: (value: string | number) => string
  /**
   * Renders the tooltip content yourself. It receives the hovered category and one item per series, with the name, raw value, formatted value and the color drawn for the hovered bar.
   * Return only the content: the chart draws the tooltip box (background, border, padding) from its tokens.
   */
  renderTooltip?: (payload: RudiChartTooltipPayload) => React.ReactNode
  /**
   * Chart height in px.
   * @default 300
   */
  height?: number
  /** Accessible name describing the chart. */
  label: string
  /** Extra class names, merged with the component's own classes rather than replacing them. */
  className?: string
}

/**
 * Bar chart with one series per data key, built on Recharts and the library chart theme. Use `RudiLineChart` for trends over time.
 * `label` is required; the graphic is exposed as a single `role="img"` with that name, so summarize the data in it. A visually hidden table (captioned with `label`, one row per data point) carries the exact values for screen readers. It fills its container's width.
 * @example
 * ```tsx
 * <RudiBarChart
 *   label="Orders per month"
 *   data={[{ month: 'Jan', orders: 12 }, { month: 'Feb', orders: 18 }]}
 *   indexKey="month"
 *   dataKeys={['orders']}
 * />
 * ```
 */
export function RudiBarChart({
  data,
  dataKeys,
  indexKey,
  layout = 'vertical',
  stacked = false,
  showLegend = true,
  showGrid = true,
  colors,
  getBarColor,
  yTicks,
  formatYTick,
  formatXTick,
  renderTooltip,
  height = 300,
  label,
  className,
}: RudiBarChartProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const theme = useChartTheme(rootRef)
  const seriesColor = (key: string, i: number) => colors?.[key] ?? theme.colors[i % theme.colors.length]
  const barColor = (row: Record<string, string | number | null>, key: string, i: number) =>
    getBarColor?.(row, key) ?? seriesColor(key, i)
  // A series has one legend swatch, so it is listed only while its bars share a color.
  const hasMixedColors = (key: string, i: number) =>
    getBarColor !== undefined && new Set(data.map((row) => barColor(row, key, i))).size > 1
  const legendColor = (key: string, i: number) =>
    getBarColor && data.length > 0 ? barColor(data[0], key, i) : seriesColor(key, i)
  const formatCategory = (value: string | number) => (formatXTick ? formatXTick(value) : String(value))
  const tooltipBox = {
    backgroundColor: theme.tooltipBg,
    color: theme.tooltipText,
    border: `1px solid ${theme.tooltipBorder}`,
    borderRadius: '0.375rem',
  }
  const valueDomain =
    yTicks && yTicks.length > 0
      ? ([
          (dataMin: number) => Math.min(dataMin, 0, ...yTicks),
          (dataMax: number) => Math.max(dataMax, ...yTicks),
        ] as unknown as [number, number])
      : undefined
  const valueAxisProps = {
    tick: { fill: theme.axisColor },
    ticks: yTicks,
    domain: valueDomain,
    // A custom label can be longer than the default 60px, so measure instead.
    width: formatYTick && layout !== 'horizontal' ? ('auto' as const) : undefined,
    tickFormatter: formatYTick ? (value: number) => formatYTick(value) : undefined,
  }
  const needsCustomTooltip = renderTooltip !== undefined || getBarColor !== undefined
  const colorForEntry = (entry: { dataKey?: unknown; payload?: unknown }) => {
    const key = String(entry.dataKey ?? '')
    const i = dataKeys.indexOf(key)
    return i < 0 ? undefined : barColor(entry.payload as Record<string, string | number | null>, key, i)
  }

  const isHorizontal = layout === 'horizontal'
  // Recharts gives the category axis a fixed 60px, which clips names like
  // "Economy International". Size it to the longest label instead (capped).
  const categoryWidth = isHorizontal
    ? Math.min(
        220,
        Math.max(60, ...data.map((row) => formatCategory(row[indexKey] ?? '').length * 8 + 24)),
      )
    : undefined

  return (
    <div ref={rootRef} className={cn('rudi-chart', className)}>
      <div role="img" aria-label={label}>
      <ResponsiveContainer width="100%" height={height}>
        <RechartsBarChart
          data={data}
          // The data table below carries the numbers; the layer's live tooltip would announce on every hover.
          accessibilityLayer={false}
          layout={isHorizontal ? 'vertical' : 'horizontal'}
        >
          {showGrid && (
            <CartesianGrid
              strokeDasharray="3 3"
              stroke={theme.gridColor}
              // Grid lines run across the value axis only.
              vertical={isHorizontal}
              horizontal={!isHorizontal}
            />
          )}
          {isHorizontal ? (
            <>
              <XAxis type="number" {...valueAxisProps} width={undefined} />
              <YAxis
                dataKey={indexKey}
                type="category"
                width={categoryWidth}
                tick={{ fill: theme.axisColor }}
                tickFormatter={formatXTick ? (value) => formatXTick(value) : undefined}
              />
            </>
          ) : (
            <>
              <XAxis
                dataKey={indexKey}
                tick={{ fill: theme.axisColor }}
                tickFormatter={formatXTick ? (value) => formatXTick(value) : undefined}
              />
              <YAxis {...valueAxisProps} />
            </>
          )}
          <Tooltip
            content={
              needsCustomTooltip ? (
                <ChartTooltipContent
                  renderTooltip={renderTooltip}
                  colorFor={colorForEntry}
                  contentStyle={tooltipBox}
                />
              ) : undefined
            }
            contentStyle={tooltipBox}
          />
          {showLegend && !dataKeys.every((key, i) => hasMixedColors(key, i)) && (
            <Legend
              wrapperStyle={{ color: theme.legendColor }}
              // Recharts colours each label like its series; keep the swatch coloured
              // and the text readable (series hues can fall well under 4.5:1).
              formatter={(value) => <span style={{ color: theme.legendColor }}>{value}</span>}
            />
          )}
          {dataKeys.map((key, i) => (
            <Bar
              key={key}
              dataKey={key}
              fill={legendColor(key, i)}
              legendType={hasMixedColors(key, i) ? 'none' : undefined}
              stackId={stacked ? 'stack' : undefined}
              radius={[2, 2, 0, 0]}
            >
              {getBarColor &&
                data.map((row, rowIndex) => <Cell key={rowIndex} fill={barColor(row, key, i)} />)}
            </Bar>
          ))}
        </RechartsBarChart>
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
