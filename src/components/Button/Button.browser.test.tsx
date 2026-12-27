// Focus while loading. jsdom keeps focus on a disabled button, and browsers don't.
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { click, mount, press, settle } from '@/test-browser'
import { RudiIconButton } from '../IconButton/IconButton'
import { RudiMenu } from '../Menu/Menu'
import { RudiMenuItem } from '../Menu/MenuItem'
import { RudiMenuTrigger } from '../Menu/MenuTrigger'
import { RudiTooltip, RudiTooltipTrigger } from '../Tooltip/Tooltip'
import { RudiButton, type RudiButtonProps } from './Button'

const TextButton = (props: Omit<RudiButtonProps, 'children'>) => <RudiButton {...props}>Save</RudiButton>
const IconOnlyButton = ({ size: _size, variant: _variant, ...props }: Omit<RudiButtonProps, 'children'>) => (
  <RudiIconButton {...props} aria-label="Save"><span>S</span></RudiIconButton>
)

describe.each([
  ['RudiButton', TextButton],
  ['RudiIconButton', IconOnlyButton],
])('%s while loading', (_name, Button) => {
  function Saver({ onSave }: { onSave: () => void }) {
    const [isLoading, setIsLoading] = useState(false)
    return <Button isLoading={isLoading} onPress={() => { onSave(); setIsLoading(true) }} />
  }

  it.each(['{Enter}', '{ }'])('keeps keyboard focus after %s starts the action, and ignores more presses', async (key) => {
    const onSave = vi.fn()
    const { container } = mount(<Saver onSave={onSave} />)
    const button = container.querySelector('button')!
    button.focus()
    await press(key)
    expect(onSave).toHaveBeenCalledTimes(1)
    expect(button.getAttribute('aria-busy')).toBe('true')
    expect(document.activeElement).toBe(button)

    await press('{Enter}')
    await press('{ }')
    await click(button)
    button.click()
    await settle()
    expect(onSave).toHaveBeenCalledTimes(1)
    expect(document.activeElement).toBe(button)
  })

  it('calls no press handler', async () => {
    const handlers = {
      onPress: vi.fn(), onPressStart: vi.fn(), onPressEnd: vi.fn(), onPressUp: vi.fn(), onPressChange: vi.fn(), onClick: vi.fn(),
    }
    const { container } = mount(<Button isLoading {...handlers} />)
    const button = container.querySelector('button')!
    await click(button)
    await press('{Enter}')
    await press('{ }')
    button.click()
    for (const [name, handler] of Object.entries(handlers)) expect(handler, name).not.toHaveBeenCalled()
  })

  it.each(['submit', 'reset'] as const)('does not %s its form', async (type) => {
    const onForm = vi.fn((event: React.FormEvent) => event.preventDefault())
    const { container } = mount(
      <form onSubmit={onForm} onReset={onForm}>
        <input aria-label="Name" />
        <Button isLoading type={type} />
      </form>,
    )
    const button = container.querySelector('button')!
    await click(button)
    button.focus()
    await press('{Enter}')
    await press('{ }')
    // Enter in a field presses the form's submit button.
    container.querySelector('input')!.focus()
    if (type === 'submit') await press('{Enter}')
    expect(onForm).not.toHaveBeenCalled()
  })

  // In 0.19.0 the button lost focus when loading started, so the next key press went to the page.
  // Nothing here moves focus back to the button, because that would hide the bug.
  describe.each<[string, (button: HTMLElement) => Promise<void>]>([
    ['a click', (button) => click(button)],
    ['Enter', () => press('{Enter}')],
    ['Space', () => press('{ }')],
    ['nothing', async () => {}],
  ])('after %s during loading', (_what, during) => {
    it.each([
      ['Enter', () => press('{Enter}')],
      ['Space', () => press('{ }')],
      ['click', (button: HTMLElement) => click(button)],
    ])('works on the next %s once loading ends', async (_next, next) => {
      const onPress = vi.fn()
      let stopLoading = () => {}
      const Example = () => {
        const [isLoading, setIsLoading] = useState(false)
        stopLoading = () => setIsLoading(false)
        return <Button isLoading={isLoading} onPress={() => { onPress(); setIsLoading(true) }} />
      }
      const { container } = mount(<Example />)
      const button = container.querySelector('button')!
      await click(button)
      await during(button)
      // React Aria waits 80 ms after a pointer is released, in case no click event follows.
      await new Promise((resolve) => setTimeout(resolve, 150))
      expect(onPress).toHaveBeenCalledTimes(1)

      stopLoading()
      await settle()
      await next(button)
      expect(onPress).toHaveBeenCalledTimes(2)
    })
  })

  it('still reports focus leaving it', async () => {
    const onBlur = vi.fn()
    const { container } = mount(<><Button isLoading onBlur={onBlur} /><button>Next</button></>)
    const [button, next] = container.querySelectorAll('button')
    button.focus()
    await press('{Tab}')
    expect(document.activeElement).toBe(next)
    expect(onBlur).toHaveBeenCalledTimes(1)
  })

  it('stays unfocusable when it is also disabled', async () => {
    const { container } = mount(<Button isLoading isDisabled />)
    const button = container.querySelector('button')!
    button.focus()
    expect(button.disabled).toBe(true)
    expect(document.activeElement).not.toBe(button)
  })
})

it('does not open a menu while its trigger is loading', async () => {
  const { container } = mount(
    <RudiMenuTrigger>
      <RudiButton isLoading>Actions</RudiButton>
      <RudiMenu><RudiMenuItem id="edit" label="Edit" /></RudiMenu>
    </RudiMenuTrigger>,
  )
  await click(container.querySelector('button')!)
  await press('{Enter}')
  expect(document.querySelector('[role="menu"]')).toBeNull()
})

it('keeps its tooltip while loading, and closes it when focus leaves', async () => {
  const Example = ({ isLoading }: { isLoading: boolean }) => (
    <>
      <button>Before</button>
      <RudiTooltipTrigger delay={0}>
        <RudiButton isLoading={isLoading}>Save</RudiButton>
        <RudiTooltip>Saves a draft</RudiTooltip>
      </RudiTooltipTrigger>
      <button>After</button>
    </>
  )
  const { container, rerender } = mount(<Example isLoading={false} />)
  container.querySelector('button')!.focus()
  await press('{Tab}')
  expect(document.querySelector('[role="tooltip"]')).not.toBeNull()
  rerender(<Example isLoading />)
  await settle()
  expect(document.querySelector('[role="tooltip"]')).not.toBeNull()
  await press('{Tab}')
  expect(document.querySelector('[role="tooltip"]')).toBeNull()
})
