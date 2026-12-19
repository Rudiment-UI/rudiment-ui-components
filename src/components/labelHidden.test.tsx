import { render, screen } from '@testing-library/react'
import { axe } from 'vitest-axe'
import { describe, it, expect } from 'vitest'
import { RudiSelect } from './Select/Select'
import { RudiOption } from './Select/Option'
import { RudiComboBox } from './ComboBox/ComboBox'
import { RudiDatePicker } from './DatePicker/DatePicker'
import { RudiDateRangePicker } from './DatePicker/DateRangePicker'
import { RudiRadioGroup } from './RadioGroup/RadioGroup'
import { RudiRadio } from './RadioGroup/Radio'
import { RudiCheckboxGroup } from './Checkbox/CheckboxGroup'
import { RudiCheckbox } from './Checkbox/Checkbox'

const items = [{ id: 'a', name: 'Apple' }]
const options = (i: { id: string; name: string }) => (
  <RudiOption key={i.id}>{i.name}</RudiOption>
)

const cases: [string, (p: { labelHidden?: boolean; isRequired?: boolean }) => React.ReactElement, string][] = [
  ['RudiSelect', (p) => <RudiSelect label="Fruit" items={items} {...p}>{options}</RudiSelect>, '.rudi-select__label'],
  ['RudiComboBox', (p) => <RudiComboBox label="Fruit" items={items} {...p}>{options}</RudiComboBox>, '.rudi-combo-box__label'],
  ['RudiDatePicker', (p) => <RudiDatePicker label="Fruit" {...p} />, '.rudi-date-picker__label'],
  ['RudiDateRangePicker', (p) => <RudiDateRangePicker label="Fruit" {...p} />, '.rudi-date-picker__label'],
  ['RudiRadioGroup', (p) => <RudiRadioGroup label="Fruit" {...p}><RudiRadio value="a">A</RudiRadio></RudiRadioGroup>, '.rudi-radio-group__label'],
  ['RudiCheckboxGroup', (p) => <RudiCheckboxGroup label="Fruit" {...p}><RudiCheckbox value="a">A</RudiCheckbox></RudiCheckboxGroup>, '.rudi-checkbox-group__label'],
]

describe.each(cases)('%s labelHidden', (_name, make, labelSelector) => {
  it('shows the visible label by default', () => {
    const { container } = render(make({}))
    expect(container.querySelector(labelSelector)).toBeInTheDocument()
  })

  it('drops the visible label but keeps the accessible name', async () => {
    const { container } = render(make({ labelHidden: true }))
    expect(container.querySelector(labelSelector)).toBeNull()
    expect(screen.getAllByText('Fruit').length).toBeGreaterThan(0)
    expect(await axe(container)).toHaveNoViolations()
  })
})

// `RudiCheckboxGroup` has no `isRequired` prop in this library.
describe('hidden label on a required field', () => {
  it('RudiSelect adds a spoken "required" to the hidden label', () => {
    const { rerender } = render(
      <RudiSelect label="Fruit" labelHidden isRequired items={items}>{options}</RudiSelect>,
    )
    expect(screen.getByRole('button', { name: /Fruit \(required\)/ })).toBeInTheDocument()
    rerender(
      <RudiSelect label="Fruit" labelHidden isRequired requiredLabel="obligatoire" items={items}>{options}</RudiSelect>,
    )
    expect(screen.getByRole('button', { name: /Fruit \(obligatoire\)/ })).toBeInTheDocument()
    rerender(<RudiSelect label="Fruit" labelHidden items={items}>{options}</RudiSelect>)
    expect(screen.queryByRole('button', { name: /required/ })).toBeNull()
  })

  it('RudiComboBox marks the input required', () => {
    render(<RudiComboBox label="Fruit" labelHidden isRequired items={items}>{options}</RudiComboBox>)
    expect(screen.getByRole('combobox', { name: 'Fruit' })).toBeRequired()
  })

  it('RudiRadioGroup marks the group required', () => {
    render(
      <RudiRadioGroup label="Fruit" labelHidden isRequired>
        <RudiRadio value="a">A</RudiRadio>
      </RudiRadioGroup>,
    )
    expect(screen.getByRole('radiogroup', { name: 'Fruit' })).toHaveAttribute('aria-required', 'true')
  })

  it('RudiDatePicker marks every segment required', () => {
    render(<RudiDatePicker label="Fruit" labelHidden isRequired />)
    for (const segment of screen.getAllByRole('spinbutton')) {
      expect(segment).toHaveAttribute('aria-required', 'true')
    }
  })
})
