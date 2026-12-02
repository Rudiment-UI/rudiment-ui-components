import type { Meta, StoryObj } from '@storybook/react'
import { RudiSkipLink } from './SkipLink'

const meta = {
  title: 'Components/Navigation/SkipLink',
  component: RudiSkipLink,
  tags: ['autodocs', 'new'],
  parameters: {
    docs: {
      description: {
        component:
          'A link that lets keyboard and screen reader users skip repeated navigation and land on the main content. It is invisible until it takes focus.',
      },
    },
  },
  argTypes: {
    href: { control: 'text', table: { category: 'Content' } },
    children: { control: 'text', table: { category: 'Content' } },
  },
} satisfies Meta<typeof RudiSkipLink>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Click into the example, then press Tab: the link appears at the top left of the viewport. Press Enter to move focus to the main region. `RudiAppShell` renders one for you; use this component on pages without it.',
      },
    },
  },
  render: (args) => (
    <>
      <RudiSkipLink {...args} />
      <nav aria-label="Example">
        <a href="#top">Home</a> · <a href="#top">Reports</a>
      </nav>
      <main id="main" tabIndex={-1}>
        Main content
      </main>
    </>
  ),
}
