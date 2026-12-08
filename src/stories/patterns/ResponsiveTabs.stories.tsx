import type { Meta, StoryObj } from '@storybook/react-vite'
import { ResponsiveTabs } from './ResponsiveTabs'
import source from './ResponsiveTabs.tsx?raw'
import styles from './ResponsiveTabs.css?raw'
import { recipeParameters } from './recipeStory'

const meta = {
  title: 'Patterns/Responsive Tabs',
  component: ResponsiveTabs,
  tags: ['autodocs'],
  parameters: {
    devicePreview: { height: 360 },
    ...recipeParameters(
      source,
      'Tabs that turn into a select below the `sm` breakpoint, for a tab list too wide for a phone. Both controls share one selected value, and the stylesheet decides which one shows. Pick a device above the example to see the switch.',
      { file: 'ResponsiveTabs.css', css: styles, heading: 'Styles' },
    ),
  },
} satisfies Meta<typeof ResponsiveTabs>

export default meta
type Story = StoryObj<typeof meta>

/** Sizes to the preview. Pick a device with the viewport tool in the toolbar. */
export const Default: Story = {}

/** Locked to the 375px phone preset, where the select shows. Not shown on the docs page, which can't resize a story. */
export const Phone: Story = {
  tags: ['!autodocs'],
  globals: { viewport: { value: 'phone', isRotated: false } },
}
