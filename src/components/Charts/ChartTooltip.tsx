import { DefaultTooltipContent } from 'recharts'
import type { TooltipContentProps } from 'recharts'

/** One row of a chart tooltip: a series, bar or slice at the hovered position. */
export interface RudiChartTooltipItem {
  /** Series or slice name. */
  name: string
  /** The raw value from your data, or `null` for a gap. */
  value: string | number | null
  /** The value as the chart's own tooltip would print it, including the `unit` if the chart has one. */
  formattedValue: string
  /** The CSS color drawn for this item. Matches the mark on the chart. */
  color: string
}

/** What a chart passes to its `renderTooltip` function. */
export interface RudiChartTooltipPayload {
  /** The hovered category or x value. `undefined` on a donut chart. */
  label: string | number | undefined
  /** One item per series (line and bar charts) or the hovered slice (donut chart). */
  items: RudiChartTooltipItem[]
}

type ContentProps = Partial<TooltipContentProps>

interface ChartTooltipContentProps extends ContentProps {
  /** The consumer's renderer. Without it the default tooltip is drawn. */
  renderTooltip?: (payload: RudiChartTooltipPayload) => React.ReactNode
  /** Resolves the drawn color of a payload entry, when it differs from the entry's own. */
  colorFor?: (entry: NonNullable<ContentProps['payload']>[number]) => string | undefined
  /** Formats a raw value for `formattedValue`. */
  formatValue?: (value: string | number | null) => string
  /** Style for the default tooltip box. */
  contentStyle?: React.CSSProperties
}

/**
 * Tooltip body shared by the charts. Passed to Recharts as an element so its identity is stable between renders.
 * @internal
 */
export function ChartTooltipContent({
  active,
  payload,
  label,
  renderTooltip,
  colorFor,
  formatValue,
  contentStyle,
}: ChartTooltipContentProps) {
  if (!active || !payload || payload.length === 0) return null

  const items: RudiChartTooltipItem[] = payload.map((entry) => {
    const value =
      typeof entry.value === 'number' || typeof entry.value === 'string' ? entry.value : null
    return {
      name: String(entry.name ?? entry.dataKey ?? ''),
      value,
      formattedValue: formatValue ? formatValue(value) : String(value ?? ''),
      color: colorFor?.(entry) ?? entry.color ?? entry.fill ?? '',
    }
  })

  if (renderTooltip) {
    return (
      <div className="rudi-chart__tooltip">
        {renderTooltip({ label: typeof label === 'object' ? undefined : label, items })}
      </div>
    )
  }

  return (
    <DefaultTooltipContent
      label={label}
      contentStyle={contentStyle}
      payload={payload.map((entry, i) => ({ ...entry, color: items[i].color }))}
    />
  )
}
