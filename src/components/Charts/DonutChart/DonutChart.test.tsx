import { render, screen, within } from '@testing-library/react'
import { axe } from 'vitest-axe'
import { describe, it, expect, vi } from 'vitest'
import { RudiDonutChart } from './DonutChart'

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
  { name: 'Desktop', value: 400 },
  { name: 'Mobile', value: 300 },
  { name: 'Tablet', value: 100 },
]

describe('DonutChart', () => {
  it('renders with accessible label', () => {
    render(
      <RudiDonutChart data={sampleData} label="Device breakdown" />,
    )
    expect(screen.getByRole('img', { name: 'Device breakdown' })).toBeInTheDocument()
  })

  it('applies rudi-chart class', () => {
    const { container } = render(
      <RudiDonutChart data={sampleData} label="Devices" />,
    )
    expect(container.firstChild).toHaveClass('rudi-chart')
  })

  it('merges custom className', () => {
    const { container } = render(
      <RudiDonutChart data={sampleData} label="Devices" className="my-chart" />,
    )
    expect(container.firstChild).toHaveClass('rudi-chart')
    expect(container.firstChild).toHaveClass('my-chart')
  })

  it('has no accessibility violations', async () => {
    const { container } = render(
      <RudiDonutChart data={sampleData} label="Device breakdown" />,
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  it('exposes the data as a hidden table captioned with the label', () => {
    render(<RudiDonutChart data={sampleData} label="Device breakdown" />)
    const table = screen.getByRole('table', { name: 'Device breakdown' })
    expect(table).toHaveClass('rudi-chart__data')
    expect(within(table).getAllByRole('columnheader').map((c) => c.textContent)).toEqual(['Name', 'Value'])
    expect(within(table).getAllByRole('row')).toHaveLength(4)
    expect(within(table).getAllByRole('rowheader')[0]).toHaveTextContent('Desktop')
  })

  it('does not render a live region for hover tooltips', () => {
    const { container } = render(<RudiDonutChart data={sampleData} label="Device breakdown" />)
    expect(container.querySelector('[aria-live]')).toBeNull()
  })
})
