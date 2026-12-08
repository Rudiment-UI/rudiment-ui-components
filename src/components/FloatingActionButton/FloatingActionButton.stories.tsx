import type { Meta, StoryObj } from '@storybook/react'
import { RudiFloatingActionButton } from './FloatingActionButton'
import { RudiBottomNav } from '../BottomNav/BottomNav'
import { RudiNavItem } from '../NavItem/NavItem'
import { RudiBox } from '../../layouts/Box/Box'
import { RudiText } from '../../typography/Text/Text'

const meta = {
  title: 'Components/Elements/FloatingActionButton',
  component: RudiFloatingActionButton,
  tags: ['autodocs', 'new'],
  parameters: {
    layout: 'fullscreen',
    devicePreview: { height: 320 },
    docs: {
      description: {
        component:
          'A round button fixed to the bottom corner of the screen, for the one main action of a view on phones and tablets.',
      },
    },
  },
  args: { label: 'New note', icon: 'lucide:plus' },
  argTypes: {
    showLabel: { control: 'boolean', table: { category: 'Appearance' } },
    className: { control: 'text', table: { category: 'Appearance' } },
    label: { control: 'text', table: { category: 'Content' } },
    icon: { control: 'text', table: { category: 'Content' } },
    isDisabled: { control: 'boolean', table: { category: 'State' } },
    onPress: { action: 'pressed', table: { category: 'Events' } },
  },
  decorators: [
    (Story) => (
      <>
        <RudiBox padding="content">
          <RudiText noMargin>Your notes appear here.</RudiText>
        </RudiBox>
        <Story />
      </>
    ),
  ],
} satisfies Meta<typeof RudiFloatingActionButton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Use it for the action people take most on the view, such as creating a note. `label` is the accessible name, so describe the action rather than the icon.',
      },
    },
  },
}

export const WithVisibleLabel: Story = {
  name: 'With a visible label',
  parameters: {
    docs: {
      description: {
        story: 'Set `showLabel` when the icon alone could mean more than one thing.',
      },
    },
  },
  args: { showLabel: true, icon: 'lucide:pencil', label: 'Write a review' },
}

export const AboveABottomNav: Story = {
  name: 'Above a bottom navigation bar',
  parameters: {
    docs: {
      description: {
        story:
          'While a `RudiBottomNav` shows, the button moves up to clear it. No props are needed, inside or outside `RudiAppShell`.',
      },
    },
  },
  render: (args) => (
    <>
      <RudiFloatingActionButton {...args} />
      <RudiBottomNav label="Main">
        <RudiNavItem label="Home" icon="lucide:home" href="#" isActive />
        <RudiNavItem label="Search" icon="lucide:search" href="#search" />
        <RudiNavItem label="Settings" icon="lucide:settings" href="#settings" />
      </RudiBottomNav>
    </>
  ),
}
