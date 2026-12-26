import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import type { Key } from 'react-aria'
import { RudiSelect, type RudiSelectProps } from './Select'
import { RudiOption } from './Option'
import { RudiStack } from '@/layouts/Stack/Stack'
import { RudiGrid } from '@/layouts/Grid/Grid'
import { RudiText } from '@/typography/Text/Text'
import scopedListCss from './select-story-scoped-list.css?raw'
import './select-story-scoped-list.css'

interface SelectItem {
  id: string
  label: string
}

const colors: SelectItem[] = [
  { id: 'red', label: 'Red' },
  { id: 'green', label: 'Green' },
  { id: 'blue', label: 'Blue' },
  { id: 'yellow', label: 'Yellow' },
  { id: 'purple', label: 'Purple' },
  { id: 'orange', label: 'Orange' },
  { id: 'pink', label: 'Pink' },
  { id: 'teal', label: 'Teal' },
]

const roles: SelectItem[] = [
  { id: 'viewer', label: 'Viewer' },
  { id: 'editor', label: 'Editor' },
  { id: 'commenter', label: 'Commenter' },
  { id: 'contributor', label: 'Contributor' },
  { id: 'reviewer', label: 'Reviewer' },
  { id: 'billing', label: 'Billing manager' },
  { id: 'admin', label: 'Admin' },
  { id: 'owner', label: 'Owner' },
]

type SelectStoryArgs = Omit<RudiSelectProps<SelectItem>, 'children'>

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const meta: Meta<SelectStoryArgs> = {
  title: 'Components/Forms/Select',
  component: RudiSelect as any,
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div style={{ maxWidth: '20rem' }}>
        <Story />
      </div>
    ),
  ],
  render: (args) => (
    <RudiSelect {...(args as RudiSelectProps<SelectItem>)}>
      {(item) => <RudiOption key={item.id}>{item.label}</RudiOption>}
    </RudiSelect>
  ),
  parameters: {
    docs: {
      description: {
        component:
          'A dropdown for choosing one option from a list. List a fixed set of options as `RudiOption` children, or pass `items` and a render function that returns a `RudiOption` for each. For five options or fewer, use [`RudiRadioGroup`](?path=/docs/components-forms-radiogroup--docs). For a long list people need to search, use [`RudiComboBox`](?path=/docs/components-forms-combobox--docs).',
      },
    },
  },
  args: {
    label: 'Favorite color',
    items: colors,
    placeholder: 'Choose a color',
  },
  argTypes: {
    label: {
      control: 'text',
      table: { category: 'Content' },
    },
    items: {
      control: false,
      table: { category: 'Content' },
    },
    placeholder: {
      control: 'text',
      table: { category: 'Content' },
    },
    description: {
      control: 'text',
      table: { category: 'Content' },
    },
    errorMessage: {
      control: 'text',
      table: { category: 'Content' },
    },
    className: {
      control: 'text',
      table: { category: 'Appearance' },
    },
    popoverClassName: {
      control: 'text',
      table: { category: 'Appearance' },
    },
    selectedKey: {
      control: false,
      table: { category: 'State' },
    },
    defaultSelectedKey: {
      control: false,
      table: { category: 'State' },
    },
    isRequired: {
      control: 'boolean',
      table: { category: 'State' },
    },
    isDisabled: {
      control: 'boolean',
      table: { category: 'State' },
    },
    onSelectionChange: {
      action: 'selectionChanged',
      table: { category: 'Events' },
    },
  },
}

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A select with a placeholder and no selection. Change the props in the API reference to try every option on this example.',
      },
    },
  },
}

export const FixedListOfOptions: Story = {
  name: 'Fixed list of options',
  parameters: {
    docs: {
      description: {
        story:
          'When the options are known when you write the code, list them as `RudiOption` children and leave out `items`. Use `items` with a render function when the options come from data, such as an API response or a list that changes.',
      },
    },
  },
  render: () => (
    <RudiSelect label="Shirt size" defaultSelectedKey="m">
      <RudiOption key="xxs">Extra extra small</RudiOption>
      <RudiOption key="xs">Extra small</RudiOption>
      <RudiOption key="s">Small</RudiOption>
      <RudiOption key="m">Medium</RudiOption>
      <RudiOption key="l">Large</RudiOption>
      <RudiOption key="xl">Extra large</RudiOption>
      <RudiOption key="2xl">2XL</RudiOption>
      <RudiOption key="3xl">3XL</RudiOption>
    </RudiSelect>
  ),
}

export const DescriptionAndErrors: Story = {
  name: 'Description and errors',
  parameters: {
    docs: {
      description: {
        story:
          'Use `description` for help text that explains what the choice affects. Set `errorMessage` to mark the field invalid and replace the help text with the problem, and say how to fix it. Set `isRequired` when the form needs a value.',
      },
    },
  },
  render: () => (
    <RudiStack space="group">
      <RudiSelect
        label="Role"
        items={roles}
        placeholder="Select a role"
        description="This determines what the user can access."
      >
        {(item) => <RudiOption key={item.id}>{item.label}</RudiOption>}
      </RudiSelect>
      <RudiSelect
        label="Permission level"
        items={roles}
        placeholder="Select a role"
        isRequired
        errorMessage="Please select a role before continuing."
      >
        {(item) => <RudiOption key={item.id}>{item.label}</RudiOption>}
      </RudiSelect>
    </RudiStack>
  ),
}

export const Required: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Mark the field `isRequired` when the form cannot be submitted without a choice. The label shows an asterisk, and screen readers hear "(required)" after the label instead, because the trigger is a button and can\'t carry `aria-required`. Translate that word with `requiredLabel`. Set `name` when the select is inside a native form so the selected key is submitted with it.',
      },
    },
  },
  args: {
    isRequired: true,
    name: 'color',
  },
}

function ColorSelect() {
  const [selectedKey, setSelectedKey] = useState<Key | null>('green')
  return (
    <RudiStack>
      <RudiSelect
        label="Favorite color"
        items={colors}
        selectedKey={selectedKey}
        onSelectionChange={setSelectedKey}
      >
        {(item) => <RudiOption key={item.id}>{item.label}</RudiOption>}
      </RudiSelect>
      <RudiText>Selected key: {selectedKey ?? 'none'}</RudiText>
    </RudiStack>
  )
}

export const Controlled: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Pass `selectedKey` and `onSelectionChange` when other parts of the page depend on the choice. Use `defaultSelectedKey` instead when you only need an initial value.',
      },
      source: {
        code: `const colors = [
  { id: 'red', label: 'Red' },
  { id: 'green', label: 'Green' },
  { id: 'blue', label: 'Blue' },
]

function ColorSelect() {
  const [selectedKey, setSelectedKey] = useState<Key | null>('green')

  return (
    <RudiSelect
      label="Favorite color"
      items={colors}
      selectedKey={selectedKey}
      onSelectionChange={setSelectedKey}
    >
      {(item) => <RudiOption key={item.id}>{item.label}</RudiOption>}
    </RudiSelect>
  )
}`,
      },
    },
  },
  render: () => <ColorSelect />,
}

export const Disabled: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A disabled select keeps its value visible but cannot be focused or changed. Where you can, leave the field enabled and explain why a choice is unavailable instead.',
      },
    },
  },
  args: {
    label: 'Region',
    items: [{ id: 'us', label: 'United States' }],
    defaultSelectedKey: 'us',
    isDisabled: true,
  },
}

export const DisabledOptions: Story = {
  name: 'Disabled options',
  parameters: {
    docs: {
      description: {
        story:
          'Pass `disabledKeys` to show options that exist but can\'t be chosen right now. Arrow keys skip them. Say why in the label or description when it isn\'t obvious.',
      },
    },
  },
  args: {
    label: 'Role',
    items: roles,
    disabledKeys: ['admin'],
    description: 'Admin needs an owner to approve.',
  },
}

export const HiddenLabel: Story = {
  name: 'Hidden label',
  parameters: {
    docs: {
      description: {
        story:
          'Set `labelHidden` when the surrounding UI already names the select, such as "Sort by" in a toolbar. The label stays as the accessible name. A required select adds the word from `requiredLabel` to it.',
      },
    },
  },
  args: { label: 'Sort by', items: roles, labelHidden: true },
}

const sortOrders = [
  { id: 'newest', label: 'Newest' },
  { id: 'oldest', label: 'Oldest' },
  { id: 'highest', label: 'Highest amount' },
]

export const LabelBesideTheSelect: Story = {
  name: 'Label beside the select',
  parameters: {
    docs: {
      description: {
        story:
          'Set `labelPosition="start"` in a toolbar, where a label above would make the row taller. Keep labels on top in forms, where they are easier to scan. Input, combo box and search select take it too.',
      },
    },
  },
  args: { label: 'Sort by', items: sortOrders, labelPosition: 'start', defaultSelectedKey: 'newest', description: undefined },
}

export const StylingTheListInOneArea: Story = {
  name: 'Styling the list in one area',
  parameters: {
    docs: {
      description: {
        story: `The list renders in \`<body>\`, so tokens you set on a wrapper or through \`className\` don't reach it. Put a class on the list with \`popoverClassName\` and set the \`--rudi-component-select-popover-*\` tokens on that class, in a stylesheet loaded after \`rudiment-ui/styles\`. Open both selects: only the second list changes.

\`\`\`css
${scopedListCss.replace(/^\/\*.*\*\/\n/, '').trim()}
\`\`\``,
      },
    },
  },
  render: () => (
    <RudiGrid minCellWidth="9rem" space="group">
      <RudiSelect label="Default list" items={colors} placeholder="Choose a color">
        {(item) => <RudiOption key={item.id}>{item.label}</RudiOption>}
      </RudiSelect>
      <RudiSelect
        label="Settings list"
        items={colors}
        placeholder="Choose a color"
        popoverClassName="settings-list"
      >
        {(item) => <RudiOption key={item.id}>{item.label}</RudiOption>}
      </RudiSelect>
    </RudiGrid>
  ),
}
