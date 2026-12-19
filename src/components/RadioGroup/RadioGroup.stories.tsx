import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { RudiRadioGroup } from './RadioGroup'
import { RudiRadio } from './Radio'
import { RudiStack } from '@/layouts/Stack/Stack'
import { RudiIcon } from '@/components/Icon/Icon'
import { RudiText } from '@/typography/Text/Text'

const meta = {
  title: 'Components/Forms/RadioGroup',
  component: RudiRadioGroup,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'A group of radio buttons for selecting exactly one option from a set. Supports vertical and horizontal layouts, helper text, and validation errors.',
      },
    },
  },
  args: {
    label: 'Shipping speed',
    children: [
      <RudiRadio key="standard" value="standard">
        Standard (5–7 days)
      </RudiRadio>,
      <RudiRadio key="express" value="express">
        Express (2–3 days)
      </RudiRadio>,
      <RudiRadio key="overnight" value="overnight">
        Overnight (next day)
      </RudiRadio>,
    ],
  },
  argTypes: {
    label: {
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
    children: {
      control: false,
      table: { category: 'Content' },
    },
    orientation: {
      control: 'select',
      options: ['vertical', 'horizontal'],
      table: { category: 'Appearance' },
    },
    variant: {
      control: 'select',
      options: ['default', 'card'],
      table: { category: 'Appearance' },
    },
    className: {
      control: 'text',
      table: { category: 'Appearance' },
    },
    isDisabled: {
      control: 'boolean',
      table: { category: 'State' },
    },
    isRequired: {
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
} satisfies Meta<typeof RudiRadioGroup>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A vertical group with nothing selected. Change the props in the API reference to try every option on this example.',
      },
    },
  },
}

export const Orientation: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Groups stack vertically by default, which suits longer labels. Set `orientation="horizontal"` only for two or three short options such as sizes; long labels read better in a column.',
      },
    },
  },
  render: () => (
    <RudiStack space="group">
      <RudiRadioGroup label="Plan">
        <RudiRadio value="starter">Starter</RudiRadio>
        <RudiRadio value="pro">Pro</RudiRadio>
        <RudiRadio value="enterprise">Enterprise</RudiRadio>
      </RudiRadioGroup>
      <RudiRadioGroup label="Size" orientation="horizontal">
        <RudiRadio value="s">S</RudiRadio>
        <RudiRadio value="m">M</RudiRadio>
        <RudiRadio value="l">L</RudiRadio>
      </RudiRadioGroup>
    </RudiStack>
  ),
}

export const WithDescription: Story = {
  name: 'With description',
  parameters: {
    docs: {
      description: {
        story:
          'Add `description` for help text that applies to the whole group, such as whether the choice can be changed later. It is hidden while an error is shown.',
      },
    },
  },
  render: () => (
    <RudiRadioGroup
      label="Plan"
      description="You can change your plan at any time."
    >
      <RudiRadio value="starter">Starter: free forever</RudiRadio>
      <RudiRadio value="pro">Pro: $12/month</RudiRadio>
      <RudiRadio value="enterprise">Enterprise: contact us</RudiRadio>
    </RudiRadioGroup>
  ),
}

function ShippingChoice() {
  const [speed, setSpeed] = useState('standard')
  return (
    <RudiStack space="content">
      <RudiRadioGroup label="Shipping speed" value={speed} onChange={setSpeed}>
        <RudiRadio value="standard">Standard (5–7 days)</RudiRadio>
        <RudiRadio value="express">Express (2–3 days)</RudiRadio>
        <RudiRadio value="overnight">Overnight (next day)</RudiRadio>
      </RudiRadioGroup>
      <p>Selected: {speed}</p>
    </RudiStack>
  )
}

export const Controlled: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Pass `value` and `onChange` when other UI depends on the choice, such as a price summary. `onChange` receives the selected option\'s `value` string, not an event. Use `defaultValue` when nothing else needs it.',
      },
      source: {
        code: `function ShippingChoice() {
  const [speed, setSpeed] = useState('standard')

  return (
    <RudiRadioGroup label="Shipping speed" value={speed} onChange={setSpeed}>
      <RudiRadio value="standard">Standard (5–7 days)</RudiRadio>
      <RudiRadio value="express">Express (2–3 days)</RudiRadio>
      <RudiRadio value="overnight">Overnight (next day)</RudiRadio>
    </RudiRadioGroup>
  )
}`,
      },
    },
  },
  render: () => <ShippingChoice />,
}

export const RequiredChoice: Story = {
  name: 'Required choice',
  parameters: {
    docs: {
      description: {
        story:
          'Set `isRequired` when the form can\'t go on without an answer. The label gets an asterisk, and the group is marked required for assistive technology. It doesn\'t select an option, show an error, or block form submission. When the choice is missing on submit, set `errorMessage`, as the Validation example does.',
      },
    },
  },
  render: () => (
    <RudiRadioGroup label="Shipping speed" isRequired>
      <RudiRadio value="standard">Standard (5–7 days)</RudiRadio>
      <RudiRadio value="express">Express (2–3 days)</RudiRadio>
      <RudiRadio value="overnight">Overnight (next day)</RudiRadio>
    </RudiRadioGroup>
  ),
}

export const Validation: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Set `errorMessage` to mark the group invalid and show the message beneath it. Use it with `isRequired` when the choice is missing on submit, and write the message as a fix ("Choose a shipping speed").',
      },
    },
  },
  render: () => (
    <RudiRadioGroup
      label="Shipping speed"
      isRequired
      errorMessage="Choose a shipping speed."
    >
      <RudiRadio value="standard">Standard (5–7 days)</RudiRadio>
      <RudiRadio value="express">Express (2–3 days)</RudiRadio>
      <RudiRadio value="overnight">Overnight (next day)</RudiRadio>
    </RudiRadioGroup>
  ),
}

export const Disabled: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Set `isDisabled` on the group to disable every option at once, for example while a choice is locked. Say why it is unavailable in nearby text.',
      },
    },
  },
  render: () => (
    <RudiRadioGroup label="Region" isDisabled defaultValue="eu">
      <RudiRadio value="us">United States</RudiRadio>
      <RudiRadio value="eu">Europe</RudiRadio>
      <RudiRadio value="ap">Asia Pacific</RudiRadio>
    </RudiRadioGroup>
  ),
}

function PlanOption({ icon, title, text }: { icon: string; title: string; text: string }) {
  return (
    <>
      <RudiIcon icon={icon} size="lg" />
      <RudiText as="span" weight="medium" noMargin>
        {title}
      </RudiText>
      <RudiText as="span" variant="body-sm" tone="subtle" noMargin>
        {text}
      </RudiText>
    </>
  )
}

export const CardOptions: Story = {
  name: 'Card options',
  parameters: {
    docs: {
      description: {
        story:
          'Set `variant="card"` when each option has a title and supporting text, such as a plan or a delivery method. Each option becomes a bordered row you can click anywhere. The selected card has a heavier border and a fill, and its radio control stays visible so selection never depends on color alone. Children can hold an icon, a title and supporting text; use `span`s, not block elements.',
      },
    },
  },
  render: () => (
    <RudiRadioGroup label="Plan" variant="card" defaultValue="pro">
      <RudiRadio value="starter">
        <PlanOption icon="mdi:rocket-launch-outline" title="Starter" text="Free for one project." />
      </RudiRadio>
      <RudiRadio value="pro">
        <PlanOption icon="mdi:star-outline" title="Pro" text="$12 a month. Unlimited projects." />
      </RudiRadio>
      <RudiRadio value="enterprise">
        <PlanOption icon="mdi:domain" title="Enterprise" text="Contact us for pricing." />
      </RudiRadio>
    </RudiRadioGroup>
  ),
}

export const CardsInARow: Story = {
  name: 'Cards in a row',
  parameters: {
    docs: {
      description: {
        story:
          'With `orientation="horizontal"` the cards share the row in equal widths and wrap when there is no room. Keep to two to four options, with similar amounts of text in each.',
      },
    },
  },
  render: () => (
    <RudiRadioGroup label="Billing" variant="card" orientation="horizontal" defaultValue="yearly">
      <RudiRadio value="monthly">
        <RudiText as="span" weight="medium" noMargin>
          Monthly
        </RudiText>
        <RudiText as="span" variant="body-sm" tone="subtle" noMargin>
          $12 a month
        </RudiText>
      </RudiRadio>
      <RudiRadio value="yearly">
        <RudiText as="span" weight="medium" noMargin>
          Yearly
        </RudiText>
        <RudiText as="span" variant="body-sm" tone="subtle" noMargin>
          $120 a year. Two months free.
        </RudiText>
      </RudiRadio>
    </RudiRadioGroup>
  ),
}

export const CardStates: Story = {
  name: 'Card error and disabled states',
  parameters: {
    docs: {
      description: {
        story:
          'An `errorMessage` turns the unselected card borders to the error color and shows the message below, as in a default group. `isDisabled` dims every card and blocks them; disable a single option with `isDisabled` on its `RudiRadio`.',
      },
    },
  },
  render: () => (
    <RudiStack space="group">
      <RudiRadioGroup label="Delivery" variant="card" errorMessage="Choose a delivery method.">
        <RudiRadio value="post">Post</RudiRadio>
        <RudiRadio value="courier">Courier</RudiRadio>
      </RudiRadioGroup>
      <RudiRadioGroup label="Region" variant="card" defaultValue="eu">
        <RudiRadio value="us">United States</RudiRadio>
        <RudiRadio value="eu">Europe</RudiRadio>
        <RudiRadio value="ap" isDisabled>
          Asia Pacific (unavailable)
        </RudiRadio>
      </RudiRadioGroup>
    </RudiStack>
  ),
}

export const HiddenLabel: Story = {
  name: 'Hidden label',
  parameters: {
    docs: {
      description: {
        story:
          'Set `labelHidden` when a heading nearby already names the group. The label stays as the group\'s accessible name.',
      },
    },
  },
  render: () => (
    <RudiRadioGroup label="Billing period" labelHidden defaultValue="monthly">
      <RudiRadio value="monthly">Monthly</RudiRadio>
      <RudiRadio value="yearly">Yearly</RudiRadio>
    </RudiRadioGroup>
  ),
}

export const GroupAsAStep: Story = {
  name: 'Group as the main question',
  parameters: {
    docs: {
      description: {
        story:
          'When one group fills a step, set `labelSize` to make its label the largest text, and `descriptionPosition="top"` so people read the help before choosing. Checkbox groups take both props.',
      },
    },
  },
  render: () => (
    <RudiRadioGroup
      label="How did you sleep last night?"
      labelSize="xl"
      description="Count the time you were asleep, not the time in bed."
      descriptionPosition="top"
    >
      <RudiRadio value="9">9 hours or more</RudiRadio>
      <RudiRadio value="7">7 to 8 hours</RudiRadio>
      <RudiRadio value="5">5 to 6 hours</RudiRadio>
    </RudiRadioGroup>
  ),
}
