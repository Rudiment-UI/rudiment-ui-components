import { render, screen, within } from '@testing-library/react'
import { axe } from 'vitest-axe'
import { describe, it, expect } from 'vitest'
import { RudiStackedBar } from './StackedBar'

const segments = [
  { label: 'Rent', value: 600 },
  { label: 'Food', value: 300 },
  { label: 'Fun', value: 100 },
]

const widths = (container: HTMLElement) =>
  [...container.querySelectorAll<HTMLElement>('.rudi-stacked-bar__segment')].map((el) => el.style.flexBasis)

describe('StackedBar', () => {
  it('is a group named by its label, not a progressbar', () => {
    render(<RudiStackedBar label="Spent" segments={segments} />)
    expect(screen.getByRole('group', { name: 'Spent' })).toBeInTheDocument()
    expect(screen.queryByRole('progressbar')).toBeNull()
  })

  it('shows each part as a share of the sum by default', () => {
    const { container } = render(<RudiStackedBar label="Spent" segments={segments} />)
    expect(widths(container)).toEqual(['60%', '30%', '10%'])
  })

  it('shows parts against maxValue, leaving the rest of the track empty', () => {
    const { container } = render(<RudiStackedBar label="Spent" segments={segments} maxValue={2000} />)
    expect(widths(container)).toEqual(['30%', '15%', '5%'])
  })

  it('fills the track and keeps proportions when the parts exceed maxValue', () => {
    const { container } = render(<RudiStackedBar label="Spent" segments={segments} maxValue={500} />)
    expect(widths(container)).toEqual(['60%', '30%', '10%'])
  })

  it('draws no part for zero, negative or invalid values but keeps them in the legend', () => {
    const { container } = render(
      <RudiStackedBar
        label="Spent"
        segments={[
          { label: 'A', value: 10 },
          { label: 'B', value: 0 },
          { label: 'C', value: -5 },
          { label: 'D', value: Number.NaN },
        ]}
      />,
    )
    expect(widths(container)).toEqual(['100%'])
    expect(within(screen.getByRole('list')).getAllByRole('listitem')).toHaveLength(4)
  })

  it('draws an empty track when everything is zero', () => {
    const { container } = render(<RudiStackedBar label="Spent" segments={[{ label: 'A', value: 0 }]} />)
    expect(widths(container)).toEqual([])
  })

  it('lists every part and its formatted value in the legend', () => {
    render(<RudiStackedBar label="Spent" segments={segments} formatValue={(v) => `$${v}`} />)
    const items = within(screen.getByRole('list')).getAllByRole('listitem')
    expect(items.map((li) => li.textContent)).toEqual(['Rent$600', 'Food$300', 'Fun$100'])
  })

  it('hides the bar from screen readers while the legend carries the values', () => {
    const { container } = render(<RudiStackedBar label="Spent" segments={segments} />)
    expect(container.querySelector('.rudi-stacked-bar__track')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.queryByRole('img')).toBeNull()
  })

  it('without the legend, names the bar with the values, once', () => {
    const { container } = render(
      <RudiStackedBar label="Spent" segments={segments} showLegend={false} formatValue={(v) => `$${v}`} />,
    )
    expect(screen.queryByRole('list')).toBeNull()
    expect(screen.getByRole('img', { name: 'Rent $600, Food $300, Fun $100' })).toBeInTheDocument()
    expect(container.querySelector('[aria-hidden="true"]')).toBeNull()
  })

  it('hides the label visually but keeps it as the name', () => {
    const { container } = render(<RudiStackedBar label="Spent" segments={segments} labelHidden />)
    expect(container.querySelector('.rudi-stacked-bar__label')).toBeNull()
    expect(screen.getByRole('group', { name: 'Spent' })).toBeInTheDocument()
  })

  it('gives bar and legend the same color, from tokens by position or from `color`', () => {
    const { container } = render(
      <RudiStackedBar
        label="Spent"
        segments={[
          { label: 'A', value: 1, color: 'rgb(1, 2, 3)' },
          { label: 'B', value: 1 },
        ]}
      />,
    )
    const colorOf = (el: Element) => (el as HTMLElement).style.getPropertyValue('--stacked-bar-item-color')
    const bar = [...container.querySelectorAll('.rudi-stacked-bar__segment')].map(colorOf)
    const legend = [...container.querySelectorAll('.rudi-stacked-bar__legend-item')].map(colorOf)
    expect(bar).toEqual(['rgb(1, 2, 3)', 'var(--rudi-component-stacked-bar-series-2)'])
    expect(legend).toEqual(bar)
  })

  it('keeps colors aligned when an earlier part is zero and not drawn', () => {
    const { container } = render(
      <RudiStackedBar
        label="Spent"
        segments={[
          { label: 'A', value: 0 },
          { label: 'B', value: 1 },
        ]}
      />,
    )
    const bar = container.querySelector<HTMLElement>('.rudi-stacked-bar__segment')!
    const legendB = container.querySelectorAll<HTMLElement>('.rudi-stacked-bar__legend-item')[1]
    expect(bar.style.getPropertyValue('--stacked-bar-item-color')).toBe(
      legendB.style.getPropertyValue('--stacked-bar-item-color'),
    )
  })

  it('merges className and applies size', () => {
    const { container } = render(<RudiStackedBar label="Spent" segments={segments} size="sm" className="mine" />)
    expect(container.firstChild).toHaveClass('rudi-stacked-bar', 'rudi-stacked-bar--sm', 'mine')
  })

  it.each([true, false])('has no accessibility violations (legend %s)', async (showLegend) => {
    const { container } = render(<RudiStackedBar label="Spent" segments={segments} showLegend={showLegend} />)
    expect(await axe(container)).toHaveNoViolations()
  })
})
