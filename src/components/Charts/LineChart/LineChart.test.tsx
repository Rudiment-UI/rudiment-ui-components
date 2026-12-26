import { cloneElement } from 'react'
import { render, screen, within } from '@testing-library/react'
import { axe } from 'vitest-axe'
import { describe, it, expect, vi } from 'vitest'
import { RudiLineChart } from './LineChart'

vi.mock('recharts', async () => {
  const actual = await vi.importActual<typeof import('recharts')>('recharts')
  return {
    ...actual,
    // Give the chart a real size so Recharts renders its SVG in jsdom.
    ResponsiveContainer: ({ children }: { children: React.ReactElement<{ width?: number; height?: number }> }) => (
      <div style={{ width: 500, height: 300 }}>
        {cloneElement(children, { width: 500, height: 300 })}
      </div>
    ),
  }
})

const sampleData = [
  { month: 'Jan', revenue: 4000, profit: 2400 },
  { month: 'Feb', revenue: 3000, profit: 1398 },
  { month: 'Mar', revenue: 5000, profit: 3200 },
]

describe('LineChart', () => {
  it('renders with accessible label', () => {
    render(
      <RudiLineChart
        data={sampleData}
        dataKeys={['revenue']}
        indexKey="month"
        label="Revenue trend"
      />,
    )
    expect(screen.getByRole('img', { name: 'Revenue trend' })).toBeInTheDocument()
  })

  it('applies rudi-chart class', () => {
    const { container } = render(
      <RudiLineChart
        data={sampleData}
        dataKeys={['revenue']}
        indexKey="month"
        label="Revenue"
      />,
    )
    expect(container.firstChild).toHaveClass('rudi-chart')
  })

  it('merges custom className', () => {
    const { container } = render(
      <RudiLineChart
        data={sampleData}
        dataKeys={['revenue']}
        indexKey="month"
        label="Revenue"
        className="my-chart"
      />,
    )
    expect(container.firstChild).toHaveClass('rudi-chart')
    expect(container.firstChild).toHaveClass('my-chart')
  })

  it('has no accessibility violations', async () => {
    const { container } = render(
      <RudiLineChart
        data={sampleData}
        dataKeys={['revenue']}
        indexKey="month"
        label="Revenue trend"
      />,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
  it('draws labelled reference lines', () => {
    const { container } = render(
      <RudiLineChart
        data={[
          { t: '00:00', probe: -191 },
          { t: '01:00', probe: -190 },
        ]}
        dataKeys={['probe']}
        indexKey="t"
        label="Probe temperature"
        unit="°C"
        yDomain={[-200, -100]}
        referenceLines={[{ y: -150, label: 'Set-point', tone: 'error' }]}
      />,
    )
    expect(container.querySelector('.recharts-reference-line')).toBeInTheDocument()
    expect(screen.getByText('Set-point')).toBeInTheDocument()
    expect(screen.getByText('-150°C')).toBeInTheDocument()
  })

  it('exposes the data as a hidden table captioned with the label', () => {
    render(<RudiLineChart data={sampleData} dataKeys={['revenue', 'profit']} indexKey="month" label="Revenue trend" />)
    const table = screen.getByRole('table', { name: 'Revenue trend' })
    expect(table.parentElement).toHaveClass('rudi-chart__data')
    expect(within(table).getAllByRole('columnheader').map((c) => c.textContent)).toEqual(['month', 'revenue', 'profit'])
    expect(within(table).getAllByRole('row')).toHaveLength(4)
    expect(within(table).getAllByRole('rowheader')[0]).toHaveTextContent('Jan')
  })

  it('does not render a live region for hover tooltips', () => {
    const { container } = render(<RudiLineChart data={sampleData} dataKeys={['revenue', 'profit']} indexKey="month" label="Revenue trend" />)
    expect(container.querySelector('[aria-live]')).toBeNull()
  })

  it('draws an area under each line only with showArea', () => {
    const { container, rerender } = render(
      <RudiLineChart data={sampleData} dataKeys={['revenue']} indexKey="month" label="Revenue" />,
    )
    expect(container.querySelector('.recharts-area')).toBeNull()
    expect(container.querySelector('.recharts-line')).toBeInTheDocument()
    rerender(<RudiLineChart data={sampleData} dataKeys={['revenue']} indexKey="month" label="Revenue" showArea />)
    expect(container.querySelector('.recharts-area')).toBeInTheDocument()
  })

  it('colors a series from `colors`, in the line and the legend', () => {
    const { container } = render(
      <RudiLineChart
        data={sampleData}
        dataKeys={['revenue', 'profit']}
        indexKey="month"
        label="Revenue"
        colors={{ profit: 'rgb(9, 8, 7)' }}
      />,
    )
    const strokes = [...container.querySelectorAll('.recharts-line-curve')].map((el) => el.getAttribute('stroke'))
    expect(strokes[1]).toBe('rgb(9, 8, 7)')
    expect(strokes[0]).not.toBe('rgb(9, 8, 7)')
    const swatches = [...container.querySelectorAll('.recharts-legend-item .recharts-legend-icon')].map((el) =>
      el.getAttribute('stroke'),
    )
    expect(swatches).toContain('rgb(9, 8, 7)')
  })
})
