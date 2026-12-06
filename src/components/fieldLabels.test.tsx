import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { describe, it, expect } from 'vitest'
import {
  RudiCheckbox,
  RudiCheckboxGroup,
  RudiComboBox,
  RudiInput,
  RudiLink,
  RudiOption,
  RudiRadio,
  RudiRadioGroup,
  RudiSearchSelect,
  RudiSearchSelectOption,
  RudiSelect,
  RudiTextarea,
} from '../index'

const items = [{ id: 'a', name: 'Latest' }]
const option = (item: { id: string; name: string }) => <RudiOption key={item.id}>{item.name}</RudiOption>

type Position = { labelPosition?: 'top' | 'start'; labelHidden?: boolean }
const fields: [string, (props: Position) => React.ReactElement][] = [
  ['RudiInput', (props) => <RudiInput label="Sort by" {...props} />],
  ['RudiSelect', (props) => <RudiSelect label="Sort by" items={items} {...props}>{option}</RudiSelect>],
  ['RudiComboBox', (props) => <RudiComboBox label="Sort by" items={items} {...props}>{option}</RudiComboBox>],
  [
    'RudiSearchSelect',
    (props) => (
      <RudiSearchSelect label="Sort by" {...props}>
        <RudiSearchSelectOption id="a" textValue="Latest">Latest</RudiSearchSelectOption>
      </RudiSearchSelect>
    ),
  ],
]

describe.each(fields)('%s labelPosition', (_, field) => {
  it('puts the label beside the control only when asked, and never when hidden', async () => {
    const { container, rerender } = render(field({}))
    const root = container.querySelector('label, .rudi-search-select__label')!.parentElement!
    expect(root).not.toHaveClass('rudi-field--label-start')
    rerender(field({ labelPosition: 'start' }))
    expect(root).toHaveClass('rudi-field--label-start')
    // The stylesheet puts the first child in the label column.
    expect(root.firstElementChild).toHaveTextContent('Sort by')
    expect(await axe(container)).toHaveNoViolations()
    rerender(field({ labelPosition: 'start', labelHidden: true }))
    expect(root).not.toHaveClass('rudi-field--label-start')
  })
})

describe('labelEnd', () => {
  const link = <RudiLink href="#help">Help</RudiLink>
  it.each([
    ['RudiInput', <RudiInput label="Field" labelEnd={link} />],
    ['RudiTextarea', <RudiTextarea label="Field" labelEnd={link} />],
    ['RudiSelect', <RudiSelect label="Field" items={items} labelEnd={link}>{option}</RudiSelect>],
  ])('%s shows it outside the label, before the control', async (_, field) => {
    const { container } = render(field)
    expect(screen.getByRole('link', { name: 'Help' }).closest('label')).toBeNull()
    expect(container.querySelector('label')).toHaveTextContent(/^Field$/)
    await userEvent.tab()
    expect(screen.getByRole('link', { name: 'Help' })).toHaveFocus()
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe.each([
  ['RudiRadioGroup', RudiRadioGroup, <RudiRadio key="a" value="a">A</RudiRadio>, 'radiogroup', 'radio'],
  ['RudiCheckboxGroup', RudiCheckboxGroup, <RudiCheckbox key="a" value="a">A</RudiCheckbox>, 'group', 'checkbox'],
] as const)('%s label and description', (_, Group, child, role, optionRole) => {
  const isBeforeOption = () =>
    !!(screen.getByText('Help').compareDocumentPosition(screen.getByRole(optionRole)) & Node.DOCUMENT_POSITION_FOLLOWING)

  it('keeps the description below by default and moves it up on request', async () => {
    const { container, rerender } = render(<Group label="Q" description="Help">{child}</Group>)
    expect(isBeforeOption()).toBe(false)
    rerender(<Group label="Q" description="Help" descriptionPosition="top">{child}</Group>)
    expect(isBeforeOption()).toBe(true)
    expect(screen.getByRole(role)).toHaveAccessibleDescription('Help')
    expect(await axe(container)).toHaveNoViolations()
  })

  it('keeps a top description beside an error', () => {
    render(<Group label="Q" description="Help" descriptionPosition="top" errorMessage="Pick one">{child}</Group>)
    expect(screen.getByText('Help')).toBeInTheDocument()
    expect(screen.getByRole(role)).toHaveAccessibleDescription(/Pick one/)
  })

  it('sizes the label', () => {
    render(<Group label="Q" labelSize="xl">{child}</Group>)
    expect(screen.getByText('Q').className).toMatch(/__label--xl/)
  })
})
