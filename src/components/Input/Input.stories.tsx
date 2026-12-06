import { useState, type CSSProperties } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { RudiLink } from '../Link/Link'
import { RudiInput } from './Input'
import { RudiStack } from '@/layouts/Stack/Stack'
import { RudiIcon } from '../Icon/Icon'

const meta = {
  title: 'Components/Forms/Input',
  component: RudiInput,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'A single-line text field for collecting user data. It has a required label, optional help text and an inline error message. Use `RudiTextarea` for multi-line text and `RudiNumberField` for numbers.',
      },
    },
  },
  args: {
    label: 'Full name',
    placeholder: 'Jane Smith',
  },
  argTypes: {
    label: {
      control: 'text',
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
    type: {
      control: 'select',
      options: ['text', 'email', 'password', 'url', 'tel', 'search', 'number'],
      table: { category: 'Appearance' },
    },
    className: {
      control: 'text',
      table: { category: 'Appearance' },
    },
    isRequired: {
      control: 'boolean',
      table: { category: 'State' },
    },
    isDisabled: {
      control: 'boolean',
      table: { category: 'State' },
    },
    value: {
      control: 'text',
      table: { category: 'State' },
    },
    defaultValue: {
      control: 'text',
      table: { category: 'State' },
    },
    onChange: {
      action: 'changed',
      table: { category: 'Events' },
    },
  },
} satisfies Meta<typeof RudiInput>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A text field with a label and a placeholder. Change the props in the API reference below to try every option on this example.',
      },
    },
  },
}

export const Types: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Set `type` to get the right on-screen keyboard, browser validation and autofill. Use `password` to mask the value. For numbers, use [`RudiNumberField`](?path=/docs/components-forms-numberfield--docs) instead of `type="number"`.',
      },
    },
  },
  render: () => (
    <RudiStack space="content">
      <RudiInput label="Email address" type="email" placeholder="you@example.com" />
      <RudiInput label="Password" type="password" />
      <RudiInput label="Website" type="url" placeholder="https://example.com" />
      <RudiInput label="Phone" type="tel" />
    </RudiStack>
  ),
}

export const DescriptionAndErrors: Story = {
  name: 'Description and errors',
  parameters: {
    docs: {
      description: {
        story:
          'Use `description` for context people need before they type, such as a format or a rule. Setting `errorMessage` marks the field invalid and replaces the description. Say what went wrong and how to fix it, and leave `errorMessage` unset while the value is valid.',
      },
    },
  },
  render: () => (
    <RudiStack space="content">
      <RudiInput
        label="Password"
        type="password"
        description="Must be at least 8 characters."
      />
      <RudiInput
        label="Email address"
        type="email"
        defaultValue="not-an-email"
        errorMessage="Enter an email address such as you@example.com."
      />
    </RudiStack>
  ),
}

export const Required: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Set `isRequired` to add an asterisk to the label and mark the field required for assistive technology. Always keep a visible label. A placeholder disappears as soon as people start typing, so it can\'t replace one.',
      },
    },
  },
  args: {
    label: 'Username',
    placeholder: 'Choose a username',
    isRequired: true,
  },
}

export const Disabled: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Use `isDisabled` for a value that can\'t be changed right now. Disabled fields are skipped by keyboard navigation, so use `isReadOnly` when people still need to focus and copy the value.',
      },
    },
  },
  args: {
    label: 'Account ID',
    defaultValue: 'usr_1234567890',
    isDisabled: true,
  },
}

function EmailField() {
  const [email, setEmail] = useState('')
  return (
    <RudiInput
      label="Email address"
      type="email"
      value={email}
      onChange={setEmail}
      description={`You typed ${email.length} characters.`}
    />
  )
}

export const Controlled: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Pass `value` and `onChange` to keep the text in your own state. `onChange` receives the new string, not an event.',
      },
      source: {
        code: `function EmailField() {
  const [email, setEmail] = useState('')
  return (
    <RudiInput
      label="Email address"
      type="email"
      value={email}
      onChange={setEmail}
    />
  )
}`,
      },
    },
  },
  render: () => <EmailField />,
}

export const HoverStyle: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Fields keep their resting look on hover until a theme sets `--rudi-component-input-hover-bg` and `--rudi-component-input-hover-border`. Set them once (repeated per theme, like any token override) rather than styling `:hover` yourself, so the guards stay: a focused, read-only, disabled or invalid field never takes the hover style. The textarea, select trigger, combo box, date picker and number field have matching tokens. Hover the first field below to see it.',
      },
      source: {
        code: `:root {
  --rudi-component-input-hover-bg: var(--rudi-color-background-surface-raised);
  --rudi-component-input-hover-border: var(--rudi-color-border-focus);
}`,
      },
    },
  },
  render: () => (
    <RudiStack
      space="content"
      style={
        {
          '--rudi-component-input-hover-bg': 'var(--rudi-color-background-surface-raised)',
          '--rudi-component-input-hover-border': 'var(--rudi-color-border-focus)',
        } as CSSProperties
      }
    >
      <RudiInput label="Full name" placeholder="Jane Smith" />
      <RudiInput label="Account ID" defaultValue="usr_1234567890" isReadOnly />
      <RudiInput label="Email address" defaultValue="jane@" errorMessage="Enter a full email address." />
    </RudiStack>
  ),
}

export const HiddenLabel: Story = {
  name: 'Hidden label',
  parameters: {
    docs: {
      description: {
        story:
          'Set `labelHidden` when the surrounding UI already names the field, such as a search box beside a heading. The label stays as the accessible name and a required field is still announced as required. Keep it visible in forms, where people need the label after they start typing. Every field with a label also takes this prop: select, combo box, date pickers, radio and checkbox groups.',
      },
    },
  },
  args: { label: 'Search notes', labelHidden: true, placeholder: 'Search notes' },
}

export const StartAndEndSlots: Story = {
  name: 'Start and end slots',
  parameters: {
    docs: {
      description: {
        story:
          'Use `start` and `end` for a search icon, a currency prefix or a unit. The border and focus ring move to a container around the input. Clicking the decorative part focuses the input, and a button in a slot keeps its own click.',
      },
    },
  },
  render: () => (
    <RudiStack space="content">
      <RudiInput
        label="Search"
        type="search"
        placeholder="Search"
        labelHidden
        start={<RudiIcon icon="lucide:search" />}
      />
      <RudiInput label="Amount" inputMode="decimal" start="$" end="USD" defaultValue="120.00" />
      <RudiInput label="Amount" start="$" errorMessage="Enter an amount." />
      <RudiInput label="Amount" start="$" isDisabled defaultValue="120.00" />
      <RudiInput label="Amount" start="$" isReadOnly defaultValue="120.00" />
    </RudiStack>
  ),
}

export const PasswordReveal: Story = {
  name: 'Password reveal',
  parameters: {
    docs: {
      description: {
        story:
          'Set `isRevealable` on a `type="password"` field to add a button that shows and hides the text. It never submits the form. Its name changes between "Show password" and "Hide password"; override both with `showPasswordLabel` and `hidePasswordLabel` to translate them.',
      },
    },
  },
  render: () => (
    <RudiInput
      label="Password"
      type="password"
      autoComplete="current-password"
      isRevealable
      defaultValue="hunter2hunter2"
    />
  ),
}

export const VariantsAndSizes: Story = {
  name: 'Variants and sizes',
  parameters: {
    docs: {
      description: {
        story:
          'The `plain` variant drops the border and background for editing text in place; the focus ring and the error border stay. `size` sets the height and text size, and `xl` fits a large amount field. Both work with slots.',
      },
    },
  },
  render: () => (
    <RudiStack space="content">
      <RudiInput label="Outlined" defaultValue="Outlined, md" />
      <RudiInput label="Plain" variant="plain" defaultValue="Plain, md" />
      <RudiInput label="Plain error" variant="plain" defaultValue="Plain" errorMessage="Something is wrong." />
      <RudiInput label="Large" size="lg" defaultValue="Outlined, lg" />
      <RudiInput
        label="Amount"
        size="xl"
        variant="plain"
        inputMode="decimal"
        start="$"
        defaultValue="1,250.00"
      />
    </RudiStack>
  ),
}

export const CharacterCount: Story = {
  name: 'Character count',
  parameters: {
    docs: {
      description: {
        story:
          'Set `showCount` to show how much of `maxLength` is used. Without `maxLength` it shows just the number. Screen readers get the count as part of the field description and a polite announcement only close to the limit. Pass `countLabel` to translate the spoken text.',
      },
    },
  },
  render: () => (
    <RudiInput
      label="Display name"
      showCount
      maxLength={20}
      description="Shown on your profile."
      defaultValue="Jane"
    />
  ),
}

export const LabelRowLink: Story = {
  name: 'Link in the label row',
  parameters: {
    docs: {
      description: {
        story:
          'Use `labelEnd` for a short link about the field, such as password recovery. It comes before the field in the Tab order, so keep it to one link. Textarea and select take it too.',
      },
    },
  },
  render: () => (
    <RudiInput
      label="Password"
      type="password"
      isRevealable
      labelEnd={<RudiLink href="#forgot">Forgot password?</RudiLink>}
    />
  ),
}
