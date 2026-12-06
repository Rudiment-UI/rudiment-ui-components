import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { useState } from 'react'
import { describe, it, expect } from 'vitest'
import { RudiButton } from './Button'

describe('Button', () => {
  it('sets aria-busy when loading', () => {
    render(<RudiButton isLoading>Save</RudiButton>)
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute(
      'aria-busy',
      'true',
    )
  })

  it('does not call onPress while loading', async () => {
    const onPress = vi.fn()
    render(
      <RudiButton isLoading onPress={onPress}>
        Save
      </RudiButton>,
    )
    await userEvent.click(screen.getByRole('button'))
    expect(onPress).not.toHaveBeenCalled()
  })

  it('renders a visible loading indicator', () => {
    render(<RudiButton isLoading>Save</RudiButton>)
    expect(screen.getByRole('button')).toContainElement(
      screen.getByRole('img', { hidden: true }),
    )
  })

  it('renders iconBefore', () => {
    render(<RudiButton iconBefore="mdi:plus">Add item</RudiButton>)
    const button = screen.getByRole('button', { name: 'Add item' })
    const icons = button.querySelectorAll('.rudi-icon')
    expect(icons).toHaveLength(1)
    expect(icons[0].nextElementSibling?.textContent).toBe('Add item')
  })

  it('renders iconAfter', () => {
    render(<RudiButton iconAfter="mdi:arrow-right">Next</RudiButton>)
    const button = screen.getByRole('button', { name: 'Next' })
    const icons = button.querySelectorAll('.rudi-icon')
    expect(icons).toHaveLength(1)
    expect(icons[0].previousElementSibling?.textContent).toBe('Next')
  })

  it('renders both iconBefore and iconAfter', () => {
    render(
      <RudiButton iconBefore="mdi:plus" iconAfter="mdi:arrow-right">
        Action
      </RudiButton>,
    )
    const button = screen.getByRole('button', { name: 'Action' })
    const icons = button.querySelectorAll('.rudi-icon')
    expect(icons).toHaveLength(2)
  })

  it('hides icons when loading', () => {
    render(
      <RudiButton isLoading iconBefore="mdi:plus">
        Save
      </RudiButton>,
    )
    const button = screen.getByRole('button', { name: 'Save' })
    expect(button.querySelectorAll('.rudi-icon')).toHaveLength(0)
  })

  it('has no accessibility violations', async () => {
    const { container } = render(<RudiButton>Save</RudiButton>)
    expect(await axe(container)).toHaveNoViolations()
  })

  it('has no accessibility violations while loading', async () => {
    const { container } = render(<RudiButton isLoading>Save</RudiButton>)
    expect(await axe(container)).toHaveNoViolations()
  })

  it('has no accessibility violations with icons', async () => {
    const { container } = render(
      <RudiButton iconBefore="mdi:plus" iconAfter="mdi:arrow-right">
        Save
      </RudiButton>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  it('marks a disabled button with the native disabled attribute the styles target', () => {
    render(<RudiButton isDisabled>Save</RudiButton>)
    const button = screen.getByRole('button', { name: 'Save' })
    expect(button).toBeDisabled()
    expect(button.matches(":is(:disabled, [aria-disabled='true'])")).toBe(true)
  })
})

describe('Button link props', () => {
  it('rejects href at the type level (use RudiLink to navigate)', () => {
    // @ts-expect-error RudiButton always renders a <button>, so href is not accepted
    const button = <RudiButton href="/x">Go</RudiButton>
    expect(button).toBeTruthy()
  })
})

describe('Button variants and pressed state', () => {
  it('has no aria-pressed by default', () => {
    render(<RudiButton>Bold</RudiButton>)
    expect(screen.getByRole('button')).not.toHaveAttribute('aria-pressed')
  })

  it('sets aria-pressed from isSelected, true and false', () => {
    const { rerender } = render(<RudiButton isSelected>Bold</RudiButton>)
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true')
    rerender(<RudiButton isSelected={false}>Bold</RudiButton>)
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'false')
  })

  it('passes an aria-pressed the app sets itself through', () => {
    render(<RudiButton aria-pressed>Bold</RudiButton>)
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true')
  })

  it('lets isSelected win over aria-pressed', () => {
    render(<RudiButton isSelected={false} aria-pressed>Bold</RudiButton>)
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'false')
  })

  it('toggles under onPress when the app flips isSelected', async () => {
    function Toggle() {
      const [on, setOn] = useState(false)
      return <RudiButton isSelected={on} onPress={() => setOn(!on)}>Bold</RudiButton>
    }
    render(<Toggle />)
    await userEvent.click(screen.getByRole('button'))
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true')
  })

  it('keeps aria-pressed while loading', () => {
    render(<RudiButton isSelected isLoading>Bold</RudiButton>)
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button')).toHaveAttribute('aria-busy', 'true')
  })

  it('renders the neutral variant class', () => {
    render(<RudiButton variant="neutral">Bold</RudiButton>)
    expect(screen.getByRole('button')).toHaveClass('rudi-button--neutral')
  })

  it('keeps today\'s default variant', () => {
    render(<RudiButton>Bold</RudiButton>)
    expect(screen.getByRole('button')).toHaveClass('rudi-button--primary')
  })

  it('has no axe violations when pressed or neutral', async () => {
    const { container } = render(<><RudiButton isSelected variant="neutral">Bold</RudiButton><RudiButton isSelected variant="ghost">Bold</RudiButton></>)
    expect(await axe(container)).toHaveNoViolations()
  })
})
