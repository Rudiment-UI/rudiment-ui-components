import type { Meta, StoryObj } from '@storybook/react'
import { RudiDonutChart } from './DonutChart'

const sampleData = [
  { name: 'Desktop', value: 4200 },
  { name: 'Mobile', value: 3100 },
  { name: 'Tablet', value: 800 },
  { name: 'Other', value: 300 },
]

const meta = {
  title: 'Components/Data/Charts/DonutChart',
  component: RudiDonutChart,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'A token-aware donut chart wrapper around Recharts. Displays part-to-whole relationships with configurable inner radius and automatic dark mode theming via design tokens.',
      },
    },
  },
  args: {
    data: sampleData,
    label: 'Traffic by device',
    innerRadius: 60,
    showLabels: false,
    showLegend: true,
    height: 300,
  },
  argTypes: {
    thickness: {
      control: { type: 'range', min: 8, max: 60, step: 2 },
      table: { category: 'Appearance' },
    },
    centerContent: { control: false, table: { category: 'Content' } },
    renderTooltip: { control: false, table: { category: 'Content' } },
    innerRadius: {
      control: { type: 'range', min: 0, max: 100, step: 5 },
      table: { category: 'Appearance' },
    },
    showLabels: {
      control: 'boolean',
      table: { category: 'Appearance' },
    },
    showLegend: {
      control: 'boolean',
      table: { category: 'Appearance' },
    },
    height: {
      control: 'number',
      table: { category: 'Appearance' },
    },
    label: {
      control: 'text',
      table: { category: 'Content' },
    },
  },
} satisfies Meta<typeof RudiDonutChart>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Show how a whole divides into a few parts, such as traffic by device. This chart is driven by its args, so the controls in the API reference below change it.',
      },
    },
  },
}

export const WithLabels: Story = {
  name: 'With labels',
  parameters: {
    docs: {
      description: {
        story:
          'Set `showLabels` to print values on the segments when readers need numbers and not only proportions.',
      },
    },
  },
  args: {
    showLabels: true,
    label: 'Traffic by device with labels',
  },
}

export const RingThickness: Story = {
  name: 'Ring thickness',
  parameters: {
    docs: {
      description: {
        story:
          'Compare `innerRadius` values: a thicker ring (lower value) makes segments easier to see, a thinner one (higher value) looks lighter and leaves room for a center figure.',
      },
    },
  },
  render: (args) => (
    <div
      style={{
        display: 'grid',
        gap: '1.5rem',
        gridTemplateColumns: 'repeat(auto-fit, minmax(16rem, 1fr))',
      }}
    >
      <RudiDonutChart {...args} innerRadius={30} label="Traffic, thick ring" />
      <RudiDonutChart {...args} innerRadius={80} label="Traffic, thin ring" />
    </div>
  ),
}

export const ManySegments: Story = {
  name: 'Many segments',
  parameters: {
    docs: {
      description: {
        story:
          'A donut supports up to 8 segments before colors repeat. With this many, consider grouping the smallest into "Other" or using a bar chart so values can be compared.',
      },
    },
  },
  args: {
    data: [
      { name: 'Chrome', value: 6200 },
      { name: 'Safari', value: 2800 },
      { name: 'Firefox', value: 1200 },
      { name: 'Edge', value: 900 },
      { name: 'Opera', value: 400 },
      { name: 'Brave', value: 300 },
      { name: 'Arc', value: 200 },
      { name: 'Other', value: 100 },
    ],
    label: 'Browser market share',
  },
}

export const SliceColors: Story = {
  name: 'Slice colors',
  parameters: {
    docs: {
      description: {
        story:
          'Give a slice a `color` when its meaning is fixed, such as a category the user picked. Any CSS color works, including `var(--rudi-...)` tokens. Slices without one take the next chart theme color.',
      },
    },
  },
  args: {
    label: 'Spending by category',
    data: [
      { name: 'Rent', value: 1200, color: 'var(--rudi-color-dataviz-series-1)' },
      { name: 'Food', value: 480, color: 'var(--rudi-color-dataviz-series-5)' },
      { name: 'Travel', value: 260, color: 'var(--rudi-color-dataviz-series-3)' },
      { name: 'Fun', value: 140 },
    ],
  },
}

export const CenterContent: Story = {
  name: 'Center content',
  parameters: {
    docs: {
      description: {
        story:
          'Put a total or a caption in the hole with `centerContent`. It stays centered on the ring with the legend shown or hidden. `thickness` sets the ring width. Hover a slice to see a custom `renderTooltip`.',
      },
    },
  },
  render: (args) => (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <RudiDonutChart
        {...args}
        label="Traffic, total in the center"
        thickness={20}
        centerContent={
          <>
            <strong style={{ fontSize: '1.5rem' }}>8,400</strong>
            <span>visits</span>
          </>
        }
        renderTooltip={({ items }) => (
          <div>
            {items[0].name}: {items[0].formattedValue}
          </div>
        )}
      />
      <RudiDonutChart
        {...args}
        showLegend={false}
        height={220}
        label="Traffic, no legend"
        centerContent={<strong>8,400</strong>}
      />
    </div>
  ),
}
