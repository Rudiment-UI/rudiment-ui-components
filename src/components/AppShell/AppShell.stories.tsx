import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { RudiAppShell, type RudiAppShellProps } from './AppShell'
import { RudiBadge } from '@/components/Badge/Badge'
import { RudiBottomNav } from '@/components/BottomNav/BottomNav'
import { RudiBrand } from '@/components/Brand/Brand'
import { RudiIcon } from '@/components/Icon/Icon'
import { RudiTopBar } from '@/components/TopBar/TopBar'
import { RudiPageHeader } from '@/components/PageHeader/PageHeader'
import { RudiNavItem } from '@/components/NavItem/NavItem'
import { RudiText } from '@/typography/Text/Text'
import { RudiButton } from '@/components/Button/Button'
import { RudiStack } from '@/layouts/Stack/Stack'

const meta = {
  title: 'Components/App Layout/AppShell',
  component: RudiAppShell,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'A responsive application frame: a sticky sidebar, a content column, and a centered main region. On wide screens the sidebar can collapse to an icon rail or hide. Below the `lg` breakpoint (64rem, 1024px), or another one you choose, it becomes a drawer opened by `RudiAppShell.MenuButton`.',
      },
      // An iframe keeps the `lg` breakpoint and sticky parts tied to the
      // preview's own width instead of the docs page.
      story: { inline: false, height: '520px' },
    },
  },
  argTypes: {
    breakpoint: {
      control: 'select',
      options: ['sm', 'md', 'lg', 'xl'],
      table: { category: 'Layout' },
    },
    compactNav: {
      control: 'radio',
      options: ['drawer', 'hidden'],
      table: { category: 'Layout' },
    },
    sidebarMode: {
      control: 'radio',
      options: ['full', 'rail', 'hidden'],
      table: { category: 'State' },
    },
    defaultSidebarMode: { control: false, table: { category: 'State' } },
    onSidebarModeChange: { table: { category: 'Events' } },
    isSidebarOpen: { control: false, table: { category: 'State' } },
    defaultSidebarOpen: { control: false, table: { category: 'State' } },
    skipLinkLabel: { control: 'text', table: { category: 'Content' } },
    onSidebarOpenChange: { table: { category: 'Events' } },
    children: { control: false, table: { category: 'Content' } },
    className: { control: 'text', table: { category: 'Appearance' } },
  },
} satisfies Meta<typeof RudiAppShell>

export default meta
type Story = StoryObj<typeof RudiAppShell>

const NAV = [
  { key: 'home', label: 'Dashboard', icon: 'lucide:layout-dashboard' },
  { key: 'customers', label: 'Customers', icon: 'lucide:users' },
  { key: 'sales', label: 'Sales', icon: 'lucide:trending-up' },
  { key: 'settings', label: 'Settings', icon: 'lucide:settings' },
]

function DemoShell(props: Omit<RudiAppShellProps, 'children'>) {
  return (
    <RudiAppShell {...props}>
      <RudiAppShell.Sidebar aria-label="Primary navigation">
        <RudiText variant="overline" noMargin>
          Acme Inc
        </RudiText>
        <RudiStack space={1} as="nav" aria-label="Sections">
          {NAV.map((item, i) => (
            <RudiNavItem
              key={item.key}
              label={item.label}
              icon={item.icon}
              isActive={i === 0}
            />
          ))}
        </RudiStack>
      </RudiAppShell.Sidebar>
      <RudiAppShell.Content>
        <RudiTopBar
          start={<RudiAppShell.MenuButton />}
          end={<RudiButton size="sm">New</RudiButton>}
        >
          <RudiText noMargin weight="semibold">
            Dashboard
          </RudiText>
        </RudiTopBar>
        <RudiAppShell.Main>
          <RudiPageHeader
            title="Dashboard"
            subtitle="An overview of your account activity."
            actions={<RudiButton variant="secondary">Export</RudiButton>}
          />
          <RudiText>
            Resize the preview below 1024px to see the sidebar collapse into a
            drawer.
          </RudiText>
        </RudiAppShell.Main>
      </RudiAppShell.Content>
    </RudiAppShell>
  )
}

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A sidebar, a top bar and a main region. Resize the preview below 1024px to see the sidebar collapse into a drawer. The controls in the API reference change the shell itself.',
      },
    },
  },
  render: ({ children: _children, ...args }) => <DemoShell {...args} />,
}

function RailShell(props: Pick<RudiAppShellProps, 'defaultSidebarMode'>) {
  return (
    <RudiAppShell {...props}>
      <RudiAppShell.Sidebar aria-label="Primary navigation">
        <RudiBrand name="Acme" mark={<RudiIcon icon="lucide:hexagon" size={28} />} href="#" />
        <RudiStack space={1} as="nav" aria-label="Sections">
          <RudiNavItem label="Dashboard" icon="lucide:layout-dashboard" href="#" isActive />
          <RudiNavItem
            label="Messages"
            icon="lucide:mail"
            href="#messages"
            badge={<RudiBadge size="sm">3</RudiBadge>}
          />
          <RudiNavItem label="Customers" icon="lucide:users" href="#customers" />
        </RudiStack>
        <RudiStack space={1} as="nav" aria-label="Projects">
          <RudiAppShell.SidebarSlot showIn="full">
            <RudiText variant="overline" noMargin>
              Projects
            </RudiText>
          </RudiAppShell.SidebarSlot>
          <RudiNavItem label="Website" href="#website" />
          <RudiNavItem label="Mobile app" href="#mobile" />
        </RudiStack>
        <RudiAppShell.CollapseButton />
      </RudiAppShell.Sidebar>
      <RudiAppShell.Content>
        <RudiTopBar start={<RudiAppShell.MenuButton />}>
          <RudiText noMargin weight="semibold">
            Dashboard
          </RudiText>
        </RudiTopBar>
        <RudiAppShell.Main>
          <RudiPageHeader
            title="Dashboard"
            subtitle="Hover or focus an icon in the rail to see its label."
          />
        </RudiAppShell.Main>
      </RudiAppShell.Content>
    </RudiAppShell>
  )
}

export const CollapseToRail: Story = {
  name: 'Collapse to an icon rail',
  parameters: {
    devicePreview: { height: 520, initialDevice: 'laptop' },
    docs: {
      story: { inline: true },
      description: {
        story:
          'Put `RudiAppShell.CollapseButton` in the sidebar when people need more room for the page but still switch sections often. In the rail, each nav item keeps its label as a tooltip and accessible name, a badge becomes a dot, an item without an icon shows its first letter, and a `RudiBrand` shows its `mark`. Wrap other content in `RudiAppShell.SidebarSlot` to show it at one width only, like the Projects heading here.',
      },
      source: {
        code: `<RudiAppShell defaultSidebarMode="rail">
  <RudiAppShell.Sidebar aria-label="Primary navigation">
    <RudiBrand name="Acme" mark={<RudiIcon icon="lucide:hexagon" size={28} />} href="/" />
    <RudiStack space={1} as="nav" aria-label="Sections">
      <RudiNavItem label="Dashboard" icon="lucide:layout-dashboard" href="/" isActive />
      <RudiNavItem
        label="Messages"
        icon="lucide:mail"
        href="/messages"
        badge={<RudiBadge size="sm">3</RudiBadge>}
      />
      <RudiNavItem label="Customers" icon="lucide:users" href="/customers" />
    </RudiStack>
    <RudiStack space={1} as="nav" aria-label="Projects">
      <RudiAppShell.SidebarSlot showIn="full">
        <RudiText variant="overline" noMargin>Projects</RudiText>
      </RudiAppShell.SidebarSlot>
      <RudiNavItem label="Website" href="/projects/website" />
      <RudiNavItem label="Mobile app" href="/projects/mobile" />
    </RudiStack>
    <RudiAppShell.CollapseButton />
  </RudiAppShell.Sidebar>
  <RudiAppShell.Content>
    <RudiTopBar start={<RudiAppShell.MenuButton />} />
    <RudiAppShell.Main>…</RudiAppShell.Main>
  </RudiAppShell.Content>
</RudiAppShell>`,
      },
    },
  },
  render: () => <RailShell defaultSidebarMode="rail" />,
}

function HiddenShell() {
  const [mode, setMode] = useState<RudiAppShellProps['sidebarMode']>('hidden')
  return (
    <RudiAppShell sidebarMode={mode} onSidebarModeChange={setMode}>
      <RudiAppShell.Sidebar aria-label="Primary navigation">
        <RudiStack space={1} as="nav" aria-label="Boards">
          <RudiNavItem label="Platform launch" icon="lucide:kanban" isActive />
          <RudiNavItem label="Marketing plan" icon="lucide:kanban" />
          <RudiNavItem label="Roadmap" icon="lucide:kanban" />
        </RudiStack>
      </RudiAppShell.Sidebar>
      <RudiAppShell.Content>
        <RudiTopBar
          start={
            <>
              <RudiAppShell.MenuButton />
              <RudiAppShell.CollapseButton
                collapseTo="hidden"
                collapseLabel="Hide sidebar"
                expandLabel="Show sidebar"
              />
            </>
          }
        >
          <RudiText noMargin weight="semibold">
            Platform launch
          </RudiText>
        </RudiTopBar>
        <RudiAppShell.Main>
          <RudiText>The sidebar is {mode === 'hidden' ? 'hidden' : 'showing'}.</RudiText>
        </RudiAppShell.Main>
      </RudiAppShell.Content>
    </RudiAppShell>
  )
}

export const HideTheSidebar: Story = {
  name: 'Hide the sidebar',
  parameters: {
    devicePreview: { height: 360, initialDevice: 'laptop' },
    docs: {
      story: { inline: true },
      description: {
        story:
          'Use `collapseTo="hidden"` when the page needs the full width, such as a board or an editor. Put the button in the top bar so it is still there to bring the sidebar back. If a button inside the sidebar hides it, focus moves to the one outside, or to the page when there is none. Control the mode with `sidebarMode` and `onSidebarModeChange` to save the choice; a server-rendered app can read it from a cookie so the first paint is right.',
      },
      source: {
        code: `function BoardShell() {
  const [mode, setMode] = useState<RudiAppShellProps['sidebarMode']>('hidden')

  return (
    <RudiAppShell sidebarMode={mode} onSidebarModeChange={setMode}>
      <RudiAppShell.Sidebar aria-label="Primary navigation">…</RudiAppShell.Sidebar>
      <RudiAppShell.Content>
        <RudiTopBar
          start={
            <>
              <RudiAppShell.MenuButton />
              <RudiAppShell.CollapseButton
                collapseTo="hidden"
                collapseLabel="Hide sidebar"
                expandLabel="Show sidebar"
              />
            </>
          }
        />
        <RudiAppShell.Main>…</RudiAppShell.Main>
      </RudiAppShell.Content>
    </RudiAppShell>
  )
}`,
      },
    },
  },
  render: () => <HiddenShell />,
}

export const MobileDrawer: Story = {
  name: 'Mobile drawer',
  parameters: {
    docs: {
      description: {
        story:
          'Below the `lg` breakpoint (64rem, 1024px) the sidebar becomes a drawer. Put `RudiAppShell.MenuButton` in the top bar: it only shows at this width, opens the drawer and reports `aria-expanded`. Control the drawer with `isSidebarOpen` and `onSidebarOpenChange` when you need to close it after navigation; this example opens it on a phone-sized viewport with `defaultSidebarOpen`.',
      },
    },
  },
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  render: () => <DemoShell defaultSidebarOpen />,
}

export const ChooseTheBreakpoint: Story = {
  name: 'Choose the breakpoint',
  parameters: {
    devicePreview: { height: 360, initialDevice: 'tablet' },
    docs: {
      story: { inline: true },
      description: {
        story:
          'Set `breakpoint` to the width your content needs beside the sidebar. With `md` the sidebar stays docked on a tablet (768px), where the default `lg` would show the drawer. Pick a device above the example to compare.',
      },
      source: {
        code: `<RudiAppShell breakpoint="md">
  <RudiAppShell.Sidebar aria-label="Primary navigation">…</RudiAppShell.Sidebar>
  <RudiAppShell.Content>
    <RudiTopBar start={<RudiAppShell.MenuButton />} />
    <RudiAppShell.Main>…</RudiAppShell.Main>
  </RudiAppShell.Content>
</RudiAppShell>`,
      },
    },
  },
  render: () => <DemoShell breakpoint="md" />,
}

export const BottomNavigation: Story = {
  name: 'Bottom navigation on small screens',
  parameters: {
    devicePreview: { height: 520 },
    docs: {
      story: { inline: true },
      description: {
        story:
          'Set `compactNav="hidden"` and add a `RudiBottomNav` when an app has three to five main sections that people switch between with a thumb. Below the breakpoint the bar replaces the sidebar; above it the bar is gone and the sidebar is back. Leave out `RudiAppShell.MenuButton`, which shows nothing in this setup.',
      },
      source: {
        code: `<RudiAppShell compactNav="hidden">
  <RudiAppShell.Sidebar aria-label="Primary navigation">
    <RudiStack space={1} as="nav" aria-label="Sections">
      <RudiNavItem label="Dashboard" icon="lucide:layout-dashboard" href="/" isActive />
      <RudiNavItem label="Customers" icon="lucide:users" href="/customers" />
      <RudiNavItem label="Sales" icon="lucide:trending-up" href="/sales" />
    </RudiStack>
  </RudiAppShell.Sidebar>
  <RudiAppShell.Content>
    <RudiTopBar />
    <RudiAppShell.Main>…</RudiAppShell.Main>
  </RudiAppShell.Content>
  <RudiBottomNav label="Sections">
    <RudiNavItem label="Dashboard" icon="lucide:layout-dashboard" href="/" isActive />
    <RudiNavItem label="Customers" icon="lucide:users" href="/customers" />
    <RudiNavItem label="Sales" icon="lucide:trending-up" href="/sales" />
  </RudiBottomNav>
</RudiAppShell>`,
      },
    },
  },
  render: () => (
    <RudiAppShell compactNav="hidden">
      <RudiAppShell.Sidebar aria-label="Primary navigation">
        <RudiStack space={1} as="nav" aria-label="Sections">
          {NAV.map((item, i) => (
            <RudiNavItem key={item.key} label={item.label} icon={item.icon} isActive={i === 0} />
          ))}
        </RudiStack>
      </RudiAppShell.Sidebar>
      <RudiAppShell.Content>
        <RudiTopBar>
          <RudiText noMargin weight="semibold">
            Dashboard
          </RudiText>
        </RudiTopBar>
        <RudiAppShell.Main>
          <RudiStack space="content">
            <RudiPageHeader title="Dashboard" subtitle="Scroll to the end of the page." />
            {Array.from({ length: 12 }, (_, i) => (
              <RudiText key={i} noMargin>
                Order {1012 - i} shipped to a customer.
              </RudiText>
            ))}
            <RudiButton variant="secondary">Load more</RudiButton>
          </RudiStack>
        </RudiAppShell.Main>
      </RudiAppShell.Content>
      <RudiBottomNav label="Sections">
        {NAV.map((item, i) => (
          <RudiNavItem key={item.key} label={item.label} icon={item.icon} isActive={i === 0} />
        ))}
      </RudiBottomNav>
    </RudiAppShell>
  ),
}
