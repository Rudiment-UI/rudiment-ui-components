import { render, screen } from '@testing-library/react'
import { axe } from 'vitest-axe'
import { describe, it, expect } from 'vitest'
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
