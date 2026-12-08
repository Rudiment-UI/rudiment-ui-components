import type { Meta, StoryObj } from '@storybook/react-vite'
import { MultiPane } from './MultiPane'
import source from './MultiPane.tsx?raw'
import styles from './MultiPane.css?raw'
import { recipeParameters } from './recipeStory'

const meta = {
  title: 'Patterns/Multi-Pane App',
  component: MultiPane,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    devicePreview: true,
    ...recipeParameters(
      source,
      'A notes app with navigation, a list, the open note and its actions side by side. On small screens it shows one pane at a time, with a `RudiBottomNav` for navigation and a `RudiFloatingActionButton` for a new note. The same layout suits mail, support tickets or files.',
      { file: 'MultiPane.css', css: styles, heading: 'Styles' },
    ),
  },
} satisfies Meta<typeof MultiPane>

export default meta
type Story = StoryObj<typeof meta>

/** Sizes to the preview. Pick a device with the viewport tool in the toolbar. */
export const Default: Story = {}

/** Locked to the 375px phone preset, which shows one pane at a time. Not shown on the docs page, which can't resize a story. */
export const Phone: Story = {
  tags: ['!autodocs'],
  globals: { viewport: { value: 'phone', isRotated: false } },
}
