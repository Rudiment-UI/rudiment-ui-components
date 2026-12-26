import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { useState } from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { describe, it, expect, vi } from 'vitest'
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

describe('Select with static RudiOption children', () => {
  const staticField = (props: Record<string, unknown> = {}) => (
    <RudiSelect label="Size" {...props}>
      <RudiOption key="s">Small</RudiOption>
      <RudiOption key="m">Medium</RudiOption>
      <RudiOption key="l">Large</RudiOption>
    </RudiSelect>
  )

  it('renders the options and shows the default selection', async () => {
    const user = userEvent.setup()
    render(staticField({ defaultSelectedKey: 'm' }))
    const trigger = screen.getByRole('button', { name: /Size/ })
    expect(trigger).toHaveTextContent('Medium')
    await user.click(trigger)
    const options = screen.getAllByRole('option')
    expect(options.map((o) => o.textContent)).toEqual(['Small', 'Medium', 'Large'])
  })

  it('selects an option with the pointer', async () => {
    const user = userEvent.setup()
    const onSelectionChange = vi.fn()
    render(staticField({ onSelectionChange }))
    await user.click(screen.getByRole('button', { name: /Size/ }))
    await user.click(screen.getByRole('option', { name: 'Large' }))
    expect(onSelectionChange).toHaveBeenCalledWith('l')
    expect(screen.getByRole('button', { name: /Size/ })).toHaveTextContent('Large')
  })

  it('selects an option with the keyboard', async () => {
    const user = userEvent.setup()
    const onSelectionChange = vi.fn()
    render(staticField({ onSelectionChange }))
    await user.tab()
    await user.keyboard('{Enter}')
    await user.keyboard('{ArrowDown}{Enter}')
    expect(onSelectionChange).toHaveBeenCalledWith('m')
  })

  it('submits the selected key under name in a native form', () => {
    const { container } = render(<form>{staticField({ name: 'size', defaultSelectedKey: 'l' })}</form>)
    expect(new FormData(container.querySelector('form')!).get('size')).toBe('l')
  })

  it('has no axe violations, closed or open', async () => {
    const user = userEvent.setup()
    const { container } = render(staticField())
    expect(await axe(container)).toHaveNoViolations()
    await user.click(screen.getByRole('button', { name: /Size/ }))
    expect(await axe(screen.getByRole('listbox'))).toHaveNoViolations()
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

/**
 * Fakes a running exit animation on elements that match `isExiting`, so the popover stays mounted in its
 * exit state until `finish` runs. jsdom has no Web Animations API. Returns a cleanup function.
 */
function holdExitAnimation(isExiting: (el: HTMLElement) => boolean) {
  let finish!: () => void
  const finished = new Promise<void>((resolve) => (finish = resolve))
  const proto = HTMLElement.prototype as unknown as { getAnimations?: (this: HTMLElement) => unknown[] }
  const original = proto.getAnimations
  proto.getAnimations = function () {
    return isExiting(this) ? [{ finished, playState: 'running' }] : []
  }
  return {
    finish: async () => {
      finish()
      await finished
    },
    restore: () => {
      if (original) proto.getAnimations = original
      else delete proto.getAnimations
    },
  }
}

describe('Select popoverClassName', () => {
  const open = async () => {
    await userEvent.click(screen.getByRole('button', { name: /Fruit/ }))
    return document.querySelector<HTMLElement>('.rudi-select__popover')!
  }

  it('merges popoverClassName onto the popover with its BEM class', async () => {
    render(field({ popoverClassName: 'settings-list' }))
    expect((await open()).className).toBe('rudi-select__popover settings-list')
  })

  it('leaves the popover class list unchanged without popoverClassName', async () => {
    render(field())
    expect((await open()).className).toBe('rudi-select__popover')
  })

  it('keeps className on the field wrapper, not the popover', async () => {
    const { container } = render(field({ className: 'field-x', popoverClassName: 'settings-list' }))
    const popover = await open()
    expect(container.firstElementChild).toHaveClass('rudi-select', 'field-x')
    expect(container.firstElementChild).not.toHaveClass('settings-list')
    expect(popover).not.toHaveClass('field-x')
  })

  it('keeps the class on the popover while it exits after closing', async () => {
    const exit = holdExitAnimation((el) => el.classList.contains('rudi-select__popover'))
    try {
      render(field({ popoverClassName: 'settings-list' }))
      await open()
      await userEvent.keyboard('{Escape}')
      // Closed, but still mounted for its exit: the render where isExiting is true.
      expect(screen.getByRole('button', { name: /Fruit/ })).toHaveAttribute('aria-expanded', 'false')
      expect(document.querySelector('.rudi-select__popover')).toHaveClass('settings-list')
      await exit.finish()
      await vi.waitFor(() => expect(document.querySelector('.rudi-select__popover')).toBeNull())
    } finally {
      exit.restore()
    }
  })

  it('carries both the copied data-theme and the class', async () => {
    render(<div data-theme="dark">{field({ popoverClassName: 'settings-list' })}</div>)
    const popover = await open()
    expect(popover).toHaveAttribute('data-theme', 'dark')
    expect(popover).toHaveClass('settings-list')
  })

  it('has no axe violations with popoverClassName set', async () => {
    const { container } = render(field({ popoverClassName: 'settings-list' }))
    const popover = await open()
    expect(await axe(container)).toHaveNoViolations()
    expect(await axe(popover)).toHaveNoViolations()
  })
})

describe('Select option focus ring', () => {
  it('marks the focused option for its focus ring with the keyboard, not on hover', async () => {
    const user = userEvent.setup()
    render(field())
    await user.tab()
    await user.keyboard('{Enter}')
    await user.keyboard('{ArrowDown}')
    const active = document.activeElement as HTMLElement
    expect(active).toHaveClass('rudi-select__option')
    expect(active).toHaveAttribute('data-focus-visible')
    const other = screen.getAllByRole('option').find((option) => option !== active)!
    expect(other).not.toHaveAttribute('data-focus-visible')
  })

  it('sets no focus-visible mark when the pointer opens the list', async () => {
    const user = userEvent.setup()
    render(field())
    await user.click(screen.getByRole('button', { name: /Fruit/ }))
    for (const option of screen.getAllByRole('option')) expect(option).not.toHaveAttribute('data-focus-visible')
  })

  // The list scrolls and clips at its edges, so the ring is drawn inside the option, from a token.
  it('draws an inset ring from the focus token', () => {
    const css = readFileSync(resolve(__dirname, 'select.css'), 'utf8')
    const ring = css.match(/\.rudi-select__option\[data-focus-visible\]\s*\{([^}]*)\}/)?.[1]
    expect(ring).toMatch(/outline:\s*2px solid var\(--rudi-component-select-trigger-focus-outline-color\);/)
    expect(ring).toMatch(/outline-offset:\s*-2px;/)
  })
})

describe('required and invalid state for assistive tech', () => {
  const sizes = [
    { id: 's', name: 'Small' },
    { id: 'm', name: 'Medium' },
  ]
  const shirt = (p: Record<string, unknown> = {}) => (
    <RudiSelect label="Shirt size" items={sizes} {...p}>
      {(s) => <RudiOption key={s.id}>{s.name}</RudiOption>}
    </RudiSelect>
  )
  // The name matcher receives the computed accessible name, so it can be read back without
  // importing dom-accessibility-api directly.
  const triggerName = () => {
    let computed = ''
    screen.getByRole('button', {
      name: (name) => {
        computed = name
        return true
      },
    })
    return computed
  }

  it('puts "(required)" in the name of a select with a visible label', () => {
    render(shirt({ isRequired: true }))
    expect(
      screen.getByRole('button', { name: 'Select an option Shirt size (required)' }),
    ).toBeInTheDocument()
  })

  it('adds no aria-required and keeps the button role', () => {
    render(shirt({ isRequired: true }))
    expect(screen.getByRole('button')).not.toHaveAttribute('aria-required')
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
  })

  it('keeps the asterisk visual-only', () => {
    const { container } = render(shirt({ isRequired: true }))
    const star = container.querySelector('.rudi-select__required')
    expect(star).toHaveAttribute('aria-hidden', 'true')
    expect(star).toHaveTextContent('*')
  })

  it.each([false, true])('announces "required" once (labelHidden: %s)', (labelHidden) => {
    render(shirt({ isRequired: true, labelHidden }))
    expect(triggerName().match(/required/g)).toHaveLength(1)
  })

  it('keeps the labelHidden name and renders no asterisk', () => {
    const { container } = render(shirt({ isRequired: true, labelHidden: true }))
    expect(
      screen.getByRole('button', { name: 'Select an option Shirt size (required)' }),
    ).toBeInTheDocument()
    expect(container.querySelector('.rudi-select__required')).not.toBeInTheDocument()
  })

  it('uses requiredLabel with a visible label', () => {
    render(shirt({ isRequired: true, requiredLabel: 'obligatoire' }))
    expect(
      screen.getByRole('button', { name: 'Select an option Shirt size (obligatoire)' }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /required/ })).not.toBeInTheDocument()
  })

  it('adds no hidden text when not required', () => {
    render(shirt())
    expect(triggerName()).toBe('Select an option Shirt size')
  })

  it('keeps the suffix once an option is selected', () => {
    render(shirt({ isRequired: true, defaultSelectedKey: 'm' }))
    expect(triggerName()).toBe('Medium Shirt size (required)')
  })

  it('names the open list with the same suffix', async () => {
    const user = userEvent.setup()
    render(shirt({ isRequired: true }))
    await user.click(screen.getByRole('button'))
    expect(await screen.findByRole('listbox', { name: 'Shirt size (required)' })).toBeInTheDocument()
  })

  // Chromium names the list from an inert label by keeping the aria-hidden asterisk and dropping
  // the clipped "(required)". jsdom models neither, so these assert the wiring that avoids it.
  const openList = async (p: Record<string, unknown>) => {
    const user = userEvent.setup()
    const { container } = render(shirt(p))
    await user.click(screen.getByRole('button'))
    const listbox = await screen.findByRole('listbox')
    const ids = listbox.getAttribute('aria-labelledby')!.split(' ')
    const labelId = container.querySelector('label')?.id
    return { listbox, ids, labelId }
  }

  it('labels the open list from a hidden element inside the popover', async () => {
    const { listbox, ids, labelId } = await openList({ isRequired: true })
    expect(ids).toHaveLength(1)
    const target = document.getElementById(ids[0])!
    expect(target).toHaveAttribute('hidden')
    expect(target.closest('.rudi-select__popover')).not.toBeNull()
    expect(target.textContent).toBe('Shirt size (required)')
    expect(target.querySelector('[aria-hidden]')).toBeNull()
    expect(ids).not.toContain(labelId)
    expect(listbox).not.toHaveAttribute('aria-label')
  })

  it('labels the open list the same way with labelHidden', async () => {
    const { ids, labelId } = await openList({ isRequired: true, labelHidden: true })
    expect(ids).toHaveLength(1)
    const target = document.getElementById(ids[0])!
    expect(target).toHaveAttribute('hidden')
    expect(target.closest('.rudi-select__popover')).not.toBeNull()
    expect(target.textContent).toBe('Shirt size (required)')
    expect(target.querySelector('[aria-hidden]')).toBeNull()
    expect(ids).not.toContain(labelId)
  })

  it('labels the open list without a suffix when not required', async () => {
    const { ids } = await openList({})
    expect(document.getElementById(ids[0])!.textContent).toBe('Shirt size')
  })

  it('uses requiredLabel in the open list name', async () => {
    const { ids } = await openList({ isRequired: true, requiredLabel: 'obligatoire' })
    expect(document.getElementById(ids[0])!.textContent).toBe('Shirt size (obligatoire)')
    expect(screen.getByRole('listbox', { name: 'Shirt size (obligatoire)' })).toBeInTheDocument()
  })

  it('sets aria-invalid on the trigger when an error message is shown', () => {
    render(shirt({ isRequired: true, errorMessage: 'Pick a size' }))
    const trigger = screen.getByRole('button')
    expect(trigger).toHaveAttribute('aria-invalid', 'true')
    expect(trigger).toHaveAccessibleDescription('Pick a size')
  })

  it('leaves aria-invalid off without an error message', () => {
    const { rerender } = render(shirt({ isRequired: true, description: 'Check the size chart' }))
    const trigger = screen.getByRole('button')
    expect(trigger).not.toHaveAttribute('aria-invalid')
    expect(trigger).toHaveAccessibleDescription('Check the size chart')
    rerender(shirt({ isRequired: true, errorMessage: 'Pick a size' }))
    expect(trigger).toHaveAttribute('aria-invalid', 'true')
    rerender(shirt({ isRequired: true }))
    expect(trigger).not.toHaveAttribute('aria-invalid')
  })

  it.each([false, true])('has no axe violations when required and invalid (labelHidden: %s)', async (labelHidden) => {
    const { container } = render(shirt({ isRequired: true, errorMessage: 'Pick a size', labelHidden }))
    expect(await axe(container)).toHaveNoViolations()
  })

  it('keeps the visible label text as "Shirt size *"', () => {
    const { container } = render(shirt({ isRequired: true }))
    const label = container.querySelector('label.rudi-select__label')!
    const visible = [...label.childNodes]
      .filter((n) => !(n instanceof HTMLElement && n.style.clip))
      .map((n) => n.textContent)
      .join('')
    expect(visible.trim()).toBe('Shirt size *')
    expect(screen.getByText('(required)').style.clip).not.toBe('')
  })

  it('renders the hidden "(required)" as a span inside the label', () => {
    render(shirt({ isRequired: true }))
    const hidden = screen.getByText('(required)')
    expect(hidden.tagName).toBe('SPAN')
    expect(hidden.parentElement?.tagName).toBe('LABEL')
  })
})
