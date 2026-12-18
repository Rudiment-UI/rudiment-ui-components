import { useState, type ReactNode } from 'react'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { describe, it, expect, vi } from 'vitest'
import type { Key } from 'react-aria'
import { RudiComboBox, type RudiComboBoxProps } from './ComboBox'
import { RudiOption } from '../Select/Option'
import { RudiDialog } from '../Dialog/Dialog'
import { RudiDrawer } from '../Drawer/Drawer'

interface Clinic {
  id: string
  name: string
}

const clinics: Clinic[] = [
  { id: 'bos', name: 'Boston IVF' },
  { id: 'chi', name: 'Chicago Fertility' },
  { id: 'sea', name: 'Seattle Fertility' },
]

function renderComboBox(
  props: Partial<Omit<RudiComboBoxProps<Clinic>, 'children'>> = {},
) {
  return render(
    <RudiComboBox label="Pickup clinic" items={clinics} {...props}>
      {(c) => <RudiOption key={c.id}>{c.name}</RudiOption>}
    </RudiComboBox>,
  )
}

describe('RudiComboBox', () => {
  it('renders a labelled combobox input', () => {
    renderComboBox()
    const input = screen.getByRole('combobox', { name: 'Pickup clinic' })
    expect(input).toBeInTheDocument()
    expect(input).toHaveClass('rudi-combo-box__input')
  })

  it('merges className onto the wrapper', () => {
    const { container } = renderComboBox({ className: 'custom' })
    expect(container.firstChild).toHaveClass('rudi-combo-box', 'custom')
  })

  it('has no accessibility violations', async () => {
    const { container } = renderComboBox({ description: 'Where to collect' })
    expect(await axe(container)).toHaveNoViolations()
  })

  it('has no accessibility violations while open', async () => {
    const user = userEvent.setup()
    const { container } = renderComboBox()
    await user.type(screen.getByRole('combobox'), 'f')
    expect(screen.getByRole('listbox')).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('filters options with a case-insensitive contains match', async () => {
    const user = userEvent.setup()
    renderComboBox()
    await user.type(screen.getByRole('combobox'), 'FERT')
    const options = within(screen.getByRole('listbox')).getAllByRole('option')
    expect(options.map((o) => o.textContent)).toEqual([
      'Chicago Fertility',
      'Seattle Fertility',
    ])
  })

  it('filters rich options by textValue', async () => {
    const user = userEvent.setup()
    render(
      <RudiComboBox label="Pickup clinic" items={clinics}>
        {(c) => (
          <RudiOption key={c.id} textValue={c.name}>
            <strong>{c.name}</strong>
          </RudiOption>
        )}
      </RudiComboBox>,
    )
    await user.type(screen.getByRole('combobox'), 'boston')
    expect(screen.getAllByRole('option')).toHaveLength(1)
    expect(screen.getByRole('option')).toHaveTextContent('Boston IVF')
  })

  it('marks the active option for its focus ring with the keyboard, not on hover', async () => {
    const user = userEvent.setup()
    renderComboBox()
    await user.tab()
    await user.keyboard('{ArrowDown}{ArrowDown}')
    const active = document.getElementById(screen.getByRole('combobox').getAttribute('aria-activedescendant')!)
    expect(active).toHaveAttribute('data-focus-visible')
    const other = screen.getAllByRole('option').find((option) => option !== active)!
    await user.hover(other)
    expect(other).not.toHaveAttribute('data-focus-visible')
  })

  it('selects with arrow keys and Enter and calls onSelectionChange', async () => {
    const user = userEvent.setup()
    const onSelectionChange = vi.fn()
    renderComboBox({ onSelectionChange })
    const input = screen.getByRole('combobox')
    await user.type(input, 'fert')
    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}')
    expect(onSelectionChange).toHaveBeenCalledWith('sea')
    expect(input).toHaveValue('Seattle Fertility')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('selects an option on click', async () => {
    const user = userEvent.setup()
    const onSelectionChange = vi.fn()
    renderComboBox({ onSelectionChange })
    await user.type(screen.getByRole('combobox'), 'chi')
    await user.click(screen.getByRole('option', { name: 'Chicago Fertility' }))
    expect(onSelectionChange).toHaveBeenCalledWith('chi')
  })

  it('opens the full list from the chevron button', async () => {
    const user = userEvent.setup()
    renderComboBox()
    await user.click(screen.getByRole('button'))
    expect(screen.getAllByRole('option')).toHaveLength(3)
  })

  it('shows the empty message when nothing matches', async () => {
    const user = userEvent.setup()
    renderComboBox({ emptyMessage: 'No clinics found' })
    await user.type(screen.getByRole('combobox'), 'zzz')
    expect(screen.getByText('No clinics found')).toBeInTheDocument()
    expect(screen.queryAllByRole('option')).toHaveLength(0)
  })

  it('defaults the empty message to "No matches"', async () => {
    const user = userEvent.setup()
    renderComboBox()
    await user.type(screen.getByRole('combobox'), 'zzz')
    expect(screen.getByText('No matches')).toBeInTheDocument()
  })

  it('reports typed text through onInputChange', async () => {
    const user = userEvent.setup()
    const onInputChange = vi.fn()
    renderComboBox({ onInputChange })
    await user.type(screen.getByRole('combobox'), 'se')
    expect(onInputChange).toHaveBeenLastCalledWith('se')
  })

  it('shows the text of a controlled selectedKey', () => {
    renderComboBox({ selectedKey: 'chi' })
    expect(screen.getByRole('combobox')).toHaveValue('Chicago Fertility')
  })

  it('updates when the controlled selectedKey changes', async () => {
    const user = userEvent.setup()
    function Controlled() {
      const [key, setKey] = useState<Key | null>('bos')
      return (
        <>
          <RudiComboBox
            label="Pickup clinic"
            items={clinics}
            selectedKey={key}
            onSelectionChange={setKey}
          >
            {(c) => <RudiOption key={c.id}>{c.name}</RudiOption>}
          </RudiComboBox>
          <button type="button" onClick={() => setKey('sea')}>
            Pick Seattle
          </button>
        </>
      )
    }
    render(<Controlled />)
    expect(screen.getByRole('combobox')).toHaveValue('Boston IVF')
    await user.click(screen.getByRole('button', { name: 'Pick Seattle' }))
    expect(screen.getByRole('combobox')).toHaveValue('Seattle Fertility')
  })

  it('keeps custom text when allowsCustomValue is set', async () => {
    const user = userEvent.setup()
    renderComboBox({ allowsCustomValue: true })
    const input = screen.getByRole('combobox')
    await user.type(input, 'New Clinic')
    await user.tab()
    expect(input).toHaveValue('New Clinic')
  })

  it('opens on focus when menuTrigger is "focus"', async () => {
    const user = userEvent.setup()
    renderComboBox({ menuTrigger: 'focus' })
    await user.click(screen.getByRole('combobox'))
    expect(screen.getByRole('listbox')).toBeInTheDocument()
  })

  it('renders description text linked to the input', () => {
    renderComboBox({ description: 'Where to collect' })
    expect(screen.getByRole('combobox')).toHaveAccessibleDescription(
      'Where to collect',
    )
  })

  it('is disabled and cannot be typed into', async () => {
    const user = userEvent.setup()
    renderComboBox({ isDisabled: true, defaultSelectedKey: 'bos' })
    const input = screen.getByRole('combobox')
    expect(input).toBeDisabled()
    await user.type(input, 'x')
    expect(input).toHaveValue('Boston IVF')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('shows an error message and marks the input invalid', async () => {
    const { container } = renderComboBox({
      errorMessage: 'Choose a clinic',
      isRequired: true,
    })
    const input = screen.getByRole('combobox')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('Choose a clinic')
    expect(container.querySelector('.rudi-combo-box__field')).toHaveClass(
      'rudi-combo-box__field--error',
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  it('passes name to the input for form submission', () => {
    renderComboBox({ name: 'clinic' })
    expect(screen.getByRole('combobox')).toHaveAttribute('name', 'clinic')
  })

  it('puts a custom id on the input and keeps the label and description wired to it', () => {
    render(
      <RudiComboBox id="city" label="City" description="Where it ships from." items={[{ id: 'a', name: 'Austin' }]}>
        {(c) => <RudiOption key={c.id}>{c.name}</RudiOption>}
      </RudiComboBox>,
    )
    const input = screen.getByRole('combobox', { name: 'City' })
    expect(input).toHaveAttribute('id', 'city')
    expect(input).toHaveAccessibleDescription('Where it ships from.')
  })

  describe('when onSelectionChange opens an overlay', () => {
    function Example({
      Modal,
      isControlled,
      menuTrigger,
    }: {
      Modal: typeof RudiDialog | typeof RudiDrawer
      isControlled?: boolean
      menuTrigger?: 'focus' | 'input' | 'manual'
    }) {
      const [key, setKey] = useState<Key | null>(null)
      const [isOpen, setIsOpen] = useState(false)
      return (
        <>
          <RudiComboBox
            label="Pickup clinic"
            items={clinics}
            menuTrigger={menuTrigger}
            {...(isControlled && { selectedKey: key })}
            onSelectionChange={(next) => {
              setKey(next)
              setIsOpen(true)
            }}
          >
            {(c) => <RudiOption key={c.id}>{c.name}</RudiOption>}
          </RudiComboBox>
          <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Confirm">
            Sure?
          </Modal>
        </>
      )
    }

    it.each([
      ['RudiDialog', 'mouse', 'uncontrolled', RudiDialog],
      ['RudiDialog', 'keyboard', 'controlled', RudiDialog],
      ['RudiDrawer', 'mouse', 'controlled', RudiDrawer],
      ['RudiDrawer', 'keyboard', 'uncontrolled', RudiDrawer],
    ])('returns focus to the input when the %s closes (%s, %s)', async (_, pick, mode, Modal) => {
      const user = userEvent.setup()
      render(<Example Modal={Modal} isControlled={mode === 'controlled'} />)
      const input = screen.getByRole('combobox')
      await user.type(input, 'chi')
      if (pick === 'mouse') await user.click(screen.getByRole('option'))
      else await user.keyboard('{ArrowDown}{Enter}')
      expect(screen.getByRole('dialog')).toContainElement(document.activeElement as HTMLElement)
      await user.keyboard('{Escape}')
      await waitFor(() => expect(input).toHaveFocus())
      expect(input).toHaveValue('Chicago Fertility')
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    })

    it('keeps the list closed when focus returns with menuTrigger "focus"', async () => {
      const user = userEvent.setup()
      render(<Example Modal={RudiDialog} menuTrigger="focus" />)
      const input = screen.getByRole('combobox')
      await user.click(input)
      await user.click(screen.getByRole('option', { name: 'Boston IVF' }))
      await user.keyboard('{Escape}')
      await waitFor(() => expect(input).toHaveFocus())
      expect(input).toHaveAttribute('aria-expanded', 'false')
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
      // Focusing the field again still opens the list.
      await user.tab()
      await user.click(input)
      expect(screen.getByRole('listbox')).toBeInTheDocument()
    })
  })
})

describe('RudiComboBox with static RudiOption children', () => {
  const renderStatic = (props: Record<string, unknown> = {}) =>
    render(
      <RudiComboBox label="Time zone" {...props}>
        <RudiOption key="utc">Coordinated Universal Time</RudiOption>
        <RudiOption key="est">Eastern Time</RudiOption>
        <RudiOption key="pst">Pacific Time</RudiOption>
      </RudiComboBox>,
    )

  it('lists every option from the chevron button', async () => {
    const user = userEvent.setup()
    renderStatic()
    await user.click(screen.getByRole('button'))
    const options = within(screen.getByRole('listbox')).getAllByRole('option')
    expect(options.map((o) => o.textContent)).toEqual([
      'Coordinated Universal Time',
      'Eastern Time',
      'Pacific Time',
    ])
  })

  it('filters the options as you type', async () => {
    const user = userEvent.setup()
    renderStatic()
    await user.type(screen.getByRole('combobox'), 'TIME')
    let options = within(screen.getByRole('listbox')).getAllByRole('option')
    expect(options).toHaveLength(3)
    await user.type(screen.getByRole('combobox'), '{Backspace>4}pac')
    options = within(screen.getByRole('listbox')).getAllByRole('option')
    expect(options.map((o) => o.textContent)).toEqual(['Pacific Time'])
  })

  it('shows the empty message when nothing matches', async () => {
    const user = userEvent.setup()
    renderStatic()
    await user.type(screen.getByRole('combobox'), 'zzz')
    expect(screen.getByText('No matches')).toBeInTheDocument()
  })

  it('selects with arrow keys and Enter', async () => {
    const user = userEvent.setup()
    const onSelectionChange = vi.fn()
    renderStatic({ onSelectionChange })
    const input = screen.getByRole('combobox')
    await user.type(input, 'time')
    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}')
    expect(onSelectionChange).toHaveBeenCalledWith('est')
    expect(input).toHaveValue('Eastern Time')
  })

  it('selects an option on click', async () => {
    const user = userEvent.setup()
    const onSelectionChange = vi.fn()
    renderStatic({ onSelectionChange })
    await user.type(screen.getByRole('combobox'), 'pac')
    await user.click(screen.getByRole('option', { name: 'Pacific Time' }))
    expect(onSelectionChange).toHaveBeenCalledWith('pst')
    expect(screen.getByRole('combobox')).toHaveValue('Pacific Time')
  })

  it('shows the text of a default selected key', () => {
    renderStatic({ defaultSelectedKey: 'utc' })
    expect(screen.getByRole('combobox')).toHaveValue('Coordinated Universal Time')
  })

  it('has no accessibility violations, closed or open', async () => {
    const user = userEvent.setup()
    const { container } = renderStatic()
    expect(await axe(container)).toHaveNoViolations()
    await user.type(screen.getByRole('combobox'), 'e')
    expect(screen.getByRole('listbox')).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('RudiComboBox popoverClassName', () => {
  const open = async () => {
    await userEvent.click(screen.getByRole('button', { name: /Pickup clinic/ }))
    return document.querySelector<HTMLElement>('.rudi-combo-box__popover')!
  }

  it('merges popoverClassName onto the popover with its BEM class', async () => {
    renderComboBox({ popoverClassName: 'settings-list' })
    expect((await open()).className).toBe('rudi-combo-box__popover settings-list')
  })

  it('leaves the popover class list unchanged without popoverClassName', async () => {
    renderComboBox()
    expect((await open()).className).toBe('rudi-combo-box__popover')
  })

  it('keeps className on the field wrapper, not the popover', async () => {
    const { container } = renderComboBox({ className: 'field-x', popoverClassName: 'settings-list' })
    const popover = await open()
    expect(container.firstElementChild).toHaveClass('rudi-combo-box', 'field-x')
    expect(container.firstElementChild).not.toHaveClass('settings-list')
    expect(popover).not.toHaveClass('field-x')
  })

  // RudiComboBox has no exit state: the popover unmounts as soon as the list closes.

  it('carries both the copied data-theme and the class', async () => {
    render(
      <div data-theme="dark">
        <RudiComboBox label="Pickup clinic" items={clinics} popoverClassName="settings-list">
          {(c) => <RudiOption key={c.id}>{c.name}</RudiOption>}
        </RudiComboBox>
      </div>,
    )
    const popover = await open()
    expect(popover).toHaveAttribute('data-theme', 'dark')
    expect(popover).toHaveClass('settings-list')
  })

  it('has no axe violations with popoverClassName set', async () => {
    const { container } = renderComboBox({ popoverClassName: 'settings-list' })
    const popover = await open()
    expect(await axe(container)).toHaveNoViolations()
    expect(await axe(popover)).toHaveNoViolations()
  })
})

// Type tests: `npx tsc --noEmit` checks these. The elements are created, never rendered.
describe('RudiComboBox children types', () => {
  const renderClinic = (c: Clinic): ReactNode => <RudiOption key={c.id}>{c.name}</RudiOption>
  function SpreadWrapper(props: RudiComboBoxProps<Clinic>) {
    return <RudiComboBox {...props} />
  }
  function RestWrapper({ children, ...rest }: RudiComboBoxProps<Clinic>) {
    return <RudiComboBox {...rest}>{children}</RudiComboBox>
  }

  it('accepts items with a render function, or static options without items', () => {
    const elements = [
      <RudiComboBox label="Clinic" items={clinics}>{(c) => <RudiOption key={c.id}>{c.name}</RudiOption>}</RudiComboBox>,
      <RudiComboBox label="Clinic" items={clinics}>{renderClinic}</RudiComboBox>,
      <RudiComboBox label="Time zone">
        <RudiOption key="utc">UTC</RudiOption>
        <RudiOption key="est">Eastern Time</RudiOption>
      </RudiComboBox>,
      <SpreadWrapper label="Clinic" items={clinics}>{renderClinic}</SpreadWrapper>,
      <RestWrapper label="Clinic" items={clinics}>{renderClinic}</RestWrapper>,
    ]
    expect(elements).toHaveLength(5)
  })

  it('rejects a render function without items, which would throw at render', () => {
    // @ts-expect-error a `children` function needs `items`
    const element = <RudiComboBox label="Clinic">{(c: Clinic) => <RudiOption key={c.id}>{c.name}</RudiOption>}</RudiComboBox>
    expect(element).toBeTruthy()
  })
})
