import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import type { Key } from 'react-aria'
import { RudiSearchSelect } from './SearchSelect'
import { RudiSearchSelectOption } from './SearchSelectOption'
import { RudiSearchSelectSection } from './SearchSelectSection'
import { RudiStack } from '@/layouts/Stack/Stack'
import { RudiText } from '@/typography/Text/Text'

interface Country {
  code: string
  name: string
  flag: string
}

const regions: { title: string; countries: Country[] }[] = [
  {
    title: 'Europe',
    countries: [
      { code: 'FR', name: 'France', flag: '🇫🇷' },
      { code: 'DE', name: 'Germany', flag: '🇩🇪' },
      { code: 'IE', name: 'Ireland', flag: '🇮🇪' },
      { code: 'ES', name: 'Spain', flag: '🇪🇸' },
    ],
  },
  {
    title: 'Americas',
    countries: [
      { code: 'BR', name: 'Brazil', flag: '🇧🇷' },
      { code: 'CA', name: 'Canada', flag: '🇨🇦' },
      { code: 'US', name: 'United States', flag: '🇺🇸' },
    ],
  },
  {
    title: 'Asia',
    countries: [
      { code: 'IN', name: 'India', flag: '🇮🇳' },
      { code: 'JP', name: 'Japan', flag: '🇯🇵' },
    ],
  },
]

const roles = ['Viewer', 'Editor', 'Admin', 'Owner']

function CountryOption({ country }: { country: Country }) {
  return (
    <RudiSearchSelectOption
      id={country.code}
      textValue={country.name}
      selectedContent={
        <span>
          <span aria-hidden="true">{country.flag}</span> {country.name}
        </span>
      }
    >
      <span aria-hidden="true">{country.flag}</span>
      <span>{country.name}</span>
      <RudiText as="span" variant="caption" tone="subtle">
        {country.code}
      </RudiText>
    </RudiSearchSelectOption>
  )
}

const countryOptions = regions.map((region) => (
  <RudiSearchSelectSection key={region.title} title={region.title}>
    {region.countries.map((c) => (
      <CountryOption key={c.code} country={c} />
    ))}
  </RudiSearchSelectSection>
))

const meta = {
  title: 'Components/Forms/SearchSelect',
  component: RudiSearchSelect,
  tags: ['autodocs', 'new'],
  decorators: [
    (Story) => (
      <div style={{ maxWidth: '20rem', minHeight: '22rem' }}>
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'A button that opens a panel with a search field and a list of options, optionally in titled sections. Use it for a long or grouped list that people pick from, such as countries by region. For a short list, use [`RudiSelect`](?path=/docs/components-forms-select--docs). When people should type into the field itself, use [`RudiComboBox`](?path=/docs/components-forms-combobox--docs). Options are `RudiSearchSelectOption` elements, not `RudiOption`.',
      },
    },
  },
  args: {
    label: 'Country',
    placeholder: 'Choose a country',
    searchPlaceholder: 'Search countries',
    children: countryOptions,
  },
  argTypes: {
    children: { control: false, table: { category: 'Content' } },
    label: { control: 'text', table: { category: 'Content' } },
    placeholder: { control: 'text', table: { category: 'Content' } },
    requiredLabel: { control: 'text', table: { category: 'Content' } },
    searchLabel: { control: 'text', table: { category: 'Content' } },
    searchPlaceholder: { control: 'text', table: { category: 'Content' } },
    emptyMessage: { control: 'text', table: { category: 'Content' } },
    description: { control: 'text', table: { category: 'Content' } },
    errorMessage: { control: 'text', table: { category: 'Content' } },
    className: { control: 'text', table: { category: 'Appearance' } },
    labelHidden: { control: 'boolean', table: { category: 'Appearance' } },
    selectedKey: { control: false, table: { category: 'State' } },
    defaultSelectedKey: { control: false, table: { category: 'State' } },
    disabledKeys: { control: false, table: { category: 'State' } },
    isRequired: { control: 'boolean', table: { category: 'State' } },
    isDisabled: { control: 'boolean', table: { category: 'State' } },
    onSelectionChange: { action: 'selectionChanged', table: { category: 'Events' } },
  },
} satisfies Meta<typeof RudiSearchSelect>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Countries grouped by region, each option showing a flag, a name and a code. Type in the search field to filter. A section with no matches is hidden. Change the props in the API reference to try every option on this example.',
      },
    },
  },
}

export const WithoutSections: Story = {
  name: 'Without sections',
  parameters: {
    docs: {
      description: {
        story:
          'Sections are optional. Put options directly in the field when the list has no natural groups but is still worth searching.',
      },
    },
  },
  args: {
    label: 'Role',
    placeholder: 'Choose a role',
    searchPlaceholder: 'Search roles',
    children: roles.map((role) => (
      <RudiSearchSelectOption key={role} id={role.toLowerCase()} textValue={role}>
        {role}
      </RudiSearchSelectOption>
    )),
  },
}

export const RichOptions: Story = {
  name: 'Rich option content',
  parameters: {
    docs: {
      description: {
        story:
          'An option can hold any content, such as an icon, a name and a secondary code. Always set `textValue`: the search matches it and screen readers read it. Set `selectedContent` to show something shorter on the trigger. The check mark shows which option is selected.',
      },
    },
  },
  args: { defaultSelectedKey: 'JP' },
}

export const Controlled: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Hold the selected key in state when other parts of the screen depend on it. `onSelectionChange` receives the key, not an event.',
      },
    },
  },
  render: (args) => {
    const [key, setKey] = useState<Key | null>('DE')
    return (
      <RudiStack space="group">
        <RudiSearchSelect {...args} selectedKey={key} onSelectionChange={setKey} />
        <RudiText>Selected key: {key ?? 'none'}</RudiText>
      </RudiStack>
    )
  },
}

export const DescriptionAndErrors: Story = {
  name: 'Description and errors',
  parameters: {
    docs: {
      description: {
        story:
          'Use `description` for help text. Set `errorMessage` to mark the field invalid and replace the help text with the problem, and say how to fix it. Set `isRequired` when the form needs a value. The label shows an asterisk, and screen readers hear "(required)" after the label instead, because the trigger is a button and can\'t carry `aria-required`. Translate that word with `requiredLabel`. Pass `id` and a matching `fieldId` on a `RudiForm` error to focus the trigger from the error summary.',
      },
    },
  },
  render: (args) => (
    <RudiStack space="group">
      <RudiSearchSelect
        {...args}
        id="country-help"
        isRequired
        description="Used to pick your tax rules."
      />
      <RudiSearchSelect
        {...args}
        id="country-error"
        isRequired
        errorMessage="Choose a country to continue."
      />
    </RudiStack>
  ),
}

export const DisabledStates: Story = {
  name: 'Disabled field and options',
  parameters: {
    docs: {
      description: {
        story:
          'Disable the whole field with `isDisabled`. Use `disabledKeys` for options that exist but cannot be chosen right now.',
      },
    },
  },
  render: (args) => (
    <RudiStack space="group">
      <RudiSearchSelect {...args} label="Country (disabled)" isDisabled defaultSelectedKey="FR" />
      <RudiSearchSelect {...args} label="Country (some options disabled)" disabledKeys={['DE', 'JP']} />
    </RudiStack>
  ),
}

export const HiddenLabel: Story = {
  name: 'Hidden label',
  parameters: {
    docs: {
      description: {
        story:
          'Set `labelHidden` when the surrounding layout already names the field, such as a filter bar. The label stays the accessible name. A required field adds the word from `requiredLabel` to it.',
      },
    },
  },
  args: { labelHidden: true },
}
