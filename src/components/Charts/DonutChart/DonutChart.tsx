import { useRef } from 'react'
import {
  PieChart,
  Pie,
  Cell,
  Label,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import { VisuallyHidden } from 'react-aria'
import { useChartTheme } from '@/hooks/useChartTheme'
import { cn } from '@/utils/cn'
import { ChartDataTable } from '../ChartDataTable'
import { ChartTooltipContent, type RudiChartTooltipPayload } from '../ChartTooltip'
import '../charts.css'

/** One slice of a `RudiDonutChart`. */
export interface RudiDonutChartDatum {
  /** Slice name, used in the legend, tooltip, and slice labels. */
  name: string
  /** Size of the slice, relative to the sum of all values. */
  value: number
  /**
   * Color of the slice, as any CSS color, including `var(--rudi-...)`. Without it the slice takes the next chart theme color by position.
   * The legend and tooltip use it too.
   */
  color?: string
}

/** Props for `RudiDonutChart`. */
export interface RudiDonutChartProps {
  /** Slices to draw, in order. */
  data: RudiDonutChartDatum[]
  /**
   * Radius of the center hole in px. The ring is `thickness` px thick.
   * @default 60
   */
  innerRadius?: number
  /**
   * Thickness of the ring in px.
   * @default 30
   */
  thickness?: number
  /**
   * Content shown in the middle of the ring, such as a total and its caption. It stays centered on the ring whether the legend is shown or not, and is clipped to the hole rather than spilling over the ring.
   * Keep it to short text. Pointer events pass through it to the chart. Screen readers get it once, as a visually hidden copy after the chart's data table, because the graphic itself is hidden from them; so it is rendered twice and should not contain interactive elements or ids.
   */
  centerContent?: React.ReactNode
  /**
   * Renders the tooltip content yourself. It receives the hovered slice as the only item, with its name, raw value, formatted value and color.
   * Return only the content: the chart draws the tooltip box (background, border, padding) from its tokens.
   */
  renderTooltip?: (payload: RudiChartTooltipPayload) => React.ReactNode
  /**
   * Shows each slice's name beside it.
   * @default false
   */
  showLabels?: boolean
  /**
   * Shows the legend.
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
  /** Extra class names, merged with the component's own classes rather than replacing them. */
  className?: string
}

/**
 * Donut chart showing parts of a whole, built on Recharts and the library chart theme. Slice colors come from the chart theme in order, unless a slice sets `color`.
 * `label` is required; the graphic is exposed as a single `role="img"` with that name, so summarize the data in it. A visually hidden table (captioned with `label`, one row per data point) carries the exact values for screen readers.
 * @example
 * ```tsx
 * <RudiDonutChart label="Tickets by status" data={[{ name: 'Open', value: 14 }, { name: 'Closed', value: 52 }]} />
 * ```
 */
export function RudiDonutChart({
  data,
  innerRadius = 60,
  thickness = 30,
  centerContent,
  renderTooltip,
  showLabels = false,
  showLegend = true,
  height = 300,
  label,
  className,
}: RudiDonutChartProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const theme = useChartTheme(rootRef)

  return (
    <div ref={rootRef} className={cn('rudi-chart', className)}>
      <div role="img" aria-label={label}>
      <ResponsiveContainer width="100%" height={height}>
        <PieChart
          // The data table below carries the numbers; the layer's live tooltip would announce on every hover.
          accessibilityLayer={false}
        >
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={innerRadius}
            outerRadius={innerRadius + thickness}
            paddingAngle={2}
            label={showLabels ? ({ name }) => name : false}
          >
            {data.map((slice, i) => (
              <Cell
                key={i}
                fill={slice.color ?? theme.colors[i % theme.colors.length]}
              />
            ))}
            {centerContent !== undefined && centerContent !== null && (
              <Label
                position="center"
                content={({ viewBox }) => {
                  // Recharts hands the label the plot area (the chart minus the legend), which is also what the pie centers on.
                  const { x, y, width, height } = (viewBox ?? {}) as {
                    x?: number
                    y?: number
                    width?: number
                    height?: number
                  }
                  if (x === undefined || y === undefined || width === undefined || height === undefined) return null
                  const cx = x + width / 2
                  const cy = y + height / 2
                  // The largest square that fits inside the hole.
                  const side = innerRadius * Math.SQRT2
                  return (
                    <foreignObject
                      x={cx - side / 2}
                      y={cy - side / 2}
                      width={side}
                      height={side}
                      style={{ pointerEvents: 'none' }}
                    >
                      <div className="rudi-donut-chart__center">{centerContent}</div>
                    </foreignObject>
                  )
                }}
              />
            )}
          </Pie>
          <Tooltip
            content={
              renderTooltip ? (
                <ChartTooltipContent
                  renderTooltip={renderTooltip}
                  colorFor={(entry) => (entry.payload as { fill?: string } | undefined)?.fill}
                />
              ) : undefined
            }
            contentStyle={{
              backgroundColor: theme.tooltipBg,
              color: theme.tooltipText,
              border: `1px solid ${theme.tooltipBorder}`,
              borderRadius: '0.375rem',
            }}
          />
          {showLegend && (
            <Legend
              wrapperStyle={{ color: theme.legendColor }}
              // Recharts colours each label like its series; keep the swatch coloured
              // and the text readable (series hues can fall well under 4.5:1).
              formatter={(value) => <span style={{ color: theme.legendColor }}>{value}</span>}
            />
          )}
        </PieChart>
      </ResponsiveContainer>
      </div>
      <ChartDataTable
        caption={label}
        columns={['Name', 'Value']}
        rows={data.map((slice) => [slice.name, slice.value])}
      />
      {centerContent !== undefined && centerContent !== null && (
        <VisuallyHidden>
          <div>{centerContent}</div>
        </VisuallyHidden>
      )}
    </div>
  )
}
