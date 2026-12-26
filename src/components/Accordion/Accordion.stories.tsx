import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { RudiAccordion, RudiAccordionItem } from './Accordion'
import { RudiButton } from '../Button/Button'
import { RudiCard, RudiCardBody } from '../Card/Card'
import { RudiForm } from '../Form/Form'
import { RudiInput } from '../Input/Input'
import { RudiSectionHeader } from '../SectionHeader/SectionHeader'
import { RudiStack } from '../../layouts/Stack/Stack'
import { RudiText } from '../../typography/Text/Text'

const sections = [
  <RudiAccordionItem key="shipping" id="shipping" title="Shipping">
    <RudiText noMargin>Orders ship within two business days. We email a tracking link when the courier collects the parcel.</RudiText>
  </RudiAccordionItem>,
  <RudiAccordionItem key="returns" id="returns" title="Returns">
    <RudiText noMargin>Send an unused item back within 30 days for a full refund.</RudiText>
  </RudiAccordionItem>,
  <RudiAccordionItem key="warranty" id="warranty" title="Warranty">
    <RudiText noMargin>Every item is covered for two years against faults in materials.</RudiText>
  </RudiAccordionItem>,
  <RudiAccordionItem key="care" id="care" title="Care instructions">
    <RudiText noMargin>Wipe clean with a damp cloth. Don't put it in the dishwasher.</RudiText>
  </RudiAccordionItem>,
]

const meta = {
  title: 'Components/Elements/Accordion',
  component: RudiAccordion,
  subcomponents: { RudiAccordionItem },
  tags: ['autodocs', 'new'],
  parameters: {
    docs: {
      description: {
        component:
          'A list of sections that people open and close. Each header is a button inside a real heading. A `RudiForm` error for a field in a closed section opens it. A link on the same page to an `id` inside the section opens it only in browsers that support `hidden="until-found"`. A link from another page may leave it closed.',
      },
    },
  },
  args: {
    defaultExpandedKeys: [],
    children: sections,
  },
  argTypes: {
    children: {
      control: false,
      table: { category: 'Content' },
    },
    headingLevel: {
      control: 'select',
      options: [1, 2, 3, 4, 5, 6],
      table: { category: 'Content' },
    },
    expansionMode: {
      control: 'inline-radio',
      options: ['multiple', 'single'],
      table: { category: 'State' },
    },
    expandedKeys: {
      control: false,
      table: { category: 'State' },
    },
    defaultExpandedKeys: {
      control: false,
      table: { category: 'State' },
    },
    className: {
      control: 'text',
      table: { category: 'Appearance' },
    },
    onExpandedChange: {
      action: 'expandedChange',
      table: { category: 'Events' },
    },
  },
} satisfies Meta<typeof RudiAccordion>

export default meta
type Story = StoryObj<typeof meta>

const story = (text: string, code?: string) => ({
  docs: { description: { story: text }, ...(code && { source: { code } }) },
})

export const Default: Story = {
  parameters: story(
    'Use an accordion when a page has several sections of the same kind and most people read only a few. Any number can be open at once.',
  ),
}

export const OpenAtTheStart: Story = {
  name: 'Sections open at the start',
  parameters: story(
    'List the sections most people need in `defaultExpandedKeys`, so they can read them without opening anything.',
  ),
  args: { defaultExpandedKeys: ['shipping', 'returns'] },
}

const topics = ['shipping', 'returns', 'warranty', 'care']

function ExpandAll() {
  const [open, setOpen] = useState<string[]>([])
  const isAllOpen = open.length === topics.length
  return (
    <RudiStack space="content">
      <div>
        <RudiButton variant="secondary" size="sm" onPress={() => setOpen(isAllOpen ? [] : topics)}>
          {isAllOpen ? 'Collapse all' : 'Expand all'}
        </RudiButton>
      </div>
      <RudiAccordion expandedKeys={open} onExpandedChange={setOpen}>
        {sections}
      </RudiAccordion>
    </RudiStack>
  )
}

export const ExpandAndCollapseAll: Story = {
  name: 'Expand and collapse all',
  parameters: story(
    'Control the open sections with `expandedKeys` and `onExpandedChange`. A button that opens everything helps people who want to read or print the whole page.',
    `const topics = ['shipping', 'returns']

function ExpandAll() {
  const [open, setOpen] = useState<string[]>([])
  const isAllOpen = open.length === topics.length
  return (
    <RudiStack space="content">
      <div>
        <RudiButton variant="secondary" size="sm" onPress={() => setOpen(isAllOpen ? [] : topics)}>
          {isAllOpen ? 'Collapse all' : 'Expand all'}
        </RudiButton>
      </div>
      <RudiAccordion expandedKeys={open} onExpandedChange={setOpen}>
        <RudiAccordionItem id="shipping" title="Shipping">…</RudiAccordionItem>
        <RudiAccordionItem id="returns" title="Returns">…</RudiAccordionItem>
      </RudiAccordion>
    </RudiStack>
  )
}`,
  ),
  render: () => <ExpandAll />,
}

export const OneAtATime: Story = {
  name: 'One section open at a time',
  parameters: story(
    'With `expansionMode="single"`, opening a section closes the open one, and the header you pressed stays in view. Use it only for long sections that stand alone, because people can\'t compare two of them.',
  ),
  render: () => (
    <RudiAccordion expansionMode="single" defaultExpandedKeys={['day-1']}>
      <RudiAccordionItem id="day-1" title="Day 1: Lisbon">
        <RudiStack space="content">
          {['Morning', 'Midday', 'Afternoon', 'Evening', 'Night'].map((time) => (
            <RudiText key={time} noMargin>
              {time}: walk up through Alfama to the castle, stop for coffee at a viewpoint, then take the tram back down to
              the river. Allow time for the queue, which is shortest before ten and after four.
            </RudiText>
          ))}
        </RudiStack>
      </RudiAccordionItem>
      <RudiAccordionItem id="day-2" title="Day 2: Sintra">
        <RudiText noMargin>Take the train from Rossio station and visit the palace first.</RudiText>
      </RudiAccordionItem>
      <RudiAccordionItem id="day-3" title="Day 3: Porto">
        <RudiText noMargin>Leave after breakfast. The fast train takes about three hours.</RudiText>
      </RudiAccordionItem>
    </RudiAccordion>
  ),
}

export const HeadingLevels: Story = {
  name: "Matching the page's headings",
  parameters: story(
    'Set `headingLevel` one below the heading that introduces the accordion. People who move through a page by its headings then find each section in the right place in the outline.',
  ),
  render: () => (
    <RudiStack space="content">
      <RudiSectionHeader title="Order help" headingLevel={3} />
      <RudiAccordion headingLevel={4}>{sections}</RudiAccordion>
    </RudiStack>
  ),
}

export const InsideACard: Story = {
  name: 'Inside a card',
  parameters: story(
    'The accordion draws no outer border, so it fits in a card without doubling the edge. Use `padding="sm"` to keep the rows clear of rounded corners.',
  ),
  render: () => (
    <RudiCard padding="sm">
      <RudiCardBody>
        <RudiAccordion>{sections}</RudiAccordion>
      </RudiCardBody>
    </RudiCard>
  ),
}

export const Unavailable: Story = {
  name: 'Unavailable section',
  parameters: story(
    "`isDisabled` takes the header out of the tab order, so the `Tab` key skips it. Say why the section is unavailable in text on the page.",
  ),
  render: () => (
    <RudiStack space="content">
      <RudiText noMargin>Invoices are available after your first payment.</RudiText>
      <RudiAccordion>
        <RudiAccordionItem id="plan" title="Plan">
          <RudiText noMargin>You are on the Team plan, billed yearly.</RudiText>
        </RudiAccordionItem>
        <RudiAccordionItem id="invoices" title="Invoices" isDisabled>
          <RudiText noMargin>No invoices yet.</RudiText>
        </RudiAccordionItem>
      </RudiAccordion>
    </RudiStack>
  ),
}

export const LongTitles: Story = {
  name: 'Long titles',
  parameters: story(
    'Titles wrap in a narrow container and the arrow stays centered. Keep them short when you can, because people scan the list before they open anything.',
  ),
  render: () => (
    <div style={{ maxWidth: '18rem' }}>
      <RudiAccordion>
        <RudiAccordionItem id="international" title="What happens when an international order is held at customs?">
          <RudiText noMargin>The courier contacts you. Duties are paid by the recipient.</RudiText>
        </RudiAccordionItem>
        <RudiAccordionItem id="address" title="Can I change the delivery address after the parcel has shipped?">
          <RudiText noMargin>Yes, once, from the tracking page.</RudiText>
        </RudiAccordionItem>
      </RudiAccordion>
    </div>
  ),
}

export const ErrorSummary: Story = {
  name: 'Linking to a field from an error summary',
  parameters: story(
    'A `RudiForm` error with a `fieldId` opens the section that holds the field, then moves focus to it. Fields in a closed section keep their values and are submitted. Keep required fields outside the accordion when you can.',
  ),
  render: () => (
    <RudiForm aria-label="Delivery" errors={[{ message: 'Enter a gate code of four digits.', fieldId: 'gate-code' }]}>
      <RudiInput label="Address" name="address" defaultValue="12 Harbour Street" />
      <RudiAccordion>
        <RudiAccordionItem id="access" title="Access to the building">
          <RudiInput
            id="gate-code"
            label="Gate code"
            name="gateCode"
            defaultValue="12"
            errorMessage="Enter a gate code of four digits."
          />
        </RudiAccordionItem>
        <RudiAccordionItem id="notes" title="Notes for the driver">
          <RudiInput label="Note" name="note" />
        </RudiAccordionItem>
      </RudiAccordion>
      <RudiButton type="submit">Save</RudiButton>
    </RudiForm>
  ),
}
