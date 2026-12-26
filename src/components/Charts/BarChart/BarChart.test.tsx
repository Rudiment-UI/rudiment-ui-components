import { cloneElement } from 'react'
import { render, screen, within } from '@testing-library/react'
import { axe } from 'vitest-axe'
import { describe, it, expect, vi } from 'vitest'
import { RudiBarChart } from './BarChart'

vi.mock('recharts', async () => {
  const actual = await vi.importActual<typeof import('recharts')>('recharts')
  return {
    ...actual,
    ResponsiveContainer: ({ children }: { children: React.ReactElement<{ width?: number; height?: number }> }) => (
      <div style={{ width: 500, height: 300 }}>
        {cloneElement(children, { width: 500, height: 300 })}
      </div>
    ),
  }
})

const sampleData = [
  { month: 'Jan', sales: 400, returns: 50 },
  { month: 'Feb', sales: 300, returns: 40 },
  { month: 'Mar', sales: 500, returns: 60 },
]

describe('BarChart', () => {
  it('renders with accessible label', () => {
    render(
      <RudiBarChart
        data={sampleData}
        dataKeys={['sales']}
        indexKey="month"
        label="Monthly sales"
      />,
    )
    expect(screen.getByRole('img', { name: 'Monthly sales' })).toBeInTheDocument()
  })

  it('applies rudi-chart class', () => {
    const { container } = render(
      <RudiBarChart
        data={sampleData}
        dataKeys={['sales']}
        indexKey="month"
        label="Sales"
      />,
    )
    expect(container.firstChild).toHaveClass('rudi-chart')
  })

  it('merges custom className', () => {
    const { container } = render(
      <RudiBarChart
        data={sampleData}
        dataKeys={['sales']}
        indexKey="month"
        label="Sales"
        className="my-chart"
      />,
    )
    expect(container.firstChild).toHaveClass('rudi-chart')
    expect(container.firstChild).toHaveClass('my-chart')
  })

  it('has no accessibility violations', async () => {
    const { container } = render(
      <RudiBarChart
        data={sampleData}
        dataKeys={['sales']}
        indexKey="month"
        label="Monthly sales"
      />,
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  it('exposes the data as a hidden table captioned with the label', () => {
    render(<RudiBarChart data={sampleData} dataKeys={['sales', 'returns']} indexKey="month" label="Monthly sales" />)
    const table = screen.getByRole('table', { name: 'Monthly sales' })
    expect(table.parentElement).toHaveClass('rudi-chart__data')
    expect(within(table).getAllByRole('columnheader').map((c) => c.textContent)).toEqual(['month', 'sales', 'returns'])
    expect(within(table).getAllByRole('row')).toHaveLength(4)
    expect(within(table).getAllByRole('rowheader')[0]).toHaveTextContent('Jan')
  })

  it('does not render a live region for hover tooltips', () => {
    const { container } = render(<RudiBarChart data={sampleData} dataKeys={['sales', 'returns']} indexKey="month" label="Monthly sales" />)
    expect(container.querySelector('[aria-live]')).toBeNull()
  })

  const swatchFills = (container: HTMLElement) =>
    [...container.querySelectorAll('.recharts-legend-item')].map((item) => ({
      text: item.textContent,
      fill: item.querySelector('.recharts-legend-icon')?.getAttribute('fill'),
    }))

  it('colors series from `colors`, in the legend too', () => {
    const { container } = render(
      <RudiBarChart
        data={sampleData}
        dataKeys={['sales', 'returns']}
        indexKey="month"
        label="Sales"
        colors={{ returns: 'rgb(9, 8, 7)' }}
      />,
    )
    const fills = swatchFills(container)
    expect(fills.find((f) => f.text === 'returns')?.fill).toBe('rgb(9, 8, 7)')
    expect(fills.find((f) => f.text === 'sales')?.fill).not.toBe('rgb(9, 8, 7)')
  })

  it('leaves a series out of the legend when getBarColor makes its bars differ', () => {
    const { container } = render(
      <RudiBarChart
        data={sampleData}
        dataKeys={['sales', 'returns']}
        indexKey="month"
        label="Sales"
        getBarColor={(row, key) => (key === 'sales' && row.month === 'Mar' ? 'rgb(1, 1, 1)' : undefined)}
      />,
    )
    expect(swatchFills(container).map((f) => f.text)).toEqual(['returns'])
  })

  it('lists a series with the color its bars share, and hides an all-mixed legend', () => {
    const { container, rerender } = render(
      <RudiBarChart
        data={sampleData}
        dataKeys={['sales']}
        indexKey="month"
        label="Sales"
        getBarColor={() => 'rgb(4, 5, 6)'}
      />,
    )
    expect(swatchFills(container)).toEqual([{ text: 'sales', fill: 'rgb(4, 5, 6)' }])
    rerender(
      <RudiBarChart
        data={sampleData}
        dataKeys={['sales']}
        indexKey="month"
        label="Sales"
        getBarColor={(row) => (row.month === 'Jan' ? 'rgb(1, 1, 1)' : undefined)}
      />,
    )
    expect(container.querySelector('.recharts-legend-wrapper')).toBeNull()
  })

  it('keeps raw values in the data table', () => {
    render(
      <RudiBarChart
        data={sampleData}
        dataKeys={['sales']}
        indexKey="month"
        label="Sales"
        formatYTick={(v) => `${v}k`}
        formatXTick={(v) => `x${v}`}
      />,
    )
    const table = screen.getByRole('table', { name: 'Sales' })
    expect(within(table).getByRole('cell', { name: '400' })).toBeInTheDocument()
    expect(within(table).getAllByRole('rowheader')[0]).toHaveTextContent('Jan')
  })
})
