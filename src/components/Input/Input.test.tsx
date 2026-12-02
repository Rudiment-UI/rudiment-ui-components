import { createRef } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { describe, it, expect, vi } from 'vitest'
import { RudiInput } from './Input'

describe('Input', () => {
  it('renders with its label as the accessible name', () => {
    render(<RudiInput label="Email" />)
    expect(screen.getByRole('textbox', { name: 'Email' })).toBeInTheDocument()
  })

  it('accepts text input', async () => {
    const onChange = vi.fn()
    render(<RudiInput label="Email" onChange={onChange} />)
    await userEvent.type(screen.getByRole('textbox'), 'hello')
    expect(onChange).toHaveBeenLastCalledWith('hello')
  })

  it('shows the description and links it via aria-describedby', () => {
    render(<RudiInput label="Email" description="Your work email" />)
    const input = screen.getByRole('textbox')
    const description = screen.getByText('Your work email')
    expect(input).toHaveAttribute(
      'aria-describedby',
      expect.stringContaining(description.id),
    )
  })

  it('shows the error message and sets aria-invalid', () => {
    render(<RudiInput label="Email" errorMessage="Required field" />)
    const input = screen.getByRole('textbox')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByText('Required field')).toBeInTheDocument()
  })

  it('hides the description when an error message is present', () => {
    render(
      <RudiInput
        label="Email"
        description="Your work email"
        errorMessage="Required"
      />,
    )
    expect(screen.queryByText('Your work email')).not.toBeInTheDocument()
  })

  it('marks the input as required', () => {
    render(<RudiInput label="Email" isRequired />)
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-required', 'true')
  })

  it('disables the input', () => {
    render(<RudiInput label="Email" isDisabled />)
    expect(screen.getByRole('textbox')).toBeDisabled()
  })

  it('forwards ref to the underlying input', () => {
    const ref = createRef<HTMLInputElement>()
    render(<RudiInput label="Email" ref={ref} />)
    expect(ref.current).toBe(screen.getByRole('textbox'))
  })

  it('has no accessibility violations', async () => {
    const { container } = render(<RudiInput label="Email" />)
    expect(await axe(container)).toHaveNoViolations()
  })

  it('has no accessibility violations in error state', async () => {
    const { container } = render(
      <RudiInput label="Email" errorMessage="Required" />,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
  it('passes form attributes through to the input', () => {
    render(
      <RudiInput
        label="Code"
        name="otp"
        autoComplete="one-time-code"
        inputMode="numeric"
        maxLength={6}
        isReadOnly
      />,
    )
    const input = screen.getByLabelText('Code')
    expect(input).toHaveAttribute('name', 'otp')
    expect(input).toHaveAttribute('autocomplete', 'one-time-code')
    expect(input).toHaveAttribute('inputmode', 'numeric')
    expect(input).toHaveAttribute('maxlength', '6')
    expect(input).toHaveAttribute('readonly')
  })

  it('calls onBlur when focus leaves', async () => {
    const onBlur = vi.fn()
    render(<RudiInput label="Email" onBlur={onBlur} />)
    await userEvent.click(screen.getByLabelText('Email'))
    await userEvent.tab()
    expect(onBlur).toHaveBeenCalledTimes(1)
  })

  it('puts a custom id on the input and keeps the label and description wired to it', () => {
    render(<RudiInput id="reference" label="Reference" description="On the label." />)
    const input = screen.getByRole('textbox', { name: 'Reference' })
    expect(input).toHaveAttribute('id', 'reference')
    expect(input).toHaveAccessibleDescription('On the label.')
  })
})
