import { useState } from 'react'
import {
  RudiAppShell,
  RudiBottomNav,
  RudiButton,
  RudiEmptyState,
  RudiFloatingActionButton,
  RudiHeading,
  RudiLinkList,
  RudiLinkListItem,
  RudiNavItem,
  RudiStack,
  RudiText,
} from '../../index'
import './MultiPane.css'

interface Note {
  id: number
  title: string
  date: string
  body: string
}

// Sample data. In an app this comes from your API.
const initialNotes: Note[] = [
  { id: 1, title: 'React performance', date: '29 Oct 2026', body: 'Measure first. Split code by route, then memoize what the profiler shows.' },
  { id: 2, title: 'Japan travel plan', date: '28 Oct 2026', body: 'Tokyo for four days, Kyoto for three, then a night in Hakone.' },
  { id: 3, title: 'Meal prep ideas', date: '12 Oct 2026', body: 'Roast vegetables on Sunday. Cook rice and beans in bulk.' },
]

function Nav() {
  return (
    <>
      <RudiNavItem label="All notes" icon="lucide:home" href="#notes" isActive />
      <RudiNavItem label="Archive" icon="lucide:archive" href="#archive" />
      <RudiNavItem label="Settings" icon="lucide:settings" href="#settings" />
    </>
  )
}

/**
 * Four panes (navigation, list, detail, actions) on a wide screen. Below the
 * shell's breakpoint it becomes one pane at a time: the list, or the note with
 * a back button. The stylesheet picks what shows from one `data-view`
 * attribute, so there is no JavaScript width check. Opening and closing a note
 * moves focus, because the control that was pressed may no longer be visible.
 */
export function MultiPane() {
  const [notes, setNotes] = useState(initialNotes)
  const [selectedId, setSelectedId] = useState<number | null>(null)
  // A wide screen always shows a note, so fall back to the first one.
  const note = notes.find((n) => n.id === selectedId) ?? notes[0]

  const open = (id: number) => {
    setSelectedId(id)
    requestAnimationFrame(() => document.getElementById('note-title')?.focus())
  }
  const backToList = () => {
    setSelectedId(null)
    requestAnimationFrame(() => document.getElementById('list-title')?.focus())
  }
  const create = () => {
    const id = Math.max(0, ...notes.map((n) => n.id)) + 1
    setNotes([{ id, title: 'Untitled note', date: 'Today', body: 'Start writing.' }, ...notes])
    open(id)
  }
  const remove = () => {
    setNotes(notes.filter((n) => n !== note))
    backToList()
  }

  return (
    <RudiAppShell compactNav="hidden">
      <RudiAppShell.Sidebar aria-label="Main">
        <RudiStack space={1}>
          <Nav />
        </RudiStack>
      </RudiAppShell.Sidebar>
      <RudiAppShell.Content>
        <RudiAppShell.Main padding="0" maxWidth="none">
          <div className="panes" data-view={selectedId === null ? 'list' : 'detail'}>
            <section className="panes__list" aria-labelledby="list-title">
              <RudiStack>
                <RudiHeading level={1} size={3} noMargin id="list-title" tabIndex={-1}>
                  All notes
                </RudiHeading>
                <div className="panes__wide-only">
                  <RudiButton iconBefore="lucide:plus" onPress={create}>
                    New note
                  </RudiButton>
                </div>
                {notes.length === 0 ? (
                  <RudiEmptyState variant="inline" title="No notes yet." />
                ) : (
                  <RudiLinkList label="All notes" labelHidden>
                    {notes.map((n) => (
                      <RudiLinkListItem
                        key={n.id}
                        title={n.title}
                        description={n.date}
                        isActive={n === note}
                        onPress={() => open(n.id)}
                      />
                    ))}
                  </RudiLinkList>
                )}
              </RudiStack>
            </section>
            {note && (
              <>
                <article className="panes__detail" aria-labelledby="note-title">
                  <RudiStack>
                    <div className="panes__compact-only">
                      <RudiButton variant="ghost" size="sm" iconBefore="lucide:chevron-left" onPress={backToList}>
                        All notes
                      </RudiButton>
                    </div>
                    <RudiHeading level={2} noMargin id="note-title" tabIndex={-1}>
                      {note.title}
                    </RudiHeading>
                    <RudiText variant="body-sm" tone="subtle" noMargin>
                      {note.date}
                    </RudiText>
                    <RudiText noMargin>{note.body}</RudiText>
                  </RudiStack>
                </article>
                <section className="panes__actions" aria-label="Note actions">
                  <RudiButton variant="secondary" iconBefore="lucide:trash-2" onPress={remove}>
                    Delete note
                  </RudiButton>
                </section>
              </>
            )}
          </div>
        </RudiAppShell.Main>
      </RudiAppShell.Content>
      {selectedId === null && (
        <div className="panes__compact-only">
          <RudiFloatingActionButton label="New note" icon="lucide:plus" onPress={create} />
        </div>
      )}
      <RudiBottomNav label="Main">
        <Nav />
      </RudiBottomNav>
    </RudiAppShell>
  )
}
