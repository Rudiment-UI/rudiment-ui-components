import type { Meta, StoryObj } from '@storybook/react'
import { RudiBottomNav } from './BottomNav'
import { RudiBadge } from '@/components/Badge/Badge'
import { RudiNavItem } from '@/components/NavItem/NavItem'
import { RudiBox } from '@/layouts/Box/Box'
import { RudiStack } from '@/layouts/Stack/Stack'
import { RudiText } from '@/typography/Text/Text'

const items = (
  <>
    <RudiNavItem label="Home" icon="lucide:home" href="#" isActive />
    <RudiNavItem label="Search" icon="lucide:search" href="#search" />
    <RudiNavItem label="Archive" icon="lucide:archive" href="#archive" />
    <RudiNavItem label="Settings" icon="lucide:settings" href="#settings" />
  </>
)

const meta = {
  title: 'Components/App Layout/BottomNav',
  component: RudiBottomNav,
  tags: ['autodocs', 'new'],
  parameters: {
    layout: 'fullscreen',
    devicePreview: { height: 320 },
    docs: {
      description: {
        component:
          'A navigation bar fixed to the bottom of the screen, for an app\'s main sections on phones and tablets. It holds `RudiNavItem` entries and shows each as an icon above a label. Inside `RudiAppShell` it shows only below the shell\'s breakpoint.',
      },
    },
  },
  args: { label: 'Main', children: items },
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    children: { control: false, table: { category: 'Content' } },
    className: { control: 'text', table: { category: 'Appearance' } },
  },
  decorators: [
    (Story) => (
      <>
        <RudiBox padding="content">
          <RudiStack space="content">
            {Array.from({ length: 10 }, (_, i) => (
              <RudiText key={i} noMargin>
                Note {i + 1}
              </RudiText>
            ))}
          </RudiStack>
        </RudiBox>
        <Story />
      </>
    ),
  ],
} satisfies Meta<typeof RudiBottomNav>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Four sections with the first one current. The bar stays at the bottom while the page scrolls, and the page ends above it. Render it last in the page.',
      },
      source: {
        code: `<RudiBottomNav label="Main">
  <RudiNavItem label="Home" icon="lucide:home" href="/" isActive />
  <RudiNavItem label="Search" icon="lucide:search" href="/search" />
  <RudiNavItem label="Archive" icon="lucide:archive" href="/archive" />
  <RudiNavItem label="Settings" icon="lucide:settings" href="/settings" />
</RudiBottomNav>`,
      },
    },
  },
}

export const WithBadge: Story = {
  name: 'With badge',
  parameters: {
    docs: {
      description: {
        story:
          'A nav item\'s `badge` sits on the corner of its icon. Keep it to a short count so it doesn\'t cover the icon.',
      },
      source: {
        code: `<RudiBottomNav label="Main">
  <RudiNavItem label="Home" icon="lucide:home" href="/" isActive />
  <RudiNavItem
    label="Messages"
    icon="lucide:mail"
    href="/messages"
    badge={<RudiBadge size="sm" variant="info">3</RudiBadge>}
  />
  <RudiNavItem label="Profile" icon="lucide:user" href="/profile" />
</RudiBottomNav>`,
      },
    },
  },
  args: {
    children: (
      <>
        <RudiNavItem label="Home" icon="lucide:home" href="#" isActive />
        <RudiNavItem
          label="Messages"
          icon="lucide:mail"
          href="#messages"
          badge={<RudiBadge size="sm" variant="info">3</RudiBadge>}
        />
        <RudiNavItem label="Profile" icon="lucide:user" href="#profile" />
      </>
    ),
  },
}
