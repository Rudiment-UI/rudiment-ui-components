import { render, screen } from '@testing-library/react'
import { axe } from 'vitest-axe'
import { describe, it, expect } from 'vitest'
import { RudiStatCard } from './StatCard'

describe('StatCard', () => {
  it('renders label text', () => {
    render(<RudiStatCard label="Total Revenue" value="$12,450" />)
    expect(screen.getByText('Total Revenue')).toBeInTheDocument()
  })

  it('renders value text (string)', () => {
    render(<RudiStatCard label="Revenue" value="$12,450" />)
    expect(screen.getByText('$12,450')).toBeInTheDocument()
  })

  it('renders value text (number)', () => {
    render(<RudiStatCard label="Items" value={1234} />)
    expect(screen.getByText('1234')).toBeInTheDocument()
  })

  it('renders delta with correct trend class (up)', () => {
    const { container } = render(
      <RudiStatCard label="Revenue" value="$12,450" delta="+12.5%" trend="up" />,
    )
    const delta = container.querySelector('.rudi-stat-card__delta')
    expect(delta).toHaveTextContent('+12.5%')
    expect(delta).toHaveClass('rudi-stat-card__delta--up')
  })

  it('renders delta with correct trend class (down)', () => {
    const { container } = render(
      <RudiStatCard label="Bounce" value="42%" delta="-3.2%" trend="down" />,
    )
    const delta = container.querySelector('.rudi-stat-card__delta')
    expect(delta).toHaveTextContent('-3.2%')
    expect(delta).toHaveClass('rudi-stat-card__delta--down')
  })

  it('renders delta with correct trend class (neutral)', () => {
    const { container } = render(
      <RudiStatCard label="Users" value="1,024" delta="0%" trend="neutral" />,
    )
    const delta = container.querySelector('.rudi-stat-card__delta')
    expect(delta).toHaveTextContent('0%')
    expect(delta).toHaveClass('rudi-stat-card__delta--neutral')
  })

  it('does not render delta element when delta not provided', () => {
    const { container } = render(
      <RudiStatCard label="Orders" value="3,842" />,
    )
    expect(
      container.querySelector('.rudi-stat-card__delta'),
    ).not.toBeInTheDocument()
  })

  it('renders children slot', () => {
    render(
      <RudiStatCard label="Rate" value="5.2%">
        <span>vs. last 30 days</span>
      </RudiStatCard>,
    )
    expect(screen.getByText('vs. last 30 days')).toBeInTheDocument()
  })

  it('wraps content in a Card', () => {
    const { container } = render(
      <RudiStatCard label="Revenue" value="$12,450" />,
    )
    expect(container.querySelector('.rudi-card')).toBeInTheDocument()
  })

  it('merges custom className', () => {
    const { container } = render(
      <RudiStatCard label="Revenue" value="$12,450" className="my-stat" />,
    )
    const card = container.querySelector('.rudi-card')
    expect(card).toHaveClass('rudi-stat-card')
    expect(card).toHaveClass('my-stat')
  })

  it('has no accessibility violations', async () => {
    const { container } = render(
      <RudiStatCard
        label="Total Revenue"
        value="$12,450"
        delta="+12.5%"
        trend="up"
      />,
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  describe('trend semantics', () => {
    it('renders an icon and default screen-reader text for each trend', async () => {
      const { container } = render(
        <>
          <RudiStatCard label="A" value="1" delta="+12.5%" trend="up" />
          <RudiStatCard label="B" value="1" delta="-3%" trend="down" />
          <RudiStatCard label="C" value="1" delta="0%" trend="neutral" />
        </>,
      )
      expect(screen.getByText('Increased')).toBeInTheDocument()
      expect(screen.getByText('Decreased')).toBeInTheDocument()
      expect(screen.getByText('No change')).toBeInTheDocument()
      expect(container.querySelectorAll('.rudi-stat-card__trend-icon')).toHaveLength(3)
      expect(await axe(container)).toHaveNoViolations()
    })

    it('reads the delta with the trend text', () => {
      const { container } = render(
        <RudiStatCard label="A" value="1" delta="+12.5%" trend="up" />,
      )
      expect(container.querySelector('.rudi-stat-card__delta')).toHaveTextContent('Increased +12.5%')
    })

    it('overrides the text with trendLabel', () => {
      render(<RudiStatCard label="A" value="1" delta="+1%" trend="up" trendLabel="Gestiegen" />)
      expect(screen.getByText('Gestiegen')).toBeInTheDocument()
      expect(screen.queryByText('Increased')).not.toBeInTheDocument()
    })

    it('still renders the delta when no trend is set', () => {
      render(<RudiStatCard label="A" value="1" delta="+1%" />)
      expect(screen.getByText('+1%')).toBeInTheDocument()
    })
  })

  describe('variant', () => {
    it('keeps the outlined markup by default', () => {
      const { container } = render(<RudiStatCard label="Revenue" value="1" />)
      expect(container.firstChild).toHaveClass('rudi-card--outlined')
      expect(container.firstChild).toHaveAttribute('class', 'rudi-card rudi-card--outlined rudi-card--padding-md rudi-stat-card')
    })

    it.each(['filled', 'inverse'] as const)('adds a %s modifier on a borderless card', (variant) => {
      const { container } = render(<RudiStatCard label="Revenue" value="1" variant={variant} />)
      expect(container.firstChild).toHaveClass('rudi-stat-card', `rudi-stat-card--${variant}`, 'rudi-card--default')
      expect(container.firstChild).not.toHaveClass('rudi-card--outlined')
    })

    it('still announces the trend and keeps content on inverse', () => {
      render(<RudiStatCard label="Revenue" value="$1" delta="+4%" trend="up" variant="inverse" />)
      expect(screen.getByText('+4%').closest('.rudi-stat-card__delta')).toHaveTextContent('Increased')
    })

    it.each(['outlined', 'filled', 'inverse'] as const)('has no accessibility violations (%s)', async (variant) => {
      const { container } = render(
        <RudiStatCard label="Revenue" value="$1" delta="+4%" trend="up" variant={variant} />,
      )
      expect(await axe(container)).toHaveNoViolations()
    })
  })
})
