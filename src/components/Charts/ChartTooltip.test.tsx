import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { ChartTooltipContent } from './ChartTooltip'

const payload = [
  { name: 'Sales', dataKey: 'sales', value: 12, color: 'red', payload: { month: 'Jan' } },
  { name: 'Returns', dataKey: 'returns', value: null, color: 'blue', payload: { month: 'Jan' } },
] as never

describe('ChartTooltipContent', () => {
  it('hands renderTooltip a small typed payload, not Recharts types', () => {
    const renderTooltip = vi.fn(() => <span>custom</span>)
    render(
      <ChartTooltipContent
        active
        label="Jan"
        payload={payload}
        renderTooltip={renderTooltip}
        formatValue={(v) => (v === null ? '' : `${v}°C`)}
      />,
    )
    expect(renderTooltip).toHaveBeenCalledWith({
      label: 'Jan',
      items: [
        { name: 'Sales', value: 12, formattedValue: '12°C', color: 'red' },
        { name: 'Returns', value: null, formattedValue: '', color: 'blue' },
      ],
    })
    expect(screen.getByText('custom').parentElement).toHaveClass('rudi-chart__tooltip')
  })

  it('reports the color drawn for the bar when colorFor says so', () => {
    const renderTooltip = vi.fn((_p: { items: Array<{ color: string }> }) => null)
    render(<ChartTooltipContent active payload={payload} renderTooltip={renderTooltip} colorFor={() => 'green'} />)
    expect(renderTooltip.mock.calls[0][0].items.map((i) => i.color)).toEqual(['green', 'green'])
  })

  it('renders nothing while inactive', () => {
    const { container } = render(<ChartTooltipContent active={false} payload={payload} renderTooltip={() => <b>x</b>} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('falls back to the default tooltip without renderTooltip', () => {
    const { container } = render(<ChartTooltipContent active label="Jan" payload={payload} colorFor={() => 'green'} />)
    expect(container.querySelector('.recharts-default-tooltip')).toBeInTheDocument()
    expect(container.querySelector('.recharts-tooltip-item')).toHaveStyle({ color: 'rgb(0, 128, 0)' })
  })
})
