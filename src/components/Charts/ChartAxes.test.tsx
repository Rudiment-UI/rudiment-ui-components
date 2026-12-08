import { cloneElement } from 'react'
import { render } from '@testing-library/react'
import { beforeEach, describe, it, expect, vi } from 'vitest'
import { RudiLineChart } from './LineChart/LineChart'
import { RudiBarChart } from './BarChart/BarChart'

// jsdom does no layout, so Recharts draws no tick labels. Record the props each axis receives instead.
type AxisProps = {
  dataKey?: string
  type?: string
  ticks?: number[]
  width?: number | 'auto'
  unit?: string
  domain?: unknown[]
  tickFormatter?: (value: never, index: number) => string
}
const axes: { x: AxisProps[]; y: AxisProps[] } = { x: [], y: [] }

vi.mock('recharts', async () => {
  const actual = await vi.importActual<typeof import('recharts')>('recharts')
  return {
    ...actual,
    XAxis: (props: AxisProps) => (axes.x.push(props), null),
    YAxis: (props: AxisProps) => (axes.y.push(props), null),
    ResponsiveContainer: ({ children }: { children: React.ReactElement<{ width?: number; height?: number }> }) => (
      <div>{cloneElement(children, { width: 500, height: 300 })}</div>
    ),
  }
})

const data = [
  { day: 'Mon', mood: 3 },
  { day: 'Tue', mood: 5 },
]
const last = (list: AxisProps[]) => list[list.length - 1]
const format = (axis: AxisProps, value: number | string) => axis.tickFormatter!(value as never, 0)

beforeEach(() => {
  axes.x = []
  axes.y = []
})

describe('RudiLineChart axes', () => {
  it('keeps today\'s axes by default', () => {
    render(<RudiLineChart data={data} dataKeys={['mood']} indexKey="day" label="Mood" />)
    expect(last(axes.y)).toMatchObject({ ticks: undefined, width: undefined, tickFormatter: undefined, unit: undefined })
    expect(last(axes.x).tickFormatter).toBeUndefined()
  })

  it('formats y ticks, widens the axis, and drops the unit from ticks', () => {
    render(
      <RudiLineChart
        data={data}
        dataKeys={['mood']}
        indexKey="day"
        label="Mood"
        yTicks={[1, 5]}
        formatYTick={(v) => (v === 5 ? 'Very happy' : 'Sad')}
        unit="pts"
      />,
    )
    const y = last(axes.y)
    expect(y.ticks).toEqual([1, 5])
    expect(y.width).toBe('auto')
    expect(y.unit).toBeUndefined()
    expect(format(y, 5)).toBe('Very happy')
  })

  it('extends the domain to include yTicks, but yDomain wins', () => {
    const { rerender } = render(
      <RudiLineChart data={data} dataKeys={['mood']} indexKey="day" label="Mood" yTicks={[1, 9]} />,
    )
    const [lo, hi] = last(axes.y).domain as Array<(n: number) => number>
    expect(lo(3)).toBe(1)
    expect(hi(5)).toBe(9)
    rerender(<RudiLineChart data={data} dataKeys={['mood']} indexKey="day" label="Mood" yTicks={[1, 9]} yDomain={[0, 5]} />)
    expect(last(axes.y).domain).toEqual([0, 5])
  })

  it('keeps the unit on ticks without formatYTick', () => {
    render(<RudiLineChart data={data} dataKeys={['mood']} indexKey="day" label="Mood" unit="pts" />)
    expect(last(axes.y).unit).toBe('pts')
  })

  it('formats x ticks', () => {
    render(<RudiLineChart data={data} dataKeys={['mood']} indexKey="day" label="Mood" formatXTick={(v) => `<${v}>`} />)
    expect(format(last(axes.x), 'Mon')).toBe('<Mon>')
  })
})

describe('RudiBarChart axes', () => {
  it('formats the value axis (y) and the category axis (x) in a vertical chart', () => {
    render(
      <RudiBarChart
        data={data}
        dataKeys={['mood']}
        indexKey="day"
        label="Mood"
        yTicks={[0, 5]}
        formatYTick={(v) => `${v}!`}
        formatXTick={(v) => `<${v}>`}
      />,
    )
    expect(format(last(axes.y), 5)).toBe('5!')
    expect(last(axes.y).ticks).toEqual([0, 5])
    expect(last(axes.y).width).toBe('auto')
    expect(format(last(axes.x), 'Mon')).toBe('<Mon>')
  })

  it('keeps y as the value and x as the category in a horizontal chart, so the axes swap sides', () => {
    render(
      <RudiBarChart
        data={data}
        dataKeys={['mood']}
        indexKey="day"
        label="Mood"
        layout="horizontal"
        yTicks={[0, 5]}
        formatYTick={(v) => `${v}!`}
        formatXTick={(v) => `<${v}>`}
      />,
    )
    // The horizontal axis carries the values; the vertical one the categories.
    expect(last(axes.x).type).toBe('number')
    expect(format(last(axes.x), 5)).toBe('5!')
    expect(last(axes.x).ticks).toEqual([0, 5])
    expect(last(axes.y).type).toBe('category')
    expect(format(last(axes.y), 'Mon')).toBe('<Mon>')
  })

  it('sizes the category axis from the formatted labels', () => {
    render(
      <RudiBarChart
        data={data}
        dataKeys={['mood']}
        indexKey="day"
        label="Mood"
        layout="horizontal"
        formatXTick={(v) => `${v} a very long label`}
      />,
    )
    expect(last(axes.y).width as number).toBeGreaterThan(100)
  })
})
