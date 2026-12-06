import { render, screen } from '@testing-library/react'
import { axe } from 'vitest-axe'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, it, expect } from 'vitest'
import { RudiIconButton } from './IconButton'

describe('IconButton', () => {
  it('renders a button element', () => {
    render(<RudiIconButton aria-label="Close"><span>×</span></RudiIconButton>)
    expect(screen.getByRole('button')).toBeInTheDocument()
  })

  it('applies the base class', () => {
    const { container } = render(
      <RudiIconButton aria-label="Close"><span>×</span></RudiIconButton>,
    )
    expect(container.firstChild).toHaveClass('rudi-icon-button')
  })

  it('applies secondary variant class by default', () => {
    const { container } = render(
      <RudiIconButton aria-label="Close"><span>×</span></RudiIconButton>,
    )
    expect(container.firstChild).toHaveClass('rudi-icon-button--secondary')
  })

  it('applies the specified variant class', () => {
    const { container } = render(
      <RudiIconButton aria-label="Delete" variant="destructive">
        <span>🗑</span>
      </RudiIconButton>,
    )
    expect(container.firstChild).toHaveClass(
      'rudi-icon-button--destructive',
    )
  })

  it('applies the md size class by default', () => {
    const { container } = render(
      <RudiIconButton aria-label="Close"><span>×</span></RudiIconButton>,
    )
    expect(container.firstChild).toHaveClass('rudi-icon-button--md')
  })

  it('applies the specified size class', () => {
    const { container } = render(
      <RudiIconButton aria-label="Close" size="sm"><span>×</span></RudiIconButton>,
    )
    expect(container.firstChild).toHaveClass('rudi-icon-button--sm')
  })

  it('sets the aria-label', () => {
    render(<RudiIconButton aria-label="Close"><span>×</span></RudiIconButton>)
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument()
  })

  it('merges a custom className', () => {
    const { container } = render(
      <RudiIconButton aria-label="Close" className="extra">
        <span>×</span>
      </RudiIconButton>,
    )
    expect(container.firstChild).toHaveClass('rudi-icon-button')
    expect(container.firstChild).toHaveClass('extra')
  })

  it('renders children', () => {
    const { container } = render(
      <RudiIconButton aria-label="Close">
        <span data-testid="icon">×</span>
      </RudiIconButton>,
    )
    expect(container.querySelector('[data-testid="icon"]')).toBeInTheDocument()
  })

  it('has no accessibility violations', async () => {
    const { container } = render(
      <RudiIconButton aria-label="Close"><span>×</span></RudiIconButton>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('IconButton link props', () => {
  it('rejects href at the type level (use RudiLink to navigate)', () => {
    // @ts-expect-error RudiIconButton always renders a <button>, so href is not accepted
    const button = <RudiIconButton aria-label="Go" icon="mdi:close" href="/x" />
    expect(button).toBeTruthy()
  })
})

describe('IconButton variants and pressed state', () => {
  it('has no aria-pressed by default', () => {
    render(<RudiIconButton aria-label="Bold"><span>B</span></RudiIconButton>)
    expect(screen.getByRole('button')).not.toHaveAttribute('aria-pressed')
  })

  it('sets aria-pressed from isSelected, true and false', () => {
    const { rerender } = render(<RudiIconButton aria-label="Bold" isSelected><span>B</span></RudiIconButton>)
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true')
    rerender(<RudiIconButton aria-label="Bold" isSelected={false}><span>B</span></RudiIconButton>)
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'false')
  })

  it('passes an aria-pressed the app sets itself through', () => {
    render(<RudiIconButton aria-label="Bold" aria-pressed><span>B</span></RudiIconButton>)
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true')
  })

  it('lets isSelected win over aria-pressed', () => {
    render(<RudiIconButton aria-label="Bold" isSelected={false} aria-pressed><span>B</span></RudiIconButton>)
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'false')
  })

  it('toggles under onPress when the app flips isSelected', async () => {
    function Toggle() {
      const [on, setOn] = useState(false)
      return <RudiIconButton aria-label="Bold" isSelected={on} onPress={() => setOn(!on)}><span>B</span></RudiIconButton>
    }
    render(<Toggle />)
    await userEvent.click(screen.getByRole('button'))
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true')
  })

  it('keeps aria-pressed while loading', () => {
    render(<RudiIconButton aria-label="Bold" isSelected isLoading><span>B</span></RudiIconButton>)
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button')).toHaveAttribute('aria-busy', 'true')
  })

  it('renders the neutral variant class', () => {
    render(<RudiIconButton aria-label="Bold" variant="neutral"><span>B</span></RudiIconButton>)
    expect(screen.getByRole('button')).toHaveClass('rudi-icon-button--neutral')
  })

  it('keeps today\'s default variant', () => {
    render(<RudiIconButton aria-label="Bold"><span>B</span></RudiIconButton>)
    expect(screen.getByRole('button')).toHaveClass('rudi-icon-button--secondary')
  })

  it('has no axe violations when pressed or neutral', async () => {
    const { container } = render(<><RudiIconButton aria-label="Bold" isSelected variant="neutral"><span>B</span></RudiIconButton><RudiIconButton aria-label="Bold" isSelected variant="ghost"><span>B</span></RudiIconButton></>)
    expect(await axe(container)).toHaveNoViolations()
  })
})
