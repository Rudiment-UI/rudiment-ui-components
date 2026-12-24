import { useState } from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { describe, expect, it, vi } from 'vitest'
import { RudiSlider } from './Slider'

const dollars = { style: 'currency', currency: 'USD', maximumFractionDigits: 0 } as const
const output = (container: HTMLElement) => container.querySelector('output')!

describe('Slider', () => {
  it('renders one native range input in a group named by the label (S1)', async () => {
    const { container } = render(<RudiSlider label="Volume" defaultValue={60} className="mine" />)
    expect(screen.getByRole('group', { name: 'Volume' })).toHaveClass('rudi-slider', 'mine')
    const slider = screen.getByRole('slider', { name: 'Volume' })
    expect(slider).toHaveAttribute('type', 'range')
    expect(slider).toHaveValue('60')
    expect(await axe(container)).toHaveNoViolations()
  })

  it('names each thumb of a range, low then high (S3, S9)', async () => {
    const { container } = render(<RudiSlider label="Price" defaultValue={[20, 80]} />)
    expect(screen.getAllByRole('slider')).toEqual([
      screen.getByRole('slider', { name: 'Minimum Price' }),
      screen.getByRole('slider', { name: 'Maximum Price' }),
    ])
    expect(await axe(container)).toHaveNoViolations()
  })

  it('takes translated thumb names', () => {
    render(<RudiSlider label="Preis" thumbLabels={['Mindestens', 'Höchstens']} defaultValue={[20, 80]} />)
    expect(screen.getByRole('slider', { name: 'Mindestens Preis' })).toHaveValue('20')
    expect(screen.getByRole('slider', { name: 'Höchstens Preis' })).toHaveValue('80')
  })

  it('keeps the name and the value when the label is hidden (S2, S5)', () => {
    const { container } = render(<RudiSlider label="Volume" labelHidden defaultValue={60} />)
    expect(container.querySelector('.rudi-slider__label')).toBeNull()
    expect(screen.getByRole('slider', { name: 'Volume' })).toBeInTheDocument()
    expect(output(container)).toHaveTextContent('60')
  })

  it('shows and exposes the same formatted value (S4)', () => {
    const { container } = render(<RudiSlider label="Price" defaultValue={[20, 80]} formatOptions={dollars} />)
    expect(output(container).textContent).toBe('$20 – $80')
    expect(screen.getAllByRole('slider').map((el) => el.getAttribute('aria-valuetext'))).toEqual(['$20', '$80'])
  })

  it('uses formatValue for both texts (S29)', () => {
    const { container } = render(
      <RudiSlider label="Size" defaultValue={1} maxValue={2} formatValue={(n) => ['Small', 'Medium', 'Large'][n]} />,
    )
    expect(output(container).textContent).toBe('Medium')
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuetext', 'Medium')
  })

  it('reserves space for the longest value, without adding it to the text', () => {
    const { container, rerender } = render(
      <RudiSlider label="Price" defaultValue={[0, 100]} maxValue={10000} step={100} formatOptions={dollars} />,
    )
    const longest = () => container.querySelector('.rudi-slider__value')
    expect(longest()).toHaveAttribute('data-longest', '$10,000 – $10,000')
    expect(output(container).textContent).toBe('$0 – $100')
    rerender(<RudiSlider key="b" label="Opacity" defaultValue={0} maxValue={1} step={0.1} />)
    expect(longest()).toHaveAttribute('data-longest', '0.1')
    // Steps that miss the maximum, and negative numbers.
    rerender(<RudiSlider key="c" label="Offset" defaultValue={0} minValue={-10} maxValue={9} step={3} />)
    expect(longest()).toHaveAttribute('data-longest', '-10')
  })

  it("doesn't announce the visible value as a live region (S6)", () => {
    const { container } = render(<RudiSlider label="Volume" defaultValue={60} />)
    expect(output(container)).toHaveAttribute('aria-live', 'off')
  })

  it('keeps the thumbs of a range from crossing (S8)', async () => {
    render(<RudiSlider label="Price" defaultValue={[79, 80]} />)
    const [low, high] = screen.getAllByRole('slider')
    expect(low).toHaveAttribute('max', '80')
    expect(high).toHaveAttribute('min', '79')
    low.focus()
    await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}')
    expect(low).toHaveValue('80')
  })

  it.each([
    ['a default number', { defaultValue: 20 }],
    ['no value at all', { minValue: 20 }],
  ])('calls onChange and onChangeEnd with a number for %s', async (_name, props) => {
    const onChange = vi.fn()
    const onChangeEnd = vi.fn()
    render(<RudiSlider label="Volume" {...props} onChange={onChange} onChangeEnd={onChangeEnd} />)
    screen.getByRole('slider').focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(onChange.mock.calls).toEqual([[21]])
    expect(onChangeEnd.mock.calls).toEqual([[21]])
  })

  it('calls onChange with a pair for a range, and stays controlled', async () => {
    const onChange = vi.fn()
    render(<RudiSlider label="Price" value={[20, 80]} onChange={onChange} />)
    screen.getAllByRole('slider')[1].focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(onChange.mock.calls).toEqual([[[20, 81]]])
    expect(screen.getAllByRole('slider')[1]).toHaveValue('80')
  })

  it('links the description, or the error that replaces it, to every thumb (S20)', async () => {
    const { container, rerender } = render(
      <RudiSlider label="Price" defaultValue={[20, 80]} description="Per night." />,
    )
    for (const slider of screen.getAllByRole('slider')) {
      expect(slider).toHaveAccessibleDescription('Per night.')
      expect(slider).not.toHaveAttribute('aria-invalid')
    }
    rerender(<RudiSlider label="Price" defaultValue={[20, 80]} description="Per night." errorMessage="Pick a wider range." />)
    for (const slider of screen.getAllByRole('slider')) {
      expect(slider).toHaveAccessibleDescription('Pick a wider range.')
      expect(slider).toHaveAttribute('aria-invalid', 'true')
    }
    expect(screen.queryByText('Per night.')).not.toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('adds no empty ARIA references (S32)', () => {
    render(<RudiSlider label="Volume" />)
    expect(screen.getByRole('slider')).not.toHaveAttribute('aria-describedby')
    expect(screen.getByRole('slider')).not.toHaveAttribute('aria-details')
  })

  it('disables every thumb natively and submits nothing (S23)', () => {
    const { container } = render(
      <form><RudiSlider label="Price" defaultValue={[20, 80]} name={['min', 'max']} isDisabled /></form>,
    )
    for (const slider of screen.getAllByRole('slider')) expect(slider).toBeDisabled()
    expect([...new FormData(container.querySelector('form')!)]).toEqual([])
  })

  it('submits raw numbers under one name or two, and resets (S24)', async () => {
    function Form() {
      const [price, setPrice] = useState<[number, number]>([20, 80])
      return (
        <form>
          <RudiSlider label="Volume" name="volume" defaultValue={60} formatOptions={{ style: 'unit', unit: 'percent' }} />
          <RudiSlider label="Price" name={['min', 'max']} value={price} onChange={setPrice} />
          <RudiSlider label="Year" name="year" defaultValue={[10, 20]} />
          <button type="reset">Reset</button>
        </form>
      )
    }
    const { container } = render(<Form />)
    const data = () => [...new FormData(container.querySelector('form')!)].map((entry) => entry.join('='))
    const initial = ['volume=60', 'min=20', 'max=80', 'year=10', 'year=20']
    expect(data()).toEqual(initial)
    for (const slider of screen.getAllByRole('slider')) {
      slider.focus()
      await userEvent.keyboard('{ArrowRight}')
    }
    expect(data()).toEqual(['volume=61', 'min=21', 'max=81', 'year=11', 'year=21'])
    await userEvent.click(screen.getByRole('button', { name: 'Reset' }))
    expect(data()).toEqual(initial)
  })

  it.each([
    ['below', [0, 10]],
    ['above', [90, 100]],
    ['around', [0, 100]],
  ])('resets both values of a range from %s the defaults, by button or script (S24)', async (_name, [low, high]) => {
    const onChange = vi.fn()
    const { container } = render(
      <form>
        <RudiSlider label="Price" name="price" defaultValue={[20, 80]} onChange={onChange} />
        <button type="reset">Reset</button>
      </form>,
    )
    const form = container.querySelector('form')!
    const move = () => {
      const [lowThumb, highThumb] = screen.getAllByRole('slider')
      // The thumb with room goes first, because they can't cross.
      const moves: [HTMLElement, number][] = [[lowThumb, low], [highThumb, high]]
      for (const [thumb, value] of low > 20 ? moves.reverse() : moves) fireEvent.change(thumb, { target: { value } })
      expect(new FormData(form).getAll('price')).toEqual([String(low), String(high)])
    }
    for (const reset of [() => userEvent.click(screen.getByRole('button')), () => act(() => form.reset())]) {
      move()
      await reset()
      expect(new FormData(form).getAll('price')).toEqual(['20', '80'])
      expect(output(container)).toHaveTextContent('20 – 80')
      expect(onChange).toHaveBeenLastCalledWith([20, 80])
    }
  })

  it('resets a controlled range to its first value', () => {
    function Controlled() {
      const [price, setPrice] = useState<[number, number]>([20, 80])
      return <RudiSlider label="Price" name="price" value={price} onChange={setPrice} />
    }
    const { container } = render(<form><Controlled /></form>)
    const [low, high] = screen.getAllByRole('slider')
    fireEvent.change(low, { target: { value: 0 } })
    fireEvent.change(high, { target: { value: 10 } })
    act(() => container.querySelector('form')!.reset())
    expect([low, high].map((el) => (el as HTMLInputElement).value)).toEqual(['20', '80'])
  })

  // On form reset, Firefox and WebKit replace everything in an <output> with plain text. An element that
  // React renders in there would be gone, and the text would never change again.
  it('keeps only text in the output (S24)', () => {
    const { container } = render(<RudiSlider label="Price" defaultValue={[20, 80]} />)
    expect(output(container).childElementCount).toBe(0)
  })

  // Assistive technology sets the input directly, with no key press or drag.
  it('calls onChangeEnd once for a change made by assistive technology (S28)', () => {
    const onChange = vi.fn()
    const onChangeEnd = vi.fn()
    render(<RudiSlider label="Price" defaultValue={[20, 80]} onChange={onChange} onChangeEnd={onChangeEnd} />)
    const high = screen.getAllByRole('slider')[1]
    fireEvent.change(high, { target: { value: 81 } })
    expect(onChange.mock.calls).toEqual([[[20, 81]]])
    expect(onChangeEnd.mock.calls).toEqual([[[20, 81]]])
    fireEvent.change(high, { target: { value: 82 } })
    expect(onChangeEnd.mock.calls).toEqual([[[20, 81]], [[20, 82]]])
  })

  it("shows the number for a value that formatValue has no text for", () => {
    const { container } = render(
      <RudiSlider label="Size" defaultValue={1} formatValue={(n) => ['Small', 'Medium', 'Large'][n]} />,
    )
    expect(output(container).textContent).toBe('Medium')
    fireEvent.change(screen.getByRole('slider'), { target: { value: 3 } })
    expect(output(container).textContent).toBe('3')
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuetext', '3')
  })

  it('puts the id on the group', () => {
    render(<RudiSlider id="price" label="Price" defaultValue={[20, 80]} />)
    expect(screen.getByRole('group', { name: 'Price' })).toHaveAttribute('id', 'price')
  })

  it('types a number and a pair, and rejects a mix', () => {
    const setNumber = (_: number) => {}
    const setPair = (_: [number, number]) => {}
    const valid = [
      <RudiSlider key="1" label="A" value={1} onChange={setNumber} />,
      <RudiSlider key="2" label="A" value={[1, 2]} onChange={setPair} />,
      <RudiSlider key="3" label="A" onChange={setNumber} />,
    ]
    // @ts-expect-error: a number can't go with a pair's handler
    const invalid = <RudiSlider label="A" value={1} onChange={setPair} />
    expect([...valid, invalid]).toHaveLength(4)
  })
})
