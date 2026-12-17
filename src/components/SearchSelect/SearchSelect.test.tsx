import { useState } from 'react'
import { render, screen, within, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { describe, it, expect, vi } from 'vitest'
import { RudiSearchSelect, type RudiSearchSelectProps } from './SearchSelect'
import { RudiSearchSelectOption } from './SearchSelectOption'
import { RudiSearchSelectSection } from './SearchSelectSection'
import { RudiForm } from '@/components/Form/Form'

const field = (props: Partial<RudiSearchSelectProps> = {}) => (
  <RudiSearchSelect label="Country" {...props}>
    <RudiSearchSelectSection title="Europe">
      <RudiSearchSelectOption id="fr" textValue="France">
        <span>France</span> <small>FR</small>
      </RudiSearchSelectOption>
      <RudiSearchSelectOption id="de" textValue="Germany">Germany</RudiSearchSelectOption>
    </RudiSearchSelectSection>
    <RudiSearchSelectSection title="Asia">
      <RudiSearchSelectOption id="jp" textValue="Japan" selectedContent="Japan (JP)">Japan</RudiSearchSelectOption>
    </RudiSearchSelectSection>
    <RudiSearchSelectOption id="xx" textValue="Elsewhere">Elsewhere</RudiSearchSelectOption>
  </RudiSearchSelect>
)

const open = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(screen.getByRole('button', { name: /Country/ }))
  return screen.findByRole('listbox')
}

describe('SearchSelect', () => {
  it('renders the trigger with the placeholder and has no axe violations', async () => {
    const { container } = render(field({ description: 'Where you live', isRequired: true }))
    expect(screen.getByRole('button', { name: /Country/ })).toHaveTextContent('Select an option')
    expect(await axe(container)).toHaveNoViolations()
  })

  it('opens with focus in the search field and lists sections and options', async () => {
    const user = userEvent.setup()
    render(field())
    const list = await open(user)
    expect(screen.getByRole('searchbox', { name: 'Search' })).toHaveFocus()
    expect(within(list).getAllByRole('option')).toHaveLength(4)
    expect(within(list).getByRole('group', { name: 'Europe' })).toBeInTheDocument()
    expect(within(list).getByRole('group', { name: 'Asia' })).toBeInTheDocument()
  })

  it('filters by text value, ignoring case and accents, and hides empty sections', async () => {
    const user = userEvent.setup()
    render(field())
    const list = await open(user)
    await user.keyboard('GERM')
    expect(within(list).getAllByRole('option').map((o) => o.textContent)).toEqual(['Germany'])
    expect(within(list).getByRole('group', { name: 'Europe' })).toBeInTheDocument()
    expect(within(list).queryByRole('group', { name: 'Asia' })).not.toBeInTheDocument()
  })

  it('shows the empty message when nothing matches', async () => {
    const user = userEvent.setup()
    render(field({ emptyMessage: 'Nothing here' }))
    await open(user)
    await user.keyboard('zzz')
    expect(screen.getByText('Nothing here')).toBeInTheDocument()
    expect(document.querySelector('.rudi-search-select__option')).toBeNull()
  })

  it('moves through options with the arrow keys while focus stays in the field, and Enter selects', async () => {
    const user = userEvent.setup()
    const onSelectionChange = vi.fn()
    render(field({ onSelectionChange }))
    await open(user)
    const input = screen.getByRole('searchbox')
    await user.keyboard('{ArrowDown}{ArrowDown}')
    expect(input).toHaveFocus()
    expect(input.getAttribute('aria-activedescendant')).toBeTruthy()
    await user.keyboard('{Enter}')
    expect(onSelectionChange).toHaveBeenCalledWith('de')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    await waitFor(() => expect(screen.getByRole('button', { name: /Country/ })).toHaveFocus())
    expect(screen.getByRole('button', { name: /Country/ })).toHaveTextContent('Germany')
  })

  it('selects with a click, marks the option as selected and shows selectedContent on the trigger', async () => {
    const user = userEvent.setup()
    render(field())
    await open(user)
    await user.click(screen.getByRole('option', { name: 'Japan' }))
    const trigger = screen.getByRole('button', { name: /Country/ })
    expect(trigger).toHaveTextContent('Japan (JP)')
    await user.click(trigger)
    const selected = screen.getByRole('option', { name: 'Japan' })
    expect(selected).toHaveAttribute('aria-selected', 'true')
    expect(selected.querySelector('.rudi-search-select__check')).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Germany' }).querySelector('.rudi-search-select__check')).toBeNull()
  })

  it('closes on Escape and returns focus to the trigger, even with text in the search', async () => {
    const user = userEvent.setup()
    render(field())
    await open(user)
    await user.keyboard('ger{Escape}')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    await waitFor(() => expect(screen.getByRole('button', { name: /Country/ })).toHaveFocus())
    // The search starts empty the next time.
    await open(user)
    expect(screen.getByRole('searchbox')).toHaveValue('')
  })

  it('does not select disabled options', async () => {
    const user = userEvent.setup()
    const onSelectionChange = vi.fn()
    render(field({ disabledKeys: ['de'], onSelectionChange }))
    await open(user)
    expect(screen.getByRole('option', { name: 'Germany' })).toHaveAttribute('aria-disabled', 'true')
    await user.click(screen.getByRole('option', { name: 'Germany' }))
    expect(onSelectionChange).not.toHaveBeenCalled()
  })

  it('works controlled', async () => {
    const user = userEvent.setup()
    function Controlled() {
      const [key, setKey] = useState<string | null>('de')
      return (
        <>
          {field({ selectedKey: key, onSelectionChange: (k) => setKey(k as string) })}
          <output>{key}</output>
        </>
      )
    }
    render(<Controlled />)
    expect(screen.getByRole('button', { name: /Country/ })).toHaveTextContent('Germany')
    await open(user)
    await user.click(screen.getByRole('option', { name: 'Japan' }))
    expect(screen.getByRole('status')).toHaveTextContent('jp')
  })

  it('submits the selected key under name in a native form', () => {
    const { container } = render(<form>{field({ name: 'country', defaultSelectedKey: 'jp' })}</form>)
    expect(new FormData(container.querySelector('form')!).get('country')).toBe('jp')
  })

  it('uses overridden strings', async () => {
    const user = userEvent.setup()
    render(field({ placeholder: 'Choisir', searchLabel: 'Chercher', searchPlaceholder: 'Rechercher...' }))
    expect(screen.getByRole('button', { name: /Country/ })).toHaveTextContent('Choisir')
    await open(user)
    expect(screen.getByRole('searchbox', { name: 'Chercher' })).toHaveAttribute('placeholder', 'Rechercher...')
  })

  it('shows required, description and error states', () => {
    const { container, rerender } = render(field({ isRequired: true, description: 'Help' }))
    expect(container.querySelector('.rudi-search-select__required')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByRole('button', { name: /Country/ })).toHaveAccessibleDescription('Help')
    rerender(field({ errorMessage: 'Pick one', description: 'Help' }))
    const trigger = screen.getByRole('button', { name: /Country/ })
    expect(trigger).toHaveAccessibleDescription('Pick one')
    expect(screen.queryByText('Help')).not.toBeInTheDocument()
    expect(container.querySelector('.rudi-search-select')).toHaveAttribute('data-invalid', 'true')
  })

  it('does not open when disabled', async () => {
    const user = userEvent.setup()
    render(field({ isDisabled: true }))
    await user.click(screen.getByRole('button', { name: /Country/ }))
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('hides the label visually but keeps it as the accessible name', () => {
    const { container } = render(field({ labelHidden: true }))
    expect(container.querySelector('.rudi-search-select__label')).toBeNull()
    expect(screen.getByRole('button', { name: /Country/ })).toBeInTheDocument()
  })

  it('puts id on the trigger so RudiForm can focus it', async () => {
    const user = userEvent.setup()
    render(
      <RudiForm errors={[{ message: 'Choose a country.', fieldId: 'country' }]} onSubmit={() => {}}>
        {field({ id: 'country' })}
        <button type="submit">Send</button>
      </RudiForm>,
    )
    const trigger = screen.getByRole('button', { name: /Country/ })
    expect(trigger).toHaveAttribute('id', 'country')
    expect(document.querySelectorAll('#country')).toHaveLength(1)
    await user.click(screen.getByRole('button', { name: 'Send' }))
    await user.click(screen.getByRole('link', { name: 'Choose a country.' }))
    expect(trigger).toHaveFocus()
  })

  it('merges className onto the wrapper', () => {
    const { container } = render(field({ className: 'mine' }))
    expect(container.querySelector('.rudi-search-select')).toHaveClass('rudi-search-select', 'mine')
  })
})

/**
 * Fakes a running exit animation on elements that have `data-exiting`, so a React Aria popover stays
 * mounted in its exit state until `finish` runs. jsdom has no Web Animations API.
 */
function holdExitAnimation() {
  let finish!: () => void
  const finished = new Promise<void>((resolve) => (finish = resolve))
  const proto = HTMLElement.prototype as unknown as { getAnimations?: (this: HTMLElement) => unknown[] }
  const original = proto.getAnimations
  proto.getAnimations = function () {
    return this.dataset.exiting !== undefined ? [{ finished }] : []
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

describe('SearchSelect popoverClassName', () => {
  const openPopover = async () => {
    await userEvent.click(screen.getByRole('button', { name: /Country/ }))
    await screen.findByRole('listbox')
    return document.querySelector<HTMLElement>('.rudi-search-select__popover')!
  }

  it('merges popoverClassName onto the popover with its BEM class', async () => {
    render(field({ popoverClassName: 'settings-list' }))
    expect((await openPopover()).className).toBe('rudi-search-select__popover settings-list')
  })

  it('leaves the popover class list unchanged without popoverClassName', async () => {
    render(field())
    expect((await openPopover()).className).toBe('rudi-search-select__popover')
  })

  it('keeps className on the field wrapper, not the popover', async () => {
    const { container } = render(field({ className: 'field-x', popoverClassName: 'settings-list' }))
    const popover = await openPopover()
    const wrapper = container.querySelector('.rudi-search-select')
    expect(wrapper).toHaveClass('field-x')
    expect(wrapper).not.toHaveClass('settings-list')
    expect(popover).not.toHaveClass('field-x')
  })

  it('keeps the class on the popover while data-exiting is set', async () => {
    const exit = holdExitAnimation()
    try {
      render(field({ popoverClassName: 'settings-list' }))
      await openPopover()
      await userEvent.keyboard('{Escape}')
      const popover = document.querySelector('.rudi-search-select__popover')
      expect(popover).toHaveAttribute('data-exiting')
      expect(popover).toHaveClass('settings-list')
      await exit.finish()
      await vi.waitFor(() => expect(document.querySelector('.rudi-search-select__popover')).toBeNull())
    } finally {
      exit.restore()
    }
  })

  it('carries a wrapper data-theme onto the portaled popover with the class', async () => {
    render(<div data-theme="dark">{field({ popoverClassName: 'settings-list' })}</div>)
    const popover = await openPopover()
    expect(popover).toHaveAttribute('data-theme', 'dark')
    expect(popover.className).toBe('rudi-search-select__popover settings-list')
  })

  it('has no axe violations with popoverClassName set', async () => {
    const { container } = render(field({ popoverClassName: 'settings-list' }))
    const popover = await openPopover()
    expect(await axe(container)).toHaveNoViolations()
    expect(await axe(popover)).toHaveNoViolations()
  })
})
