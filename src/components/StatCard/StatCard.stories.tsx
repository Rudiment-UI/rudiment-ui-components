import type { Meta, StoryObj } from '@storybook/react'
import { RudiStatCard } from './StatCard'
import { RudiGrid } from '../../layouts/Grid/Grid'
import { RudiSparkline } from '../Charts/Sparkline/Sparkline'

const meta = {
  title: 'Components/Data/StatCard',
  component: RudiStatCard,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'A composite component for displaying key metrics with optional trend indicators.',
      },
    },
  },
  args: {
    label: 'Total Revenue',
    value: '$12,450',
    delta: '+12.5%',
    trend: 'up',
  },
  argTypes: {
    label: {
      control: 'text',
      table: { category: 'Content' },
    },
    value: {
      control: 'text',
      table: { category: 'Content' },
    },
    delta: {
      control: 'text',
      table: { category: 'Content' },
    },
    variant: {
      control: 'select',
      options: ['outlined', 'filled', 'inverse'],
      table: { category: 'Appearance' },
    },
    trend: {
      control: 'select',
      options: ['up', 'down', 'neutral'],
      table: { category: 'Appearance' },
    },
    className: {
      control: 'text',
      table: { category: 'Appearance' },
    },
  },
} satisfies Meta<typeof RudiStatCard>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Show one metric with a descriptive `label` and a prominent `value`. A number without a label ("12,450") has no meaning on its own. Change the props in the API reference below to try every option on this example.',
      },
    },
  },
}

export const Trends: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Set `trend` to match `delta`. It controls the color, the icon and the screen reader text ("Increased +12.5%"). The default, `neutral`, reads as "No change". Use `trendLabel` to reword or translate that text.',
      },
    },
  },
  render: (args) => (
    <RudiGrid minCellWidth="12rem" space="content">
      <RudiStatCard
        {...args}
        label="Revenue"
        value="$12,450"
        delta="+12.5%"
        trend="up"
      />
      <RudiStatCard
        {...args}
        label="Bounce rate"
        value="42.3%"
        delta="-3.2%"
        trend="down"
      />
      <RudiStatCard
        {...args}
        label="Active users"
        value="1,024"
        delta="0%"
        trend="neutral"
      />
    </RudiGrid>
  ),
}

export const ValueOnly: Story = {
  name: 'Value only',
  parameters: {
    docs: {
      description: {
        story:
          'Leave out `delta` when there is nothing to compare against. `value` accepts a number as well as a formatted string.',
      },
    },
  },
  render: (args) => (
    <RudiGrid minCellWidth="12rem" space="content">
      <RudiStatCard
        label="Total orders"
        value="3,842"
        className={args.className}
      />
      <RudiStatCard
        label="Items in stock"
        value={1234}
        className={args.className}
      />
    </RudiGrid>
  ),
}

export const WithContext: Story = {
  name: 'With context',
  parameters: {
    docs: {
      description: {
        story:
          'Pass children to add context under the value, such as the comparison period. Use StatCard for numbers and KPIs, not paragraphs.',
      },
    },
  },
  args: {
    label: 'Conversion rate',
    value: '5.2%',
    delta: '+0.8%',
    trend: 'up',
    children: (
      <span
        style={{
          fontSize: '0.75rem',
          color: 'var(--rudi-color-text-secondary, #6b7280)',
        }}
      >
        vs. last 30 days
      </span>
    ),
  },
}

export const Variants: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Use `outlined` for a grid of equal metrics, `filled` for a quieter card without a border, and `inverse` for the one figure the page is about. `inverse` flips against the page, so it is dark on the light themes and light on the dark ones. Delta colors and a `RudiSparkline` child adapt to each.',
      },
    },
  },
  render: (args) => (
    <RudiGrid minCellWidth="14rem" space="content">
      {(['outlined', 'filled', 'inverse'] as const).map((variant) => (
        <RudiStatCard key={variant} {...args} variant={variant} label={`Balance (${variant})`}>
          <RudiSparkline
            label="Balance over 7 days"
            data={[12, 14, 13, 17, 16, 19, 22]}
            tone={args.trend === 'down' ? 'error' : 'success'}
          />
        </RudiStatCard>
      ))}
    </RudiGrid>
  ),
}

export const InverseTrends: Story = {
  name: 'Inverse trends',
  parameters: {
    docs: {
      description: {
        story:
          'On the `inverse` variant the up, down and neutral deltas each keep their own color, and the trend icon and screen reader text stay as on the other variants.',
      },
    },
  },
  render: () => (
    <RudiGrid minCellWidth="14rem" space="content">
      <RudiStatCard variant="inverse" label="Revenue" value="$48,200" delta="+4.2%" trend="up" />
      <RudiStatCard variant="inverse" label="Refunds" value="$1,020" delta="-8%" trend="down" />
      <RudiStatCard variant="inverse" label="Orders" value="312" delta="0%" trend="neutral">
        <span>vs. last 30 days</span>
      </RudiStatCard>
    </RudiGrid>
  ),
}
