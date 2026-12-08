import { createRef, useState } from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { describe, it, expect, vi } from 'vitest'
import { RudiInput } from './Input'

describe('RudiInput defaults are unchanged', () => {
  it('a plain input has no container and no modifier classes', () => {
    const { container } = render(<RudiInput label="Email" />)
    expect(container.querySelector('.rudi-input__control')).toBeNull()
    expect(container.querySelector('.rudi-input')!.className).toBe('rudi-input')
    expect(screen.getByRole('textbox').className).toBe('rudi-input__field')
    expect(container.querySelector('.rudi-character-count')).toBeNull()
  })
})

describe('RudiInput labelHidden', () => {
  it('keeps the label as the accessible name but removes it from view', () => {
    const { container } = render(<RudiInput label="Search" labelHidden />)
    expect(screen.getByRole('textbox', { name: 'Search' })).toBeInTheDocument()
    expect(container.querySelector('.rudi-input__label')).toBeNull()
  })

  it('still conveys a required field', () => {
    render(<RudiInput label="Search" labelHidden isRequired />)
    expect(screen.getByRole('textbox', { name: 'Search' })).toBeRequired()
  })
})

describe('RudiInput start and end', () => {
  it('renders the slots around the input inside one container', () => {
    const { container } = render(
      <RudiInput label="Amount" start={<span>$</span>} end={<span>USD</span>} />,
    )
    const control = container.querySelector('.rudi-input__control')!
    expect(control.textContent).toBe('$USD')
    expect(control.contains(screen.getByRole('textbox'))).toBe(true)
    expect(screen.getByRole('textbox')).toHaveClass('rudi-input__field--bare')
  })

  it('focuses the input when a decorative slot is clicked', async () => {
    const user = userEvent.setup()
    render(<RudiInput label="Amount" start={<span>$</span>} />)
    await user.click(screen.getByText('$'))
    expect(screen.getByRole('textbox')).toHaveFocus()
  })

  it('lets interactive slot content keep its own click', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(
      <RudiInput
        label="Search"
        end={
          <button type="button" onClick={onClick}>
            Clear
          </button>
        }
      />,
    )
    await user.click(screen.getByRole('button', { name: 'Clear' }))
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('textbox')).not.toHaveFocus()
  })

  it('marks the container for the error, disabled and read-only states', () => {
    const { container, rerender } = render(
      <RudiInput label="A" start="$" errorMessage="Bad" />,
    )
    const control = () => container.querySelector('.rudi-input__control')!
    expect(control()).toHaveClass('rudi-input__control--error')
    rerender(<RudiInput label="A" start="$" isDisabled />)
    expect(control()).toHaveClass('rudi-input__control--disabled')
    rerender(<RudiInput label="A" start="$" isReadOnly />)
    expect(control()).toHaveClass('rudi-input__control--readonly')
  })

  it('has no axe violations', async () => {
    const { container } = render(
      <RudiInput label="Amount" start="$" end="USD" showCount maxLength={9} />,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('RudiInput isRevealable', () => {
  it('shows a button that toggles the type and changes its name', async () => {
    const user = userEvent.setup()
    render(<RudiInput label="Password" type="password" isRevealable />)
    const input = screen.getByLabelText('Password')
    expect(input).toHaveAttribute('type', 'password')

    await user.click(screen.getByRole('button', { name: 'Show password' }))
    expect(input).toHaveAttribute('type', 'text')
    const hide = screen.getByRole('button', { name: 'Hide password' })
    // One pattern only: the name changes, so there is no pressed state.
    expect(hide).not.toHaveAttribute('aria-pressed')

    await user.click(hide)
    expect(input).toHaveAttribute('type', 'password')
    expect(screen.getByRole('button', { name: 'Show password' })).toBeInTheDocument()
  })

  it('does not submit a form', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault())
    render(
      <form onSubmit={onSubmit}>
        <RudiInput label="Password" type="password" isRevealable />
      </form>,
    )
    await user.click(screen.getByRole('button', { name: 'Show password' }))
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('keeps autoComplete, the typed value and the ref', async () => {
    const user = userEvent.setup()
    const ref = createRef<HTMLInputElement>()
    render(
      <RudiInput
        ref={ref}
        label="Password"
        type="password"
        isRevealable
        autoComplete="current-password"
      />,
    )
    await user.type(screen.getByLabelText('Password'), 'hunter2')
    await user.click(screen.getByRole('button', { name: 'Show password' }))
    expect(ref.current).toHaveAttribute('autocomplete', 'current-password')
    expect(ref.current!.value).toBe('hunter2')
  })

  it('accepts translated button names', () => {
    render(
      <RudiInput
        label="Mot de passe"
        type="password"
        isRevealable
        showPasswordLabel="Afficher"
        hidePasswordLabel="Masquer"
      />,
    )
    expect(screen.getByRole('button', { name: 'Afficher' })).toBeInTheDocument()
  })

  it('works alongside end', () => {
    render(
      <RudiInput label="Password" type="password" isRevealable end={<span>weak</span>} />,
    )
    expect(screen.getByText('weak')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Show password' })).toBeInTheDocument()
  })

  it('does nothing for other types', () => {
    render(<RudiInput label="Name" isRevealable />)
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('is disabled with the field', () => {
    render(<RudiInput label="Password" type="password" isRevealable isDisabled />)
    expect(screen.getByRole('button', { name: 'Show password' })).toBeDisabled()
  })
})

describe('RudiInput variant and size', () => {
  it('adds modifier classes only when set', () => {
    const { container } = render(<RudiInput label="Amount" variant="plain" size="xl" />)
    expect(container.querySelector('.rudi-input')).toHaveClass(
      'rudi-input--plain',
      'rudi-input--xl',
    )
  })

  it('combines with slots', () => {
    const { container } = render(
      <RudiInput label="Amount" variant="plain" size="lg" start="$" />,
    )
    expect(container.querySelector('.rudi-input')).toHaveClass('rudi-input--plain')
    expect(container.querySelector('.rudi-input__control')).toBeInTheDocument()
  })
})

describe('RudiInput showCount', () => {
  const countText = (c: HTMLElement) =>
    c.querySelector('.rudi-character-count [aria-hidden="true"]')!.textContent

  it('shows count/max and updates while typing (uncontrolled)', async () => {
    const user = userEvent.setup()
    const { container } = render(<RudiInput label="Bio" showCount maxLength={20} />)
    expect(countText(container)).toBe('0/20')
    await user.type(screen.getByRole('textbox'), 'hello')
    expect(countText(container)).toBe('5/20')
  })

  it('starts from defaultValue', () => {
    const { container } = render(
      <RudiInput label="Bio" showCount maxLength={20} defaultValue="abc" />,
    )
    expect(countText(container)).toBe('3/20')
  })

  it('shows only the number without maxLength', () => {
    const { container } = render(<RudiInput label="Bio" showCount defaultValue="abc" />)
    expect(countText(container)).toBe('3')
  })

  it('follows a controlled value', async () => {
    const user = userEvent.setup()
    function Controlled() {
      const [v, setV] = useState('ab')
      return <RudiInput label="Bio" showCount maxLength={9} value={v} onChange={setV} />
    }
    const { container } = render(<Controlled />)
    await user.type(screen.getByRole('textbox'), 'cd')
    expect(countText(container)).toBe('4/9')
  })

  it('resets with the form', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <form>
        <RudiInput label="Bio" showCount maxLength={20} defaultValue="abc" />
        <button type="reset">Reset</button>
      </form>,
    )
    await user.type(screen.getByRole('textbox'), 'def')
    expect(countText(container)).toBe('6/20')
    await user.click(screen.getByRole('button', { name: 'Reset' }))
    await vi.waitFor(() => expect(countText(container)).toBe('3/20'))
  })

  it('puts the spoken count in the field description', () => {
    render(<RudiInput label="Bio" showCount maxLength={20} defaultValue="abc" description="Short" />)
    expect(screen.getByRole('textbox')).toHaveAccessibleDescription('Short 3 of 20 characters')
  })

  it('uses a translated spoken count', () => {
    render(
      <RudiInput
        label="Bio"
        showCount
        maxLength={20}
        defaultValue="abc"
        countLabel={(n, max) => `${n} sur ${max} caracteres`}
      />,
    )
    expect(screen.getByRole('textbox')).toHaveAccessibleDescription('3 sur 20 caracteres')
  })

  it('announces politely only near the limit, after typing pauses', async () => {
    vi.useFakeTimers()
    try {
      render(<RudiInput label="Bio" showCount maxLength={20} />)
      const status = screen.getByRole('status')
      expect(status).toHaveAttribute('aria-live', 'polite')
      const input = screen.getByRole('textbox')
      const type = (text: string) => fireEvent.change(input, { target: { value: text } })
      const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms))

      type('abcde')
      wait(2000)
      expect(status).toHaveTextContent('')

      type('abcdefghijklmnopqr') // 18 of 20
      type('abcdefghijklmnopqrs') // 19 of 20
      expect(status).toHaveTextContent('') // still debouncing
      wait(1100)
      expect(status).toHaveTextContent('19 of 20 characters')

      type('abc') // back away from the limit
      expect(status).toHaveTextContent('')
    } finally {
      vi.useRealTimers()
    }
  })

  it('stays silent when mounted already near the limit', () => {
    vi.useFakeTimers()
    try {
      render(<RudiInput label="Bio" showCount maxLength={20} defaultValue="abcdefghijklmnopqrs" />)
      act(() => vi.advanceTimersByTime(2000))
      expect(screen.getByRole('status')).toHaveTextContent('')
    } finally {
      vi.useRealTimers()
    }
  })

  it('flags the limit', () => {
    const { container } = render(
      <RudiInput label="Bio" showCount maxLength={3} defaultValue="abc" />,
    )
    expect(container.querySelector('.rudi-character-count')).toHaveClass(
      'rudi-character-count--at-limit',
    )
  })
})
