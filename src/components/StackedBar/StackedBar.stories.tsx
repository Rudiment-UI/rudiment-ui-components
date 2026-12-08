import type { Meta, StoryObj } from '@storybook/react'
import { RudiStackedBar } from './StackedBar'
import { RudiStack } from '@/layouts/Stack/Stack'

const budget = [
  { label: 'Rent', value: 1200 },
  { label: 'Food', value: 480 },
  { label: 'Travel', value: 260 },
  { label: 'Fun', value: 140 },
]

const meta = {
  title: 'Components/Data/StackedBar',
  component: RudiStackedBar,
  tags: ['autodocs', 'new'],
  parameters: {
    docs: {
      description: {
        component:
          'A horizontal bar that splits one track between several labelled values, such as budget spent per category. Use ProgressBar for a single value.',
      },
    },
  },
  args: {
    label: 'Spent this month',
    segments: budget,
    size: 'md',
    showLegend: true,
    labelHidden: false,
    formatValue: (value: number) => `$${value.toLocaleString('en-US')}`,
  },
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    labelHidden: { control: 'boolean', table: { category: 'Content' } },
    segments: { control: 'object', table: { category: 'Content' } },
    maxValue: { control: 'number', table: { category: 'Content' } },
    formatValue: { control: false, table: { category: 'Content' } },
    size: { control: 'inline-radio', options: ['sm', 'md'], table: { category: 'Appearance' } },
    showLegend: { control: 'boolean', table: { category: 'Appearance' } },
    className: { control: 'text', table: { category: 'Appearance' } },
  },
} satisfies Meta<typeof RudiStackedBar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Show how one total divides between parts. With no `maxValue` the track is full and each part is its share of the sum. Change the props in the API reference below to try every option on this example.',
      },
    },
  },
}

export const AgainstALimit: Story = {
  name: 'Against a limit',
  parameters: {
    docs: {
      description: {
        story:
          'Set `maxValue` to show how much of a limit is used: the unused part of the track stays empty. If the parts add up to more than `maxValue`, the bar is drawn full and the parts keep their proportions to each other.',
      },
    },
  },
  render: (args) => (
    <RudiStack space="group">
      <RudiStackedBar {...args} label="Under budget" maxValue={2500} />
      <RudiStackedBar {...args} label="Over budget" maxValue={1500} />
    </RudiStack>
  ),
}

export const CustomColors: Story = {
  name: 'Custom colors',
  parameters: {
    docs: {
      description: {
        story:
          "Parts take the chart series colors in order, which follow the theme. Set a part's `color` only when the color carries meaning, such as a status. Any CSS color works, including `var(--rudi-...)`.",
      },
    },
  },
  args: {
    label: 'Tasks',
    formatValue: (value: number) => `${value} tasks`,
    segments: [
      { label: 'Done', value: 14, color: 'var(--rudi-color-feedback-success)' },
      { label: 'In progress', value: 5 },
      { label: 'Blocked', value: 2, color: 'var(--rudi-color-feedback-error)' },
    ],
  },
}

export const EdgeValues: Story = {
  name: 'Zero and very small values',
  parameters: {
    docs: {
      description: {
        story:
          'A part of 0 is not drawn but stays in the legend. A very small part is kept to a visible minimum width, so it does not vanish next to large ones.',
      },
    },
  },
  args: {
    label: 'Support tickets',
    formatValue: (value: number) => String(value),
    segments: [
      { label: 'Open', value: 640 },
      { label: 'Waiting', value: 3 },
      { label: 'Escalated', value: 0 },
      { label: 'Closed', value: 1200 },
    ],
  },
}

export const WithoutLegend: Story = {
  name: 'Without a legend',
  parameters: {
    docs: {
      description: {
        story:
          'Turn the legend off when the labels sit beside the bar. The bar then becomes one image whose accessible name lists every part and its value. `labelHidden` hides the title too; it stays the accessible name.',
      },
    },
  },
  render: (args) => (
    <RudiStack space="group">
      <RudiStackedBar {...args} showLegend={false} size="sm" />
      <RudiStackedBar {...args} showLegend={false} labelHidden label="Spent this month, label hidden" />
    </RudiStack>
  ),
}
