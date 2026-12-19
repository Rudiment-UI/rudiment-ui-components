import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { describe, it, expect, vi } from 'vitest'
import { RudiRadioGroup } from './RadioGroup'
import { RudiRadio } from './Radio'

const options = (
  <>
    <RudiRadio value="standard">Standard</RudiRadio>
    <RudiRadio value="express">Express</RudiRadio>
  </>
)

describe('RadioGroup', () => {
  it('renders the group label', () => {
    render(<RudiRadioGroup label="Shipping">{options}</RudiRadioGroup>)
    expect(screen.getByText('Shipping')).toBeInTheDocument()
  })

  it('applies the group class', () => {
    const { container } = render(<RudiRadioGroup label="Shipping">{options}</RudiRadioGroup>)
    expect(container.firstChild).toHaveClass('rudi-radio-group')
  })

  it('applies the label class', () => {
    render(<RudiRadioGroup label="Shipping">{options}</RudiRadioGroup>)
    expect(screen.getByText('Shipping')).toHaveClass(
      'rudi-radio-group__label',
    )
  })

  it('renders the options container', () => {
    const { container } = render(<RudiRadioGroup label="Shipping">{options}</RudiRadioGroup>)
    expect(
      container.querySelector('.rudi-radio-group__options'),
    ).toBeInTheDocument()
  })

  it('does not apply the horizontal class by default', () => {
    const { container } = render(<RudiRadioGroup label="Shipping">{options}</RudiRadioGroup>)
    expect(
      container.querySelector('.rudi-radio-group__options'),
    ).not.toHaveClass('rudi-radio-group__options--horizontal')
  })

  it('applies the horizontal class when orientation is horizontal', () => {
    const { container } = render(
      <RudiRadioGroup label="Shipping" orientation="horizontal">{options}</RudiRadioGroup>,
    )
    expect(
      container.querySelector('.rudi-radio-group__options'),
    ).toHaveClass('rudi-radio-group__options--horizontal')
  })

  it('renders the description when provided and no error', () => {
    render(
      <RudiRadioGroup label="Shipping" description="Choose a delivery speed.">{options}</RudiRadioGroup>,
    )
    expect(screen.getByText('Choose a delivery speed.')).toBeInTheDocument()
  })

  it('renders the error message when errorMessage is provided', () => {
    render(<RudiRadioGroup label="Shipping" errorMessage="Select an option.">{options}</RudiRadioGroup>)
    expect(screen.getByText('Select an option.')).toBeInTheDocument()
  })

  it('does not render the description when errorMessage is present', () => {
    render(
      <RudiRadioGroup
        label="Shipping"
        description="Choose a delivery speed."
        errorMessage="Select an option.">{options}</RudiRadioGroup>,
    )
    expect(
      screen.queryByText('Choose a delivery speed.'),
    ).not.toBeInTheDocument()
  })

  it('merges a custom className', () => {
    const { container } = render(
      <RudiRadioGroup label="Shipping" className="extra">{options}</RudiRadioGroup>,
    )
    expect(container.firstChild).toHaveClass('rudi-radio-group')
    expect(container.firstChild).toHaveClass('extra')
  })

  it('has the radiogroup role', () => {
    render(<RudiRadioGroup label="Shipping">{options}</RudiRadioGroup>)
    expect(screen.getByRole('radiogroup')).toBeInTheDocument()
  })

  it('renders children', () => {
    render(
      <RudiRadioGroup label="Shipping">
        <span data-testid="child">Standard</span>
      </RudiRadioGroup>,
    )
    expect(screen.getByTestId('child')).toBeInTheDocument()
  })

  it('has no accessibility violations', async () => {
    const { container } = render(<RudiRadioGroup label="Shipping">{options}</RudiRadioGroup>)
    expect(await axe(container)).toHaveNoViolations()
  })

  it('has no accessibility violations in error state', async () => {
    const { container } = render(
      <RudiRadioGroup label="Shipping" errorMessage="Select an option.">{options}</RudiRadioGroup>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  it('puts a custom id on the group element and keeps the label wired to it', () => {
    render(
      <RudiRadioGroup id="service" label="Shipping" description="Pick one.">
        {options}
      </RudiRadioGroup>,
    )
    const group = screen.getByRole('radiogroup', { name: 'Shipping' })
    expect(group).toHaveAttribute('id', 'service')
    expect(group).toHaveAccessibleDescription('Pick one.')
  })

  it.each([null, ''])('keeps every option tabbable when the controlled value is %j', (value) => {
    render(
      <RudiRadioGroup label="Shipping" value={value} onChange={() => {}}>
        {options}
      </RudiRadioGroup>,
    )
    for (const radio of screen.getAllByRole('radio')) {
      expect(radio).not.toBeChecked()
      expect(radio).toHaveAttribute('tabindex', '0')
    }
  })

  it('takes only the selected option into the Tab order once a value is set', () => {
    render(
      <RudiRadioGroup label="Shipping" value="express" onChange={() => {}}>
        {options}
      </RudiRadioGroup>,
    )
    expect(screen.getByRole('radio', { name: 'Express' })).toHaveAttribute('tabindex', '0')
    expect(screen.getByRole('radio', { name: 'Standard' })).toHaveAttribute('tabindex', '-1')
  })
})

describe('RadioGroup card variant', () => {
  it('renders the default markup with no card classes', () => {
    const { container } = render(<RudiRadioGroup label="Shipping">{options}</RudiRadioGroup>)
    expect(container.querySelector('.rudi-radio--card')).toBeNull()
    expect(container.querySelector('.rudi-radio-group__options--card')).toBeNull()
    expect(container.querySelector('.rudi-radio--selected')).toBeNull()
  })

  it('gives every radio the card class', () => {
    const { container } = render(
      <RudiRadioGroup label="Shipping" variant="card">
        {options}
      </RudiRadioGroup>,
    )
    expect(container.querySelectorAll('.rudi-radio--card')).toHaveLength(2)
    expect(container.querySelector('.rudi-radio-group__options')).toHaveClass('rudi-radio-group__options--card')
  })

  it('marks only the selected card, and updates on click', async () => {
    const { container } = render(
      <RudiRadioGroup label="Shipping" variant="card" defaultValue="standard">
        {options}
      </RudiRadioGroup>,
    )
    const cards = () => container.querySelectorAll('.rudi-radio--card')
    expect(cards()[0]).toHaveClass('rudi-radio--selected')
    expect(cards()[1]).not.toHaveClass('rudi-radio--selected')
    await userEvent.click(screen.getByText('Express'))
    expect(cards()[1]).toHaveClass('rudi-radio--selected')
    expect(cards()[0]).not.toHaveClass('rudi-radio--selected')
  })

  it('selects by clicking anywhere on the card, including rich content', async () => {
    const onChange = vi.fn()
    render(
      <RudiRadioGroup label="Plan" variant="card" onChange={onChange}>
        <RudiRadio value="pro">
          <span>Pro</span>
          <span>Supporting text</span>
        </RudiRadio>
      </RudiRadioGroup>,
    )
    await userEvent.click(screen.getByText('Supporting text'))
    expect(onChange).toHaveBeenCalledWith('pro')
  })

  it('keeps the radio control visible in the card', () => {
    const { container } = render(
      <RudiRadioGroup label="Shipping" variant="card">
        {options}
      </RudiRadioGroup>,
    )
    expect(container.querySelectorAll('.rudi-radio__control')).toHaveLength(2)
  })

  it('moves the selection with the arrow keys', async () => {
    render(
      <RudiRadioGroup label="Shipping" variant="card" defaultValue="standard">
        {options}
      </RudiRadioGroup>,
    )
    await userEvent.tab()
    await userEvent.keyboard('{ArrowDown}')
    expect(screen.getByRole('radio', { name: 'Express' })).toBeChecked()
  })

  it('marks every card invalid when the group has an error, and not otherwise', () => {
    const { container, rerender } = render(
      <RudiRadioGroup label="Shipping" variant="card" errorMessage="Pick one.">
        {options}
      </RudiRadioGroup>,
    )
    expect(container.querySelectorAll('.rudi-radio--invalid')).toHaveLength(2)
    rerender(
      <RudiRadioGroup label="Shipping" variant="card">
        {options}
      </RudiRadioGroup>,
    )
    expect(container.querySelector('.rudi-radio--invalid')).toBeNull()
  })

  it('disables every card in a disabled group and one card on its own', () => {
    const { container, rerender } = render(
      <RudiRadioGroup label="Shipping" variant="card" isDisabled>
        {options}
      </RudiRadioGroup>,
    )
    expect(container.querySelectorAll('.rudi-radio--disabled')).toHaveLength(2)
    rerender(
      <RudiRadioGroup label="Shipping" variant="card">
        <RudiRadio value="a">A</RudiRadio>
        <RudiRadio value="b" isDisabled>
          B
        </RudiRadio>
      </RudiRadioGroup>,
    )
    expect(container.querySelectorAll('.rudi-radio--disabled')).toHaveLength(1)
  })

  it('works horizontally', () => {
    const { container } = render(
      <RudiRadioGroup label="Shipping" variant="card" orientation="horizontal">
        {options}
      </RudiRadioGroup>,
    )
    expect(container.querySelector('.rudi-radio-group__options')).toHaveClass(
      'rudi-radio-group__options--card',
      'rudi-radio-group__options--horizontal',
    )
  })

  it('still throws when a radio is used outside a group', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<RudiRadio value="a">A</RudiRadio>)).toThrow(/inside a RudiRadioGroup/)
    error.mockRestore()
  })

  it('has no axe violations', async () => {
    const { container } = render(
      <RudiRadioGroup label="Shipping" variant="card" defaultValue="standard" errorMessage="Pick one.">
        {options}
      </RudiRadioGroup>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('RadioGroup isRequired', () => {
  it('is not required by default', () => {
    const { container } = render(<RudiRadioGroup label="Shipping speed">{options}</RudiRadioGroup>)
    expect(screen.getByRole('radiogroup')).not.toHaveAttribute('aria-required')
    expect(container.querySelector('.rudi-radio-group__required')).toBeNull()
  })

  it('marks the group required', () => {
    render(<RudiRadioGroup label="Shipping speed" isRequired>{options}</RudiRadioGroup>)
    const group = screen.getByRole('radiogroup', { name: 'Shipping speed' })
    expect(group).toHaveAttribute('aria-required', 'true')
    expect(group).toBeRequired()
  })

  it('does not put required on the radios', () => {
    render(<RudiRadioGroup label="Shipping speed" isRequired>{options}</RudiRadioGroup>)
    for (const radio of screen.getAllByRole('radio')) {
      expect(radio).not.toHaveAttribute('required')
      expect(radio).not.toHaveAttribute('aria-required')
      expect(radio).not.toHaveAttribute('title')
    }
  })

  it('shows an asterisk hidden from assistive tech', () => {
    const { container } = render(
      <RudiRadioGroup label="Shipping speed" isRequired>{options}</RudiRadioGroup>,
    )
    const asterisk = container.querySelector('.rudi-radio-group__label .rudi-radio-group__required')
    expect(asterisk).not.toBeNull()
    expect(asterisk).toHaveAttribute('aria-hidden', 'true')
    expect(asterisk?.textContent?.trim()).toBe('*')
    expect(screen.getByRole('radiogroup')).toHaveAccessibleName('Shipping speed')
  })

  it('with a hidden label, sets only the required state', () => {
    const { container } = render(
      <RudiRadioGroup label="Shipping speed" labelHidden isRequired>{options}</RudiRadioGroup>,
    )
    const group = screen.getByRole('radiogroup')
    expect(container.querySelector('.rudi-radio-group__required')).toBeNull()
    expect(group).toHaveAccessibleName('Shipping speed')
    expect(group).toHaveAttribute('aria-required', 'true')
    expect(container.textContent).not.toMatch(/required/i)
  })

  it('can be required and invalid together', () => {
    render(
      <RudiRadioGroup label="Shipping speed" isRequired errorMessage="Choose a shipping speed.">
        {options}
      </RudiRadioGroup>,
    )
    const group = screen.getByRole('radiogroup')
    expect(group).toHaveAttribute('aria-required', 'true')
    expect(group).toHaveAttribute('aria-invalid', 'true')
    expect(group).toHaveAccessibleDescription('Choose a shipping speed.')
    expect(group).toHaveAccessibleName('Shipping speed')
  })

  it('does not mark an empty required group invalid on its own', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <>
        <RudiRadioGroup label="Shipping speed" isRequired>{options}</RudiRadioGroup>
        <button type="button">Next</button>
      </>,
    )
    await user.tab()
    expect(screen.getAllByRole('radio')[0]).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('button', { name: 'Next' })).toHaveFocus()
    expect(screen.getByRole('radiogroup')).not.toHaveAttribute('aria-invalid')
    expect(container.querySelector('.rudi-radio-group__error')).toBeNull()
  })

  it('does not block native form submission', () => {
    const { container } = render(
      <form>
        <RudiRadioGroup label="Shipping speed" isRequired {...({ name: 'speed' } as object)}>
          {options}
        </RudiRadioGroup>
      </form>,
    )
    const form = container.querySelector('form') as HTMLFormElement
    expect(form.checkValidity()).toBe(true)
    for (const radio of screen.getAllByRole('radio') as HTMLInputElement[]) {
      expect(radio.validity.valid).toBe(true)
    }
  })

  it('keeps validation in ARIA even if validationBehavior is passed', () => {
    render(
      <RudiRadioGroup
        label="Shipping speed"
        {...({ isRequired: true, validationBehavior: 'native' } as object)}
      >
        {options}
      </RudiRadioGroup>,
    )
    for (const radio of screen.getAllByRole('radio')) {
      expect(radio).not.toHaveAttribute('required')
      expect(radio).not.toHaveAttribute('title')
    }
  })

  it.each([
    ['visible label', {}],
    ['hidden label', { labelHidden: true }],
    ['error', { errorMessage: 'Choose a shipping speed.' }],
  ])('has no axe violations (%s)', async (_name, extra) => {
    const { container } = render(
      <RudiRadioGroup label="Shipping speed" isRequired {...extra}>{options}</RudiRadioGroup>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})
