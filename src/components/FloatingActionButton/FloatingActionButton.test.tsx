import { createRef } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { describe, it, expect, vi } from 'vitest'
import { RudiFloatingActionButton } from './FloatingActionButton'

describe('FloatingActionButton', () => {
  it('is named by its label and fires onPress by pointer and keyboard', async () => {
    const onPress = vi.fn()
    const ref = createRef<HTMLButtonElement>()
    const { container } = render(
      <RudiFloatingActionButton ref={ref} label="New note" icon="lucide:plus" onPress={onPress} className="mine" />,
    )
    const button = screen.getByRole('button', { name: 'New note' })
    expect(button).toBe(ref.current)
    expect(button).toHaveClass('rudi-floating-action-button', 'mine')
    expect(button).toHaveTextContent('')
    await userEvent.click(button)
    await userEvent.keyboard('{Enter}')
    expect(onPress).toHaveBeenCalledTimes(2)
    expect(await axe(container)).toHaveNoViolations()
  })

  it('shows the label as text with showLabel', async () => {
    const { container } = render(<RudiFloatingActionButton label="New note" icon="lucide:plus" showLabel />)
    const button = screen.getByRole('button', { name: 'New note' })
    expect(button).toHaveTextContent('New note')
    expect(button).not.toHaveAttribute('aria-label')
    expect(await axe(container)).toHaveNoViolations()
  })

  it('does not fire while disabled', async () => {
    const onPress = vi.fn()
    render(<RudiFloatingActionButton label="New note" icon="lucide:plus" isDisabled onPress={onPress} />)
    expect(screen.getByRole('button')).toBeDisabled()
    await userEvent.click(screen.getByRole('button'))
    expect(onPress).not.toHaveBeenCalled()
  })
})
