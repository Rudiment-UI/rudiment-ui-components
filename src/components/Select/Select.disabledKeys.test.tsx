import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import { RudiSelect } from './Select'
import { RudiComboBox } from '../ComboBox/ComboBox'
import { RudiOption } from './Option'

const items = [
  { id: 'a', name: 'Apple' },
  { id: 'b', name: 'Banana' },
  { id: 'c', name: 'Cherry' },
]
const options = (i: { id: string; name: string }) => (
  <RudiOption key={i.id}>{i.name}</RudiOption>
)

describe('RudiSelect disabledKeys', () => {
  it('marks disabled options and skips them with the arrow keys', async () => {
    const user = userEvent.setup()
    render(
      <RudiSelect label="Fruit" items={items} disabledKeys={['b']}>
        {options}
      </RudiSelect>,
    )
    await user.click(screen.getByRole('button', { name: /Select an option/ }))
    const banana = screen.getByRole('option', { name: 'Banana' })
    expect(banana).toHaveAttribute('aria-disabled', 'true')
    expect(banana).toHaveAttribute('data-disabled', 'true')
    expect(screen.getByRole('option', { name: 'Apple' })).not.toHaveAttribute('data-disabled')

    await user.keyboard('{ArrowDown}')
    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('option', { name: 'Cherry' })).toHaveAttribute('data-focused', 'true')
    expect(banana).toHaveAttribute('data-focused', 'false')
  })

  it('cannot select a disabled option by click', async () => {
    const user = userEvent.setup()
    const onSelectionChange = vi.fn()
    render(
      <RudiSelect label="Fruit" items={items} disabledKeys={['b']} onSelectionChange={onSelectionChange}>
        {options}
      </RudiSelect>,
    )
    await user.click(screen.getByRole('button', { name: /Select an option/ }))
    await user.click(screen.getByRole('option', { name: 'Banana' }))
    expect(onSelectionChange).not.toHaveBeenCalled()
  })
})

describe('RudiComboBox disabledKeys', () => {
  it('shows disabled options and skips them with the arrow keys', async () => {
    const user = userEvent.setup()
    render(
      <RudiComboBox label="Fruit" items={items} disabledKeys={['b']} menuTrigger="focus">
        {options}
      </RudiComboBox>,
    )
    await user.click(screen.getByRole('combobox'))
    expect(screen.getByRole('option', { name: 'Banana' })).toHaveAttribute('data-disabled', 'true')
    await user.keyboard('{ArrowDown}{ArrowDown}')
    expect(screen.getByRole('option', { name: 'Cherry' })).toHaveAttribute('data-focused', 'true')
  })
})
