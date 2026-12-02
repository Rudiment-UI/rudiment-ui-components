import { render, screen, within } from '@testing-library/react'
import { axe } from 'vitest-axe'
import { describe, it, expect, vi } from 'vitest'
import { RudiBarChart } from './BarChart'

vi.mock('recharts', async () => {
  const actual = await vi.importActual<typeof import('recharts')>('recharts')
  return {
    ...actual,
    ResponsiveContainer: ({ children }: { children: React.ReactNode }) => (
      <div style={{ width: 500, height: 300 }}>{children}</div>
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
    expect(table).toHaveClass('rudi-chart__data')
    expect(within(table).getAllByRole('columnheader').map((c) => c.textContent)).toEqual(['month', 'sales', 'returns'])
    expect(within(table).getAllByRole('row')).toHaveLength(4)
    expect(within(table).getAllByRole('rowheader')[0]).toHaveTextContent('Jan')
  })

  it('does not render a live region for hover tooltips', () => {
    const { container } = render(<RudiBarChart data={sampleData} dataKeys={['sales', 'returns']} indexKey="month" label="Monthly sales" />)
    expect(container.querySelector('[aria-live]')).toBeNull()
  })
})
