import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import { RudiNumberField } from './NumberField'

describe('RudiNumberField onValueInput', () => {
  it('does not fire on mount, with or without a value', () => {
    const onValueInput = vi.fn()
    const { rerender } = render(<RudiNumberField label="N" onValueInput={onValueInput} />)
    rerender(<RudiNumberField label="N" defaultValue={5} onValueInput={onValueInput} />)
    render(<RudiNumberField label="M" defaultValue={5} onValueInput={onValueInput} />)
    expect(onValueInput).not.toHaveBeenCalled()
  })

  it('reports the parsed number on every keystroke, onChange only on commit', async () => {
    const user = userEvent.setup()
    const onValueInput = vi.fn()
    const onChange = vi.fn()
    render(<RudiNumberField label="N" onValueInput={onValueInput} onChange={onChange} />)
    await user.type(screen.getByRole('textbox'), '42')
    expect(onValueInput.mock.calls.map((c) => c[0])).toEqual([4, 42])
    expect(onChange).not.toHaveBeenCalled()
    await user.tab()
    expect(onChange).toHaveBeenCalledWith(42)
    expect(onValueInput).toHaveBeenCalledTimes(2) // commit did not repeat 42
  })

  it('reports null when emptied or unparseable, and never twice in a row', async () => {
    const user = userEvent.setup()
    const onValueInput = vi.fn()
    render(<RudiNumberField label="N" defaultValue={7} onValueInput={onValueInput} />)
    const input = screen.getByRole('textbox')
    await user.clear(input)
    expect(onValueInput).toHaveBeenLastCalledWith(null)
    await user.type(input, 'ab') // still unparseable: nothing new
    await user.type(input, '3')
    expect(onValueInput.mock.calls.map((c) => c[0])).toEqual([null, 3])
  })

  it('reports an out-of-range value as typed, then the clamped one on blur', async () => {
    const user = userEvent.setup()
    const onValueInput = vi.fn()
    render(<RudiNumberField label="N" maxValue={100} onValueInput={onValueInput} />)
    await user.type(screen.getByRole('textbox'), '150')
    expect(onValueInput).toHaveBeenLastCalledWith(150)
    await user.tab()
    expect(onValueInput).toHaveBeenLastCalledWith(100)
    expect(screen.getByRole('textbox')).toHaveValue('100')
  })

  it('reports stepper and arrow-key changes', async () => {
    const user = userEvent.setup()
    const onValueInput = vi.fn()
    render(<RudiNumberField label="N" defaultValue={2} step={2} onValueInput={onValueInput} />)
    await user.click(screen.getByRole('button', { name: /increase/i }))
    expect(onValueInput).toHaveBeenLastCalledWith(4)
    await user.click(screen.getByRole('textbox'))
    await user.keyboard('{ArrowUp}')
    expect(onValueInput).toHaveBeenLastCalledWith(6)
  })

  it('reports fractions for percent fields and plain numbers for currency', async () => {
    const user = userEvent.setup()
    const percent = vi.fn()
    const { unmount } = render(
      <RudiNumberField label="P" formatOptions={{ style: 'percent' }} onValueInput={percent} />,
    )
    await user.type(screen.getByRole('textbox'), '25')
    expect(percent).toHaveBeenLastCalledWith(0.25)
    unmount()

    const money = vi.fn()
    render(
      <RudiNumberField
        label="C"
        formatOptions={{ style: 'currency', currency: 'USD' }}
        onValueInput={money}
      />,
    )
    await user.type(screen.getByRole('textbox'), '12.5')
    expect(money).toHaveBeenLastCalledWith(12.5)
    await user.tab()
    expect(screen.getByRole('textbox')).toHaveValue('$12.50')
    expect(money).toHaveBeenLastCalledWith(12.5)
  })

  it('reports a controlled value changed by the parent', async () => {
    const user = userEvent.setup()
    const onValueInput = vi.fn()
    function Parent() {
      const [v, setV] = useState<number | null>(1)
      return (
        <>
          <RudiNumberField label="N" value={v} onChange={setV} onValueInput={onValueInput} />
          <button onClick={() => setV(9)}>set</button>
        </>
      )
    }
    render(<Parent />)
    await user.click(screen.getByRole('button', { name: 'set' }))
    expect(onValueInput).toHaveBeenCalledTimes(1)
    expect(onValueInput).toHaveBeenLastCalledWith(9)
  })
})
