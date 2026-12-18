import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { RudiPopoverTrigger, RudiPopover, type RudiPopoverProps } from './Popover'
import { RudiButton } from '@/components/Button/Button'
import { RudiIconButton } from '@/components/IconButton/IconButton'
import { RudiIcon } from '@/components/Icon/Icon'
import { RudiInput } from '@/components/Input/Input'
import { RudiCluster } from '@/layouts/Cluster/Cluster'

const meta: Meta<RudiPopoverProps> = {
  title: 'Components/Overlays/Popover',
  component: RudiPopover as never,
  tags: ['autodocs', 'new'],
  parameters: {
    docs: {
      description: {
        component:
          'A floating panel for interactive content, opened by pressing a trigger. Use it for small forms, pickers and rich cards. Use `RudiTooltip` to describe a control on hover and focus, `RudiMenu` for a list of actions and `RudiDialog` for a task that blocks the page.',
      },
    },
  },
  argTypes: {
    placement: {
      control: 'select',
      options: ['bottom', 'bottom start', 'bottom end', 'top', 'top start', 'top end', 'start', 'end'],
      table: { category: 'Layout' },
    },
    offset: { control: 'number', table: { category: 'Layout' } },
    padding: {
      control: 'select',
      options: ['none', 'sm', 'md', 'lg'],
      table: { category: 'Appearance' },
    },
    width: { control: 'text', table: { category: 'Appearance' } },
    title: { control: 'text', table: { category: 'Content' } },
  },
}

export default meta
type Story = StoryObj<RudiPopoverProps>

export const Default: Story = {
  args: { title: 'Filters', placement: 'bottom', padding: 'md' },
  parameters: {
    docs: {
      description: {
        story:
          'A panel with a title and a form control. Focus moves into the panel when it opens. Escape or a press outside closes it and returns focus to the button.',
      },
    },
  },
  render: (args: RudiPopoverProps) => (
    <RudiPopoverTrigger>
      <RudiButton variant="secondary">Filters</RudiButton>
      <RudiPopover {...args}>
        <RudiInput label="Search" />
      </RudiPopover>
    </RudiPopoverTrigger>
  ),
}

export const ClosingFromContent: Story = {
  name: 'Closing from content',
  parameters: {
    docs: {
      description: {
        story:
          'Pass a function as children to get `close`. Use it for the button that finishes the task. With `aria-label` instead of `title`, the panel has no visible heading.',
      },
    },
  },
  render: () => {
    const [applied, setApplied] = useState('none')
    return (
      <RudiCluster space={3} align="center">
        <RudiPopoverTrigger>
          <RudiIconButton aria-label="Open sort options" variant="secondary">
            <RudiIcon icon="lucide:arrow-up-down" />
          </RudiIconButton>
          <RudiPopover aria-label="Sort options" placement="bottom start">
            {({ close }) => (
              <>
                <RudiButton variant="ghost" onPress={() => { setApplied('name'); close() }}>
                  Sort by name
                </RudiButton>
                <RudiButton variant="ghost" onPress={() => { setApplied('date'); close() }}>
                  Sort by date
                </RudiButton>
              </>
            )}
          </RudiPopover>
        </RudiPopoverTrigger>
        <span>Sorted by: {applied}</span>
      </RudiCluster>
    )
  },
}

export const ExplainingAFieldWithAToggletip: Story = {
  name: 'Explaining a field with a toggletip',
  parameters: {
    docs: {
      description: {
        story:
          'A toggletip shows one line of help when the user activates an icon button. Unlike a tooltip, it doesn\'t open on hover or focus. Rudiment has no toggletip component. Build one from a `RudiIconButton` with an `aria-label` and a `RudiPopover` with an `aria-label` and one line of plain text. It is still a popover: focus moves into the panel when it opens, and Escape returns it to the button.',
      },
    },
  },
  render: () => (
    <RudiCluster space={2} align="center">
      <span>Billing email</span>
      <RudiPopoverTrigger>
        <RudiIconButton aria-label="More information" variant="ghost">
          <RudiIcon icon="lucide:info" />
        </RudiIconButton>
        <RudiPopover aria-label="About billing email" placement="top" width={260}>
          Invoices and payment receipts go to this address.
        </RudiPopover>
      </RudiPopoverTrigger>
    </RudiCluster>
  ),
}

export const ControlledOpenState: Story = {
  name: 'Controlled open state',
  parameters: {
    docs: {
      description: {
        story:
          'Pass `isOpen` and `onOpenChange` to open the popover from your own state, for example to show it at the end of a flow. Use `defaultOpen` to start open without controlling it.',
      },
    },
  },
  render: () => {
    const [open, setOpen] = useState(false)
    return (
      <RudiCluster space={3} align="center">
        <RudiPopoverTrigger isOpen={open} onOpenChange={setOpen}>
          <RudiButton variant="secondary">Details</RudiButton>
          <RudiPopover title="Details" width={280}>
            <p style={{ margin: 0 }}>The popover is {open ? 'open' : 'closed'}.</p>
          </RudiPopover>
        </RudiPopoverTrigger>
        <RudiButton variant="ghost" onPress={() => setOpen(!open)}>
          Toggle from outside
        </RudiButton>
      </RudiCluster>
    )
  },
}

export const PlacementAndPadding: Story = {
  name: 'Placement, width and padding',
  parameters: {
    docs: {
      description: {
        story:
          '`placement` sets the preferred side and flips when there is no room. `width` fixes the panel width. `padding="none"` is for content that draws its own edges, such as a list.',
      },
    },
  },
  render: () => (
    <RudiCluster space={3}>
      <RudiPopoverTrigger>
        <RudiButton variant="secondary">Top end</RudiButton>
        <RudiPopover title="Top end" placement="top end" padding="sm" width={220}>
          Opens above the button.
        </RudiPopover>
      </RudiPopoverTrigger>
      <RudiPopoverTrigger>
        <RudiButton variant="secondary">No padding</RudiButton>
        <RudiPopover aria-label="Recent files" padding="none" width={220}>
          <ul style={{ margin: 0, padding: '0.5rem 1rem', listStyle: 'none' }}>
            <li>report.pdf</li>
            <li>budget.xlsx</li>
          </ul>
        </RudiPopover>
      </RudiPopoverTrigger>
    </RudiCluster>
  ),
}

export const LongContent: Story = {
  name: 'Long content',
  parameters: {
    docs: {
      description: {
        story:
          'Content taller than the room available scrolls inside the panel. The panel never grows past the viewport.',
      },
    },
  },
  render: () => (
    <RudiPopoverTrigger>
      <RudiButton variant="secondary">Many options</RudiButton>
      <RudiPopover title="Options" width={260}>
        {Array.from({ length: 40 }, (_, i) => (
          <RudiButton key={i} variant="ghost">
            Option {i + 1}
          </RudiButton>
        ))}
      </RudiPopover>
    </RudiPopoverTrigger>
  ),
}
