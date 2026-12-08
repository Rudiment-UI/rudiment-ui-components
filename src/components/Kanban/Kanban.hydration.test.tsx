import { act } from '@testing-library/react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { RudiKanbanBoard } from './KanbanBoard'
import { RudiKanbanCard } from './KanbanCard'

const board = (
  <RudiKanbanBoard
    columns={[{ id: 'todo', title: 'To do', items: [{ id: 'a' }, { id: 'b' }] }]}
    onCardMove={() => {}}
    renderCard={(item) => (
      <RudiKanbanCard key={item.id} id={item.id}>
        {item.id}
      </RudiKanbanCard>
    )}
  />
)

/** Renders as a server would, where there is no `document`. */
function renderOnServer() {
  vi.stubGlobal('document', undefined)
  try {
    return renderToString(board)
  } finally {
    vi.unstubAllGlobals()
  }
}

describe('RudiKanbanBoard server rendering', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    document.body.innerHTML = ''
  })

  it('renders the same HTML on every server render', () => {
    expect(renderOnServer()).toBe(renderOnServer())
  })

  it('hydrates without a mismatch', async () => {
    // Earlier renders advance dnd-kit's global id counter, as requests do on a real server.
    renderOnServer()
    const html = renderOnServer()
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const onRecoverableError = vi.fn()
    const container = document.body.appendChild(document.createElement('div'))
    container.innerHTML = html
    const root = await act(async () => hydrateRoot(container, board, { onRecoverableError }))
    expect(onRecoverableError).not.toHaveBeenCalled()
    expect(error).not.toHaveBeenCalled()
    act(() => root.unmount())
  })
})
