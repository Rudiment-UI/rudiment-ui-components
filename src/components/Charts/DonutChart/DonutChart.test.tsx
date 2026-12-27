import { cloneElement } from 'react'
import { render, screen, within } from '@testing-library/react'
import { axe } from 'vitest-axe'
import { describe, it, expect, vi } from 'vitest'
import { RudiDonutChart } from './DonutChart'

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
    expect(table.parentElement).toHaveClass('rudi-chart__data')
    expect(within(table).getAllByRole('columnheader').map((c) => c.textContent)).toEqual(['Name', 'Value'])
    expect(within(table).getAllByRole('row')).toHaveLength(4)
    expect(within(table).getAllByRole('rowheader')[0]).toHaveTextContent('Desktop')
  })

  it('does not render a live region for hover tooltips', () => {
    const { container } = render(<RudiDonutChart data={sampleData} label="Device breakdown" />)
    expect(container.querySelector('[aria-live]')).toBeNull()
  })

  it('uses a slice color in the legend and falls back to the theme by position', () => {
    const { container } = render(
      <RudiDonutChart
        data={[
          { name: 'A', value: 1, color: 'rgb(1, 2, 3)' },
          { name: 'B', value: 1 },
        ]}
        label="Colors"
      />,
    )
    const swatches = [...container.querySelectorAll('.recharts-legend-item .recharts-legend-icon')]
    const fills = swatches.map((el) => el.getAttribute('fill'))
    expect(fills).toHaveLength(2)
    expect(fills[0]).toBe('rgb(1, 2, 3)')
    expect(fills[1]).not.toBe('rgb(1, 2, 3)')
    expect(fills[1]).toBeTruthy()
  })

  it('gives screen readers the center content once, outside the hidden graphic', () => {
    const { container } = render(
      <RudiDonutChart data={sampleData} label="Device breakdown" centerContent={<strong>800 visits</strong>} />,
    )
    const graphic = screen.getByRole('img', { name: 'Device breakdown' })
    // Drawn inside the ring...
    expect(within(graphic).getByText('800 visits')).toBeInTheDocument()
    // ...and once more, visually hidden, where assistive technology can reach it.
    const copies = screen.getAllByText('800 visits')
    expect(copies).toHaveLength(2)
    const reachable = copies.filter((el) => !graphic.contains(el))
    expect(reachable).toHaveLength(1)
    expect(container.querySelector('.rudi-donut-chart__center')).toBeInTheDocument()
  })

  it('renders no center content by default', () => {
    const { container } = render(<RudiDonutChart data={sampleData} label="Plain" />)
    expect(container.querySelector('.rudi-donut-chart__center')).toBeNull()
  })

  it('has no accessibility violations with center content', async () => {
    const { container } = render(
      <RudiDonutChart data={sampleData} label="Device breakdown" centerContent="800 visits" />,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})
