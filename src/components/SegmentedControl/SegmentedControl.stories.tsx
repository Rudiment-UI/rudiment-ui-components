import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { RudiSegmentedControl } from './SegmentedControl'
import { RudiSegment } from './Segment'
import { RudiStack } from '@/layouts/Stack/Stack'

const meta = {
  title: 'Components/Forms/SegmentedControl',
  component: RudiSegmentedControl,
  tags: ['autodocs', 'new'],
  parameters: {
    docs: {
      description: {
        component:
          'A row of connected segments for choosing exactly one option from a short set, such as a chart range. It is a radio group, so one Tab stop and the arrow keys move the selection. To switch between sections of a page, use `RudiTabs`.',
      },
    },
  },
  args: {
    label: 'Range',
    defaultValue: '1w',
    children: [
      <RudiSegment key="1d" value="1d">
        1D
      </RudiSegment>,
      <RudiSegment key="1w" value="1w">
        1W
      </RudiSegment>,
      <RudiSegment key="1m" value="1m">
        1M
      </RudiSegment>,
      <RudiSegment key="1y" value="1y">
        1Y
      </RudiSegment>,
    ],
  },
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    children: { control: false, table: { category: 'Content' } },
    labelHidden: { control: 'boolean', table: { category: 'Appearance' } },
    size: { control: 'select', options: ['sm', 'md'], table: { category: 'Appearance' } },
    fullWidth: { control: 'boolean', table: { category: 'Layout' } },
    className: { control: 'text', table: { category: 'Appearance' } },
    isDisabled: { control: 'boolean', table: { category: 'State' } },
    value: { control: 'text', table: { category: 'State' } },
    defaultValue: { control: 'text', table: { category: 'State' } },
    onChange: { action: 'changed', table: { category: 'Events' } },
  },
} satisfies Meta<typeof RudiSegmentedControl>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A medium control with the label shown above it. Change the props in the API reference below to try every option on this example.',
      },
    },
  },
}

function RangePicker() {
  const [range, setRange] = useState('1w')
  return (
    <RudiStack space="content">
      <RudiSegmentedControl label="Range" labelHidden value={range} onChange={setRange}>
        <RudiSegment value="1d">1D</RudiSegment>
        <RudiSegment value="1w">1W</RudiSegment>
        <RudiSegment value="1m">1M</RudiSegment>
        <RudiSegment value="1y">1Y</RudiSegment>
      </RudiSegmentedControl>
      <p>Showing the last {range.toUpperCase()}.</p>
    </RudiStack>
  )
}

export const ChartRange: Story = {
  name: 'Chart range',
  parameters: {
    docs: {
      description: {
        story:
          'Use `labelHidden` when the segments explain themselves, such as a range beside a chart. The label stays the accessible name. `onChange` receives the segment\'s `value` string. Use the arrow keys to move the selection.',
      },
      source: {
        code: `function RangePicker() {
  const [range, setRange] = useState('1w')

  return (
    <RudiSegmentedControl label="Range" labelHidden value={range} onChange={setRange}>
      <RudiSegment value="1d">1D</RudiSegment>
      <RudiSegment value="1w">1W</RudiSegment>
      <RudiSegment value="1m">1M</RudiSegment>
      <RudiSegment value="1y">1Y</RudiSegment>
    </RudiSegmentedControl>
  )
}`,
      },
    },
  },
  render: () => <RangePicker />,
}

export const Sizes: Story = {
  parameters: {
    docs: {
      description: {
        story:
          '`md` matches the height of a text field. Use `sm` in toolbars and card headers.',
      },
    },
  },
  render: () => (
    <RudiStack space="group">
      <RudiSegmentedControl label="Small" size="sm" defaultValue="b">
        <RudiSegment value="a">Day</RudiSegment>
        <RudiSegment value="b">Week</RudiSegment>
        <RudiSegment value="c">Month</RudiSegment>
      </RudiSegmentedControl>
      <RudiSegmentedControl label="Medium" size="md" defaultValue="b">
        <RudiSegment value="a">Day</RudiSegment>
        <RudiSegment value="b">Week</RudiSegment>
        <RudiSegment value="c">Month</RudiSegment>
      </RudiSegmentedControl>
    </RudiStack>
  ),
}

export const WithIcons: Story = {
  name: 'With icons',
  parameters: {
    docs: {
      description: {
        story:
          'Add `icon` to a segment to show it before the label. For an icon-only segment, leave out the label and set `aria-label`: an icon alone has no accessible name.',
      },
    },
  },
  render: () => (
    <RudiStack space="group">
      <RudiSegmentedControl label="Layout" defaultValue="list">
        <RudiSegment value="list" icon="mdi:view-list">
          List
        </RudiSegment>
        <RudiSegment value="grid" icon="mdi:view-grid">
          Grid
        </RudiSegment>
      </RudiSegmentedControl>
      <RudiSegmentedControl label="View" defaultValue="chart">
        <RudiSegment value="chart" icon="mdi:chart-line" aria-label="Chart" />
        <RudiSegment value="table" icon="mdi:table" aria-label="Table" />
        <RudiSegment value="map" icon="mdi:map-outline" aria-label="Map" />
      </RudiSegmentedControl>
    </RudiStack>
  ),
}

export const FullWidth: Story = {
  name: 'Full width',
  parameters: {
    docs: {
      description: {
        story:
          'Set `fullWidth` to fill the container with equal-width segments, which suits a narrow column or a phone layout.',
      },
    },
  },
  render: () => (
    <RudiSegmentedControl label="Billing" fullWidth defaultValue="yearly">
      <RudiSegment value="monthly">Monthly</RudiSegment>
      <RudiSegment value="yearly">Yearly</RudiSegment>
    </RudiSegmentedControl>
  ),
}

export const Disabled: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Set `isDisabled` on the control to disable every segment, or on one `RudiSegment` for a single unavailable option. Say why in nearby text.',
      },
    },
  },
  render: () => (
    <RudiStack space="group">
      <RudiSegmentedControl label="Locked" isDisabled defaultValue="1m">
        <RudiSegment value="1w">1W</RudiSegment>
        <RudiSegment value="1m">1M</RudiSegment>
        <RudiSegment value="1y">1Y</RudiSegment>
      </RudiSegmentedControl>
      <RudiSegmentedControl label="One option unavailable" defaultValue="1w">
        <RudiSegment value="1w">1W</RudiSegment>
        <RudiSegment value="1m">1M</RudiSegment>
        <RudiSegment value="1y" isDisabled>
          1Y
        </RudiSegment>
      </RudiSegmentedControl>
    </RudiStack>
  ),
}
