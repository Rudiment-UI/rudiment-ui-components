import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { describe, it, expect, vi } from 'vitest'
import { RudiTextarea } from './Textarea'

describe('RudiTextarea defaults are unchanged', () => {
  it('has no modifier classes or counter', () => {
    const { container } = render(<RudiTextarea label="Notes" />)
    expect(container.querySelector('.rudi-textarea')!.className).toBe('rudi-textarea')
    expect(container.querySelector('.rudi-character-count')).toBeNull()
  })
})

describe('RudiTextarea labelHidden, variant, size', () => {
  it('hides the label visually but keeps the name and required state', () => {
    const { container } = render(<RudiTextarea label="Notes" labelHidden isRequired />)
    expect(screen.getByRole('textbox', { name: 'Notes' })).toBeRequired()
    expect(container.querySelector('.rudi-textarea__label')).toBeNull()
  })

  it('adds modifier classes', () => {
    const { container } = render(<RudiTextarea label="Notes" variant="plain" size="lg" />)
    expect(container.querySelector('.rudi-textarea')).toHaveClass(
      'rudi-textarea--plain',
      'rudi-textarea--lg',
    )
  })
})

describe('RudiTextarea showCount', () => {
  it('counts while typing and describes the field', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <RudiTextarea label="Notes" showCount maxLength={50} description="Plain text" />,
    )
    await user.type(screen.getByRole('textbox'), 'hello')
    expect(container.querySelector('.rudi-character-count [aria-hidden]')!.textContent).toBe('5/50')
    expect(screen.getByRole('textbox')).toHaveAccessibleDescription('Plain text 5 of 50 characters')
  })

  it('resets with the form', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <form>
        <RudiTextarea label="Notes" showCount maxLength={50} />
        <button type="reset">Reset</button>
      </form>,
    )
    await user.type(screen.getByRole('textbox'), 'hello')
    await user.click(screen.getByRole('button', { name: 'Reset' }))
    await vi.waitFor(() =>
      expect(container.querySelector('.rudi-character-count [aria-hidden]')!.textContent).toBe('0/50'),
    )
  })

  it('has no axe violations', async () => {
    const { container } = render(<RudiTextarea label="Notes" showCount maxLength={50} />)
    expect(await axe(container)).toHaveNoViolations()
  })
})
