import { useState } from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { describe, it, expect } from 'vitest'
import { RudiSelect } from './Select'
import { RudiOption } from './Option'
import { RudiComboBox } from '../ComboBox/ComboBox'
import { RudiDialog } from '../Dialog/Dialog'
import { RudiDrawer } from '../Drawer/Drawer'

const items = [
  { id: 'a', name: 'Apple' },
  { id: 'b', name: 'Banana' },
]

const field = (props: Record<string, unknown> = {}) => (
  <RudiSelect label="Fruit" items={items} {...props}>
    {(i) => <RudiOption key={i.id}>{i.name}</RudiOption>}
  </RudiSelect>
)

describe('Select', () => {
  it('submits the selected key under name in a native form', () => {
    const { container } = render(<form>{field({ name: 'fruit', defaultSelectedKey: 'b' })}</form>)
    expect(new FormData(container.querySelector('form')!).get('fruit')).toBe('b')
  })

  it('shows a required indicator like RudiInput', () => {
    const { container } = render(field({ isRequired: true }))
    const star = container.querySelector('.rudi-select__required')
    expect(star).toBeInTheDocument()
    expect(star).toHaveAttribute('aria-hidden', 'true')
  })

  it('shows no indicator when not required', () => {
    const { container } = render(field())
    expect(container.querySelector('.rudi-select__required')).not.toBeInTheDocument()
  })

  it('has no axe violations when required', async () => {
    const { container } = render(field({ isRequired: true, name: 'fruit' }))
    expect(await axe(container)).toHaveNoViolations()
  })

  it('puts a custom id on the trigger button and keeps the label and error wired to it', () => {
    const { container } = render(field({ id: 'fruit', errorMessage: 'Choose a fruit.' }))
    const trigger = screen.getByRole('button', { name: /Fruit/ })
    expect(trigger).toHaveAttribute('id', 'fruit')
    expect(trigger).toHaveAccessibleDescription('Choose a fruit.')
    expect(container.querySelectorAll('#fruit')).toHaveLength(1)
  })

  it.each(['{Enter}', '{Escape}'])('returns focus to the trigger when %s closes the list', async (key) => {
    const user = userEvent.setup()
    render(field())
    await user.tab()
    const trigger = document.activeElement
    expect(trigger).toHaveClass('rudi-select__trigger')
    await user.keyboard('{Enter}')
    expect(screen.getByRole('listbox')).toBeInTheDocument()
    await user.keyboard(`{ArrowDown}${key}`)
    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument())
    await waitFor(() => expect(trigger).toHaveFocus())
  })
  it('keeps focus in the list on Tab while it is open', async () => {
    const user = userEvent.setup()
    render(field())
    await user.tab()
    await user.keyboard('{Enter}')
    await user.tab()
    expect(screen.getByRole('listbox')).toContainElement(document.activeElement as HTMLElement)
  })

  it.each([
    ['RudiDialog', RudiDialog],
    ['RudiDrawer', RudiDrawer],
  ])('returns focus to the trigger when a %s opened by onSelectionChange closes', async (_, Modal) => {
    function Example() {
      const [isOpen, setIsOpen] = useState(false)
      return (
        <>
          {field({ onSelectionChange: () => setIsOpen(true) })}
          <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Confirm">
            Sure?
          </Modal>
        </>
      )
    }
    const user = userEvent.setup()
    render(<Example />)
    const trigger = screen.getByRole('button', { name: /Fruit/ })
    await user.click(trigger)
    await user.click(screen.getByRole('option', { name: 'Banana' }))
    expect(screen.getByRole('dialog')).toContainElement(document.activeElement as HTMLElement)
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await waitFor(() => expect(trigger).toHaveFocus())
  })
})

// jsdom does no layout, so these check where the list renders, not that its options are reachable.
describe.each([
  ['RudiSelect', field()],
  [
    'RudiComboBox',
    <RudiComboBox label="Fruit" items={items}>
      {(i) => <RudiOption key={i.id}>{i.name}</RudiOption>}
    </RudiComboBox>,
  ],
])('%s list', (_, element) => {
  const open = async () => {
    await userEvent.click(screen.getByRole('button', { name: /Fruit/ }))
    return screen.getByRole('listbox')
  }

  it('renders outside an ancestor that clips its overflow', async () => {
    render(
      <div data-testid="clip" style={{ overflow: 'auto' }}>
        {element}
      </div>,
    )
    expect(screen.getByTestId('clip')).not.toContainElement(await open())
  })

  it('keeps the theme of the nearest data-theme ancestor', async () => {
    render(<div data-theme="dark">{element}</div>)
    expect((await open()).closest('[data-theme]')).toHaveAttribute('data-theme', 'dark')
  })

  it('leaves a theme set on the root element to cascade', async () => {
    document.documentElement.setAttribute('data-theme', 'dark')
    try {
      render(element)
      expect((await open()).closest('[data-theme]')).toBe(document.documentElement)
    } finally {
      document.documentElement.removeAttribute('data-theme')
    }
  })
})
