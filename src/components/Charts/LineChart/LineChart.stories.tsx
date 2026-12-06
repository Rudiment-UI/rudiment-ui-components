import type { Meta, StoryObj } from '@storybook/react'
import { RudiLineChart } from './LineChart'

const sampleData = [
  { month: 'Jan', revenue: 4000, profit: 2400, expenses: 1600 },
  { month: 'Feb', revenue: 3000, profit: 1398, expenses: 1602 },
  { month: 'Mar', revenue: 5000, profit: 3200, expenses: 1800 },
  { month: 'Apr', revenue: 2780, profit: 1908, expenses: 872 },
  { month: 'May', revenue: 1890, profit: 800, expenses: 1090 },
  { month: 'Jun', revenue: 2390, profit: 1200, expenses: 1190 },
]

const meta = {
  title: 'Components/Data/Charts/LineChart',
  component: RudiLineChart,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'A token-aware line chart wrapper around Recharts. Supports multiple series, curved and linear interpolation, and automatic dark mode theming via design tokens.',
      },
    },
  },
  args: {
    data: sampleData,
    dataKeys: ['revenue'],
    indexKey: 'month',
    label: 'Revenue over time',
    curved: true,
    showDots: true,
    showGrid: true,
    showLegend: true,
    height: 300,
  },
  argTypes: {
    showArea: { control: 'boolean', table: { category: 'Appearance' } },
    colors: { control: 'object', table: { category: 'Appearance' } },
    yTicks: { control: 'object', table: { category: 'Content' } },
    formatYTick: { control: false, table: { category: 'Content' } },
    formatXTick: { control: false, table: { category: 'Content' } },
    renderTooltip: { control: false, table: { category: 'Content' } },
    referenceLines: {
      control: 'object',
      table: { category: 'Content' },
    },
    yDomain: { control: 'object', table: { category: 'Layout' } },
    unit: { control: 'text', table: { category: 'Content' } },
    curved: {
      control: 'boolean',
      table: { category: 'Appearance' },
    },
    showDots: {
      control: 'boolean',
      table: { category: 'Appearance' },
    },
    showGrid: {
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
} satisfies Meta<typeof RudiLineChart>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Show how one value changes over time. This chart is driven by its args, so the controls in the API reference below change it.',
      },
    },
  },
}

export const MultipleSeries: Story = {
  name: 'Multiple series',
  parameters: {
    docs: {
      description: {
        story:
          'List several keys in `dataKeys` to compare related measures on one time axis. Keep the series to 8 or fewer so each keeps a distinct token color.',
      },
    },
  },
  args: {
    dataKeys: ['revenue', 'profit', 'expenses'],
    label: 'Financial overview',
  },
}

export const LineStyles: Story = {
  name: 'Line styles',
  parameters: {
    docs: {
      description: {
        story:
          'Compare the options for how the line is drawn. Use straight segments (`curved={false}`) when readers should not infer values between readings, and drop the dots with `showDots={false}` for dense data. Strip the grid, legend and dots for a bare trend.',
      },
    },
  },
  render: (args) => (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <RudiLineChart {...args} curved={false} label="Revenue with straight segments" />
      <RudiLineChart {...args} showDots={false} label="Revenue without dots" />
      <RudiLineChart
        {...args}
        showGrid={false}
        showLegend={false}
        showDots={false}
        label="Revenue, minimal"
      />
    </div>
  ),
}

export const Thresholds: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Mark a set-point or target with `referenceLines`, and set `yDomain` so the line stays in view. Without it the axis may scale to the data and push the threshold off the chart. Use `unit` to label values.',
      },
    },
  },
  args: {
    data: [
      { time: '00:00', probe: -191.2 },
      { time: '04:00', probe: -190.6 },
      { time: '08:00', probe: -143.8 },
      { time: '12:00', probe: -189.9 },
      { time: '16:00', probe: -191.0 },
    ],
    dataKeys: ['probe'],
    indexKey: 'time',
    label: 'Probe temperature against the alert set-point',
    unit: '°C',
    yDomain: [-200, -100],
    referenceLines: [{ y: -150, label: 'Set-point', tone: 'error' }],
    showLegend: false,
  },
}

const moods = ['', 'Very sad', 'Sad', 'Okay', 'Happy', 'Very happy']

const moodData = [
  { day: '2026-03-02', mood: 3 },
  { day: '2026-03-03', mood: 4 },
  { day: '2026-03-04', mood: 2 },
  { day: '2026-03-05', mood: 5 },
  { day: '2026-03-06', mood: 4 },
  { day: '2026-03-07', mood: null },
  { day: '2026-03-08', mood: 3 },
]

export const AreaFill: Story = {
  name: 'Area fill',
  parameters: {
    docs: {
      description: {
        story:
          'Set `showArea` to fill the space under each line, which suits a single series such as a price or balance. Gaps (`null` values) still break the line and the fill.',
      },
    },
  },
  args: {
    showArea: true,
    dataKeys: ['revenue'],
    label: 'Revenue with area fill',
    yTicks: [0, 2000, 4000, 6000],
    formatYTick: (value: number) => `$${value / 1000}k`,
  },
}

export const CustomAxisLabels: Story = {
  name: 'Custom axis labels',
  parameters: {
    docs: {
      description: {
        story:
          'Use `yTicks` to choose where the y axis ticks fall and `formatYTick` to print words instead of numbers. The axis widens to fit the longest label. `formatXTick` does the same for the x axis. Tooltips and the hidden data table keep the raw values.',
      },
    },
  },
  args: {
    data: moodData,
    dataKeys: ['mood'],
    indexKey: 'day',
    label: 'Mood over a week',
    yTicks: [1, 2, 3, 4, 5],
    formatYTick: (value: number) => moods[value] ?? String(value),
    formatXTick: (value: string | number) => String(value).slice(8),
    showLegend: false,
  },
}

export const CustomTooltip: Story = {
  name: 'Custom tooltip',
  parameters: {
    docs: {
      description: {
        story:
          'Pass `renderTooltip` to write the tooltip content yourself. It gets the hovered label and one item per series with the name, raw value, formatted value and color. The chart still draws the box around it. Hover the chart to see it.',
      },
    },
  },
  args: {
    dataKeys: ['revenue', 'profit'],
    label: 'Revenue and profit',
    colors: { revenue: 'var(--rudi-color-dataviz-series-3)' },
    renderTooltip: ({ label, items }) => (
      <div>
        <strong>{label}</strong>
        {items.map((item) => (
          <div key={item.name} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <span
              aria-hidden="true"
              style={{ inlineSize: '0.5rem', blockSize: '0.5rem', borderRadius: '50%', background: item.color }}
            />
            {item.name}: {item.formattedValue}
          </div>
        ))}
      </div>
    ),
  },
}

export const InAThemedSection: Story = {
  name: 'In a themed section',
  parameters: {
    docs: {
      description: {
        story:
          'A chart follows the nearest `data-theme`, so a dark panel on a light page needs no chart props. Bar and donut charts do the same.',
      },
    },
  },
  render: (args) => (
    <div
      data-theme="dark"
      style={{ padding: 'var(--rudi-spacing-4)', background: 'var(--rudi-color-background-surface)' }}
    >
      <RudiLineChart {...args} />
    </div>
  ),
}
