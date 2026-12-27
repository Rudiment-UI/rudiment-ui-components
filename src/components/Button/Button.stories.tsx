import { useState, type CSSProperties } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { RudiButton } from './Button'
import { RudiIconButton } from '@/components/IconButton/IconButton'
import { RudiIcon } from '@/components/Icon/Icon'
import { RudiCluster } from '@/layouts/Cluster/Cluster'

const meta = {
  title: 'Components/Elements/Button',
  component: RudiButton,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'A button for actions on the page: saving, deleting, opening a dialog. Use a link for navigation, and `RudiIconButton` when there is no visible label.',
      },
    },
  },
  args: {
    children: 'Save changes',
  },
  argTypes: {
    children: {
      control: 'text',
      table: { category: 'Content' },
    },
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'neutral', 'destructive', 'ghost'],
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
      table: { category: 'Appearance' },
    },
    iconBefore: {
      control: 'text',
      table: { category: 'Content' },
    },
    iconAfter: {
      control: 'text',
      table: { category: 'Content' },
    },
    className: {
      control: 'text',
      table: { category: 'Appearance' },
    },
    isLoading: {
      control: 'boolean',
      table: { category: 'State' },
    },
    isSelected: {
      control: 'boolean',
      table: { category: 'State' },
    },
    isDisabled: {
      control: 'boolean',
      description: 'Whether the button is disabled and non-interactive',
      table: { category: 'State' },
    },
    onPress: {
      action: 'pressed',
      description: 'Called when the button is pressed',
      table: { category: 'Events' },
    },
    onPressStart: {
      action: 'pressStarted',
      description: 'Called when a press interaction starts',
      table: { category: 'Events' },
    },
    onPressEnd: {
      action: 'pressEnded',
      description: 'Called when a press interaction ends',
      table: { category: 'Events' },
    },
  },
} satisfies Meta<typeof RudiButton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A primary, medium button. Change the props in the API reference to try every option on this example.',
      },
    },
  },
}

export const Variants: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Use `primary` for the one action you want people to take, and only one per section; two primaries leave people unsure which is the main action. Use `secondary` (outlined) or `neutral` (filled) for the alternatives; pick one of the two per screen so the buttons look consistent. Use `destructive` for actions that can't be undone, and `ghost` for low-emphasis actions such as \"Learn more\". Ghost buttons are easy to overlook, so don't use them for anything important.",
      },
    },
  },
  render: () => (
    <RudiCluster space="inline">
      <RudiButton variant="primary">Save changes</RudiButton>
      <RudiButton variant="secondary">Cancel</RudiButton>
      <RudiButton variant="neutral">Export</RudiButton>
      <RudiButton variant="destructive">Delete account</RudiButton>
      <RudiButton variant="ghost">Learn more</RudiButton>
    </RudiCluster>
  ),
}

export const PairingActions: Story = {
  name: 'Pairing actions',
  parameters: {
    docs: {
      description: {
        story:
          'In a form or dialog footer, pair the primary action with a secondary one for the way out. Put the primary action last, at the end people read toward.',
      },
    },
  },
  render: () => (
    <RudiCluster space="inline" justify="flex-end">
      <RudiButton variant="secondary">Cancel</RudiButton>
      <RudiButton variant="primary">Save changes</RudiButton>
    </RudiCluster>
  ),
}

export const Sizes: Story = {
  parameters: {
    docs: {
      description: {
        story:
          '`md` suits most forms and toolbars. Use `sm` in dense places such as table rows and card headers, and `lg` for a single call to action on a sparse page.',
      },
    },
  },
  render: () => (
    <RudiCluster space="inline">
      <RudiButton size="sm">Small</RudiButton>
      <RudiButton size="md">Medium</RudiButton>
      <RudiButton size="lg">Large</RudiButton>
    </RudiCluster>
  ),
}

export const WithIcons: Story = {
  name: 'With icons',
  parameters: {
    docs: {
      description: {
        story:
          'Pass an Iconify name to `iconBefore` or `iconAfter`. An icon before the label reinforces the action (add, download); one after it suggests direction (next, open). The label stays the accessible name, so the icons are hidden from screen readers.',
      },
    },
  },
  render: () => (
    <RudiCluster space="inline">
      <RudiButton iconBefore="mdi:plus">Add item</RudiButton>
      <RudiButton variant="secondary" iconAfter="mdi:arrow-right">
        Next
      </RudiButton>
      <RudiButton variant="secondary" iconBefore="mdi:download">
        Download
      </RudiButton>
    </RudiCluster>
  ),
}

export const IconOnly: Story = {
  name: 'Icon only',
  parameters: {
    docs: {
      description: {
        story:
          '`RudiButton` always has a visible label. For an icon with no text, such as a toolbar or a close control, use [`RudiIconButton`](?path=/docs/components-elements-iconbutton--docs), which requires an `aria-label`.',
      },
    },
  },
  render: () => (
    <RudiCluster space="inline">
      <RudiIconButton aria-label="Edit" variant="ghost">
        <RudiIcon icon="mdi:pencil" />
      </RudiIconButton>
      <RudiIconButton aria-label="Delete" variant="ghost">
        <RudiIcon icon="mdi:trash-can-outline" />
      </RudiIconButton>
    </RudiCluster>
  ),
}

function SaveButton() {
  const [isSaving, setIsSaving] = useState(false)
  const save = () => {
    setIsSaving(true)
    window.setTimeout(() => setIsSaving(false), 2000)
  }
  return (
    <RudiButton isLoading={isSaving} onPress={save}>
      {isSaving ? 'Saving…' : 'Save changes'}
    </RudiButton>
  )
}

export const LoadingState: Story = {
  name: 'Loading state',
  parameters: {
    docs: {
      description: {
        story:
          'Set `isLoading` while an async action such as a form submission runs. It shows a spinner, sets `aria-busy` and ignores presses. The button keeps keyboard focus. Press the button to try it.',
      },
      source: {
        code: `// Your own request.
const saveChanges = () => new Promise((resolve) => setTimeout(resolve, 1500))

function SaveButton() {
  const [isSaving, setIsSaving] = useState(false)

  async function save() {
    setIsSaving(true)
    await saveChanges()
    setIsSaving(false)
  }

  return (
    <RudiButton isLoading={isSaving} onPress={save}>
      {isSaving ? 'Saving…' : 'Save changes'}
    </RudiButton>
  )
}`,
      },
    },
  },
  render: () => <SaveButton />,
}

const toggleVariants = ['primary', 'secondary', 'neutral', 'destructive', 'ghost'] as const

function ToggleButtons() {
  const [pressed, setPressed] = useState<string[]>(['secondary', 'neutral'])
  const toggle = (variant: string) =>
    setPressed((current) =>
      current.includes(variant) ? current.filter((v) => v !== variant) : [...current, variant],
    )
  return (
    <RudiCluster space="inline">
      {toggleVariants.map((variant) => (
        <RudiButton
          key={variant}
          variant={variant}
          isSelected={pressed.includes(variant)}
          onPress={() => toggle(variant)}
        >
          {variant}
        </RudiButton>
      ))}
    </RudiCluster>
  )
}

export const ToggleButton: Story = {
  name: 'Toggle button',
  parameters: {
    docs: {
      description: {
        story:
          'Set `isSelected` for a button that stays on or off, such as Bold in a toolbar or a filter. It sets `aria-pressed` and shows a pressed style in every variant, which differs from hover by a ring or border and not only by color. Keep the label the same in both states: the pressed state already tells screen readers what changed. Leave `isSelected` unset for an ordinary button. Press the buttons to try it.',
      },
      source: {
        code: `const [bold, setBold] = useState(false)

<RudiButton variant="secondary" isSelected={bold} onPress={() => setBold(!bold)}>
  Bold
</RudiButton>`,
      },
    },
  },
  render: () => <ToggleButtons />,
}

export const Disabled: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "A disabled button can't be focused, so keyboard and screen-reader users may not find it or learn why it's unavailable. Where you can, leave the button enabled and explain what's missing when it's pressed, for example with form validation.",
      },
    },
  },
  render: () => (
    <RudiCluster space="inline">
      <RudiButton isDisabled>Save changes</RudiButton>
      <RudiButton variant="secondary" isDisabled>
        Cancel
      </RudiButton>
      <RudiButton variant="neutral" isDisabled>
        Export
      </RudiButton>
    </RudiCluster>
  ),
}

export const HoverBorder: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Secondary buttons change their fill on hover. Set `--rudi-component-button-secondary-hover-border` (and `--rudi-component-icon-button-secondary-hover-border` for icon buttons) when your design also darkens the outline. Both default to the resting border, so nothing changes until a theme sets them. Hover the buttons to see it.',
      },
      source: {
        code: `:root {
  --rudi-component-button-secondary-hover-border: var(--rudi-color-border-control);
  --rudi-component-icon-button-secondary-hover-border: var(--rudi-color-border-control);
}`,
      },
    },
  },
  render: () => (
    <RudiCluster
      space="inline"
      style={
        {
          '--rudi-component-button-secondary-hover-border': 'var(--rudi-color-border-control)',
          '--rudi-component-icon-button-secondary-hover-border': 'var(--rudi-color-border-control)',
        } as CSSProperties
      }
    >
      <RudiButton variant="secondary">Cancel</RudiButton>
      <RudiIconButton variant="secondary" aria-label="Edit">
        <RudiIcon icon="mdi:pencil" />
      </RudiIconButton>
    </RudiCluster>
  ),
}
