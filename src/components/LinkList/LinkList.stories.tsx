import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { RudiLinkList } from './LinkList'
import { RudiLinkListItem } from './LinkListItem'
import { RudiAvatar } from '@/components/Avatar/Avatar'
import { RudiBadge } from '@/components/Badge/Badge'
import { RudiIcon } from '@/components/Icon/Icon'
import { RudiGrid } from '@/layouts/Grid/Grid'

const meta = {
  title: 'Components/Navigation/LinkList',
  component: RudiLinkList,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'A list of links with a divider between rows, for moving between records such as notes, threads or files. Each row is one link or button, with a title, optional supporting text, and slots before and after it.',
      },
    },
  },
  args: {
    label: 'Recent notes',
    children: (
      <>
        <RudiLinkListItem title="Meal prep ideas" description="29 Oct 2026" href="#meal-prep" isActive />
        <RudiLinkListItem title="Japan travel planning" description="28 Oct 2026" href="#japan" />
        <RudiLinkListItem title="Reading list" description="27 Oct 2026" href="#reading" />
      </>
    ),
  },
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    labelHidden: { control: 'boolean', table: { category: 'Appearance' } },
    density: {
      control: 'radio',
      options: ['default', 'compact'],
      table: { category: 'Appearance' },
    },
    children: { control: false, table: { category: 'Content' } },
    className: { control: 'text', table: { category: 'Appearance' } },
  },
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: '40rem' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof RudiLinkList>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Three notes with the open one marked by `isActive`, which also sets `aria-current`. Change the props in the API reference to try every option on this example.',
      },
    },
  },
}

export const StartAndEnd: Story = {
  name: 'With avatars, icons and badges',
  parameters: {
    docs: {
      description: {
        story:
          'Use `start` for an avatar or icon that helps people find a row, and `end` for a status or time. The whole row is one link, so neither slot can hold a button. Put row actions on the page the row opens, or use `RudiTable`.',
      },
    },
  },
  args: {
    label: 'Messages',
    children: (
      <>
        <RudiLinkListItem
          title="Ada Lovelace"
          description="Sent you the final draft of the report, with comments on the second section"
          start={<RudiAvatar name="Ada Lovelace" size="sm" />}
          end={<RudiBadge size="sm">2</RudiBadge>}
          href="#ada"
        />
        <RudiLinkListItem
          title="Grace Hopper"
          description="See you on Thursday"
          start={<RudiAvatar name="Grace Hopper" size="sm" />}
          end="Yesterday"
          href="#grace"
        />
        <RudiLinkListItem
          title="Archived messages"
          start={<RudiIcon icon="lucide:archive" />}
          end={<RudiIcon icon="lucide:chevron-right" />}
          href="#archived"
        />
      </>
    ),
  },
}

const CURRENCIES = [
  ['EUR', 'Euro', '1.0842'],
  ['GBP', 'British pound', '1.2705'],
  ['JPY', 'Japanese yen', '0.0067'],
]

export const Density: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Use `density="compact"` for a narrow pane or a long list that people scan, such as rates or files. Keep the default where people tap rows on a phone.',
      },
    },
  },
  render: () => (
    <RudiGrid minCellWidth="14rem" space="group">
      {(['default', 'compact'] as const).map((density) => (
        <RudiLinkList key={density} label={`Rates, ${density}`} density={density}>
          {CURRENCIES.map(([code, name, rate]) => (
            <RudiLinkListItem
              key={code}
              title={code}
              description={name}
              end={rate}
              href={`#${density}-${code}`}
              isActive={code === 'GBP'}
            />
          ))}
        </RudiLinkList>
      ))}
    </RudiGrid>
  ),
}

function NotePicker() {
  const [selected, setSelected] = useState('meal-prep')
  const notes = [
    { id: 'meal-prep', title: 'Meal prep ideas' },
    { id: 'japan', title: 'Japan travel planning' },
  ]
  return (
    <RudiLinkList label="Notes" labelHidden>
      {notes.map((note) => (
        <RudiLinkListItem
          key={note.id}
          title={note.title}
          isActive={note.id === selected}
          onPress={() => setSelected(note.id)}
        />
      ))}
      <RudiLinkListItem title="Shared notes" description="Ask an admin for access" isDisabled />
    </RudiLinkList>
  )
}

export const ButtonsInsteadOfLinks: Story = {
  name: 'Select without a URL',
  parameters: {
    docs: {
      description: {
        story:
          'Prefer `href`, so people can open a row in a new tab or share it. Use `onPress` alone when a row only changes a pane on the same page; it then renders a button. `labelHidden` suits a list that already has a heading beside it.',
      },
      source: {
        code: `const notes = [
  { id: 'meal-prep', title: 'Meal prep' },
  { id: 'reading-list', title: 'Reading list' },
]

function NotePicker() {
  const [selected, setSelected] = useState('meal-prep')

  return (
    <RudiLinkList label="Notes" labelHidden>
      {notes.map((note) => (
        <RudiLinkListItem
          key={note.id}
          title={note.title}
          isActive={note.id === selected}
          onPress={() => setSelected(note.id)}
        />
      ))}
      <RudiLinkListItem title="Shared notes" description="Ask an admin for access" isDisabled />
    </RudiLinkList>
  )
}`,
      },
    },
  },
  render: () => <NotePicker />,
}
