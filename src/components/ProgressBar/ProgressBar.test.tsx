import { render, screen } from '@testing-library/react'
import { axe } from 'vitest-axe'
import { describe, it, expect } from 'vitest'
import { RudiProgressBar } from './ProgressBar'

describe('ProgressBar', () => {
  it('renders with role="progressbar"', () => {
    render(<RudiProgressBar label="Loading..." value={50} />)
    expect(screen.getByRole('progressbar')).toBeInTheDocument()
  })

  it('has correct aria-valuenow', () => {
    render(<RudiProgressBar label="Loading..." value={42} />)
    expect(screen.getByRole('progressbar')).toHaveAttribute(
      'aria-valuenow',
      '42',
    )
  })

  it('has correct aria-valuemin and aria-valuemax', () => {
    render(
      <RudiProgressBar label="Loading..." value={50} minValue={10} maxValue={200} />,
    )
    const progressbar = screen.getByRole('progressbar')
    expect(progressbar).toHaveAttribute('aria-valuemin', '10')
    expect(progressbar).toHaveAttribute('aria-valuemax', '200')
  })

  it('label is rendered and associated', () => {
    render(<RudiProgressBar label="Loading..." value={50} />)
    expect(
      screen.getByRole('progressbar', { name: 'Loading...' }),
    ).toBeInTheDocument()
  })

  it('showValueLabel renders percentage text', () => {
    render(<RudiProgressBar label="Loading..." value={60} showValueLabel />)
    expect(screen.getByText('60%')).toBeInTheDocument()
  })

  it('does not render value label when showValueLabel is false', () => {
    render(<RudiProgressBar label="Loading..." value={60} />)
    expect(screen.queryByText('60%')).not.toBeInTheDocument()
  })

  it('applies variant class to bar element', () => {
    const { container } = render(
      <RudiProgressBar label="Loading..." value={50} variant="success" />,
    )
    const bar = container.querySelector('.rudi-progress__bar')
    expect(bar).toHaveClass('rudi-progress__bar--success')
  })

  it('applies a threshold variant when the percentage crosses it', () => {
    const { container } = render(
      <RudiProgressBar
        label="Workload"
        value={90}
        thresholds={[
          { at: 80, variant: 'warning' },
          { at: 100, variant: 'error' },
        ]}
      />,
    )
    const bar = container.querySelector('.rudi-progress__bar')
    expect(bar).toHaveClass('rudi-progress__bar--warning')
  })

  it('falls back to the base variant below every threshold', () => {
    const { container } = render(
      <RudiProgressBar
        label="Workload"
        value={40}
        variant="success"
        thresholds={[{ at: 80, variant: 'warning' }]}
      />,
    )
    const bar = container.querySelector('.rudi-progress__bar')
    expect(bar).toHaveClass('rudi-progress__bar--success')
  })

  it('picks the highest matching threshold', () => {
    const { container } = render(
      <RudiProgressBar
        label="Workload"
        value={100}
        thresholds={[
          { at: 80, variant: 'warning' },
          { at: 100, variant: 'error' },
        ]}
      />,
    )
    const bar = container.querySelector('.rudi-progress__bar')
    expect(bar).toHaveClass('rudi-progress__bar--error')
  })

  it('applies size class to track element', () => {
    const { container } = render(
      <RudiProgressBar label="Loading..." value={50} size="sm" />,
    )
    const track = container.querySelector('.rudi-progress__track')
    expect(track).toHaveClass('rudi-progress__track--sm')
  })

  it('value 0 renders 0% width', () => {
    const { container } = render(
      <RudiProgressBar label="Loading..." value={0} />,
    )
    const bar = container.querySelector('.rudi-progress__bar')
    expect(bar).toHaveStyle({ width: '0%' })
  })

  it('value 100 renders 100% width', () => {
    const { container } = render(
      <RudiProgressBar label="Loading..." value={100} />,
    )
    const bar = container.querySelector('.rudi-progress__bar')
    expect(bar).toHaveStyle({ width: '100%' })
  })

  it('custom minValue/maxValue calculates correct percentage', () => {
    render(
      <RudiProgressBar
        label="Items"
        value={250}
        minValue={0}
        maxValue={500}
        showValueLabel
      />,
    )
    expect(screen.getByText('50%')).toBeInTheDocument()
  })

  it('merges custom className', () => {
    const { container } = render(
      <RudiProgressBar label="Loading..." value={50} className="my-progress" />,
    )
    expect(container.firstChild).toHaveClass('rudi-progress')
    expect(container.firstChild).toHaveClass('my-progress')
  })

  it('has no accessibility violations', async () => {
    const { container } = render(
      <RudiProgressBar label="Loading..." value={50} />,
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  describe('labelHidden', () => {
    it('keeps the label as the accessible name but hides it visually', () => {
      const { container } = render(<RudiProgressBar label="Storage" value={50} labelHidden />)
      expect(screen.getByRole('progressbar', { name: 'Storage' })).toBeInTheDocument()
      expect(container.querySelector('.rudi-progress__label')).toBeNull()
    })

    it('leaves no label row behind when there is no value label either', () => {
      const { container } = render(<RudiProgressBar label="Storage" value={50} labelHidden />)
      expect(container.querySelector('.rudi-progress__label-row')).toBeNull()
    })

    it('keeps the row for the value label', () => {
      const { container } = render(<RudiProgressBar label="Storage" value={50} labelHidden showValueLabel />)
      expect(container.querySelector('.rudi-progress__label-row')).toBeInTheDocument()
      expect(screen.getByText('50%')).toBeInTheDocument()
      expect(screen.getByRole('progressbar', { name: 'Storage' })).toBeInTheDocument()
    })

    it('shows the label row by default', () => {
      const { container } = render(<RudiProgressBar label="Storage" value={50} />)
      expect(container.querySelector('.rudi-progress__label')).toHaveTextContent('Storage')
    })

    it('has no accessibility violations', async () => {
      const { container } = render(<RudiProgressBar label="Storage" value={50} labelHidden />)
      expect(await axe(container)).toHaveNoViolations()
    })
  })

  describe('color', () => {
    const fill = (container: HTMLElement) => container.querySelector('.rudi-progress__bar') as HTMLElement

    it('paints the fill and drops the variant class', () => {
      const { container } = render(<RudiProgressBar label="Budget" value={30} color="rgb(1, 2, 3)" variant="error" />)
      expect(fill(container).style.backgroundColor).toBe('rgb(1, 2, 3)')
      expect(fill(container).className).not.toMatch(/rudi-progress__bar--/)
    })

    it('wins over thresholds', () => {
      const { container } = render(
        <RudiProgressBar label="Budget" value={95} color="var(--rudi-color-dataviz-series-2)" thresholds={[{ at: 90, variant: 'error' }]} />,
      )
      expect(fill(container).style.backgroundColor).toBe('var(--rudi-color-dataviz-series-2)')
      expect(fill(container).className).not.toMatch(/--error/)
    })

    it('keeps the variant class without color', () => {
      const { container } = render(<RudiProgressBar label="Budget" value={30} variant="warning" />)
      expect(fill(container)).toHaveClass('rudi-progress__bar--warning')
      expect(fill(container).style.backgroundColor).toBe('')
    })
  })
})
