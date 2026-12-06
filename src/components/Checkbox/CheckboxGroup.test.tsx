import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import { axe } from 'vitest-axe'
import { describe, it, expect, vi } from 'vitest'
import { RudiCheckboxGroup } from './CheckboxGroup'
import { RudiCheckbox } from './Checkbox'

describe('CheckboxGroup', () => {
  it('renders the group label', () => {
    render(
      <RudiCheckboxGroup label="Interests">
        <RudiCheckbox value="a">Option A</RudiCheckbox>
      </RudiCheckboxGroup>,
    )
    expect(screen.getByText('Interests')).toBeInTheDocument()
  })

  it('applies the group class', () => {
    const { container } = render(
      <RudiCheckboxGroup label="Interests">
        <RudiCheckbox value="a">Option A</RudiCheckbox>
      </RudiCheckboxGroup>,
    )
    expect(container.firstChild).toHaveClass('rudi-checkbox-group')
  })

  it('applies the label class', () => {
    render(
      <RudiCheckboxGroup label="Interests">
        <RudiCheckbox value="a">Option A</RudiCheckbox>
      </RudiCheckboxGroup>,
    )
    expect(screen.getByText('Interests')).toHaveClass(
      'rudi-checkbox-group__label',
    )
  })

  it('renders children checkboxes', () => {
    render(
      <RudiCheckboxGroup label="Interests">
        <RudiCheckbox value="a">Option A</RudiCheckbox>
        <RudiCheckbox value="b">Option B</RudiCheckbox>
      </RudiCheckboxGroup>,
    )
    expect(screen.getAllByRole('checkbox')).toHaveLength(2)
  })

  it('renders the description when provided and no error', () => {
    render(
      <RudiCheckboxGroup label="Interests" description="Select all that apply.">
        <RudiCheckbox value="a">Option A</RudiCheckbox>
      </RudiCheckboxGroup>,
    )
    expect(screen.getByText('Select all that apply.')).toBeInTheDocument()
  })

  it('renders the error message when errorMessage is provided', () => {
    render(
      <RudiCheckboxGroup label="Interests" errorMessage="Select at least one.">
        <RudiCheckbox value="a">Option A</RudiCheckbox>
      </RudiCheckboxGroup>,
    )
    expect(screen.getByText('Select at least one.')).toBeInTheDocument()
  })

  it('does not render the description when errorMessage is present', () => {
    render(
      <RudiCheckboxGroup
        label="Interests"
        description="Select all that apply."
        errorMessage="Select at least one."
      >
        <RudiCheckbox value="a">Option A</RudiCheckbox>
      </RudiCheckboxGroup>,
    )
    expect(screen.queryByText('Select all that apply.')).not.toBeInTheDocument()
  })

  it('merges a custom className', () => {
    const { container } = render(
      <RudiCheckboxGroup label="Interests" className="extra">
        <RudiCheckbox value="a">Option A</RudiCheckbox>
      </RudiCheckboxGroup>,
    )
    expect(container.firstChild).toHaveClass('rudi-checkbox-group')
    expect(container.firstChild).toHaveClass('extra')
  })

  it('has the group role', () => {
    render(
      <RudiCheckboxGroup label="Interests">
        <RudiCheckbox value="a">Option A</RudiCheckbox>
      </RudiCheckboxGroup>,
    )
    expect(screen.getByRole('group')).toBeInTheDocument()
  })

  it('has no accessibility violations', async () => {
    const { container } = render(
      <RudiCheckboxGroup label="Interests">
        <RudiCheckbox value="a">Option A</RudiCheckbox>
        <RudiCheckbox value="b">Option B</RudiCheckbox>
      </RudiCheckboxGroup>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  it('has no accessibility violations in error state', async () => {
    const { container } = render(
      <RudiCheckboxGroup label="Interests" errorMessage="Select at least one.">
        <RudiCheckbox value="a">Option A</RudiCheckbox>
      </RudiCheckboxGroup>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
  it('drives its checkboxes: value in, onChange out', async () => {
    const onChange = vi.fn()
    function Tissues() {
      const [value, setValue] = useState(['embryos'])
      return (
        <RudiCheckboxGroup
          label="Tissue"
          value={value}
          onChange={(next) => {
            setValue(next)
            onChange(next)
          }}
        >
          <RudiCheckbox value="embryos">Embryos</RudiCheckbox>
          <RudiCheckbox value="eggs">Eggs</RudiCheckbox>
        </RudiCheckboxGroup>
      )
    }
    render(<Tissues />)
    expect(screen.getByRole('checkbox', { name: 'Embryos' })).toBeChecked()
    expect(screen.getByRole('checkbox', { name: 'Eggs' })).not.toBeChecked()
    await userEvent.click(screen.getByText('Eggs'))
    expect(onChange).toHaveBeenLastCalledWith(['embryos', 'eggs'])
    expect(screen.getByRole('checkbox', { name: 'Eggs' })).toBeChecked()
  })

  it('marks the group invalid and links its error message', () => {
    render(
      <RudiCheckboxGroup label="Tissue" errorMessage="Choose at least one.">
        <RudiCheckbox value="embryos">Embryos</RudiCheckbox>
      </RudiCheckboxGroup>,
    )
    const group = screen.getByRole('group', { name: 'Tissue' })
    expect(group).toHaveAccessibleDescription('Choose at least one.')
  })

  it('puts a custom id on the group element and keeps the label wired to it', () => {
    render(
      <RudiCheckboxGroup id="toppings" label="Toppings">
        <RudiCheckbox value="cheese">Cheese</RudiCheckbox>
      </RudiCheckboxGroup>,
    )
    expect(screen.getByRole('group', { name: 'Toppings' })).toHaveAttribute('id', 'toppings')
  })
})

describe('Checkbox chip variant', () => {
  function Topics(props: Partial<React.ComponentProps<typeof RudiCheckboxGroup>>) {
    return (
      <RudiCheckboxGroup label="Topics" variant="chip" {...props}>
        <RudiCheckbox value="sleep">Sleep</RudiCheckbox>
        <RudiCheckbox value="focus">Focus</RudiCheckbox>
      </RudiCheckboxGroup>
    )
  }
  const chipOf = (name: string) => screen.getByRole('checkbox', { name }).closest('label')

  it('renders the default markup when no variant is set', () => {
    const { container } = render(
      <RudiCheckboxGroup label="Topics">
        <RudiCheckbox value="sleep">Sleep</RudiCheckbox>
      </RudiCheckboxGroup>,
    )
    expect(container.querySelector('.rudi-checkbox--chip')).toBeNull()
    expect(container.querySelector('.rudi-checkbox-group__chips')).toBeNull()
  })

  it('passes the chip variant from the group to every checkbox and wraps them in a row', () => {
    const { container } = render(<Topics />)
    expect(chipOf('Sleep')).toHaveClass('rudi-checkbox--chip')
    expect(chipOf('Focus')).toHaveClass('rudi-checkbox--chip')
    expect(container.querySelector('.rudi-checkbox-group__chips')).toContainElement(chipOf('Sleep'))
  })

  it('toggles the selected class and reports the array', async () => {
    const onChange = vi.fn()
    render(<Topics defaultValue={['sleep']} onChange={onChange} />)
    expect(chipOf('Sleep')).toHaveClass('rudi-checkbox--selected')
    expect(chipOf('Focus')).not.toHaveClass('rudi-checkbox--selected')
    await userEvent.click(screen.getByText('Focus'))
    expect(onChange).toHaveBeenCalledWith(['sleep', 'focus'])
    expect(chipOf('Focus')).toHaveClass('rudi-checkbox--selected')
  })

  it('toggles from the keyboard with Space', async () => {
    render(<Topics />)
    await userEvent.tab()
    await userEvent.keyboard(' ')
    expect(screen.getByRole('checkbox', { name: 'Sleep' })).toBeChecked()
  })

  it('keeps the check element in every chip so the layout does not jump', () => {
    const { container } = render(<Topics defaultValue={['sleep']} />)
    expect(container.querySelectorAll('.rudi-checkbox__control')).toHaveLength(2)
  })

  it('marks chips invalid with the group error', () => {
    render(<Topics errorMessage="Pick one." />)
    expect(chipOf('Sleep')).toHaveClass('rudi-checkbox--invalid')
  })

  it('disables chips with the group', () => {
    render(<Topics isDisabled />)
    expect(chipOf('Sleep')).toHaveClass('rudi-checkbox--disabled')
    expect(screen.getByRole('checkbox', { name: 'Sleep' })).toBeDisabled()
  })

  it('supports a standalone chip, including indeterminate and errors', () => {
    render(
      <>
        <RudiCheckbox variant="chip" isIndeterminate>
          Some
        </RudiCheckbox>
        <RudiCheckbox variant="chip" errorMessage="Required.">
          Terms
        </RudiCheckbox>
      </>,
    )
    expect(chipOf('Some')).toHaveClass('rudi-checkbox--chip', 'rudi-checkbox--mixed')
    expect(chipOf('Terms')).toHaveClass('rudi-checkbox--invalid')
  })

  it('lets a checkbox override the group variant', () => {
    render(
      <RudiCheckboxGroup label="Topics" variant="chip">
        <RudiCheckbox value="a" variant="default">
          A
        </RudiCheckbox>
      </RudiCheckboxGroup>,
    )
    expect(chipOf('A')).not.toHaveClass('rudi-checkbox--chip')
  })

  it('has no axe violations', async () => {
    const { container } = render(<Topics defaultValue={['sleep']} errorMessage="Pick one." />)
    expect(await axe(container)).toHaveNoViolations()
  })
})
