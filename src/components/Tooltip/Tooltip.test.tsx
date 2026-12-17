import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { readFileSync } from 'node:fs'
import { createRef, lazy, Suspense, version as reactVersion } from 'react'
import { axe } from 'vitest-axe'
import { describe, it, expect, vi } from 'vitest'
import { RudiTooltip, RudiTooltipTrigger } from './Tooltip'
import { RudiButton } from '../Button/Button'

describe('Tooltip', () => {
  it('renders the tooltip content', () => {
    render(<RudiTooltip>Helpful hint</RudiTooltip>)
    expect(screen.getByText('Helpful hint')).toBeInTheDocument()
  })

  it('applies the base class', () => {
    const { container } = render(<RudiTooltip>Helpful hint</RudiTooltip>)
    expect(container.firstChild).toHaveClass('rudi-tooltip')
  })

  it('has the tooltip role', () => {
    render(<RudiTooltip>Helpful hint</RudiTooltip>)
    expect(screen.getByRole('tooltip')).toBeInTheDocument()
  })

  it('merges a custom className', () => {
    const { container } = render(
      <RudiTooltip className="my-tip">Helpful hint</RudiTooltip>,
    )
    expect(container.firstChild).toHaveClass('rudi-tooltip')
    expect(container.firstChild).toHaveClass('my-tip')
  })

  it('has no accessibility violations', async () => {
    const { container } = render(<RudiTooltip>Helpful hint</RudiTooltip>)
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('TooltipTrigger', () => {
  it('renders the trigger element', () => {
    render(
      <RudiTooltipTrigger>
        <button>Hover me</button>
        <RudiTooltip>Helpful hint</RudiTooltip>
      </RudiTooltipTrigger>,
    )
    expect(screen.getByText('Hover me')).toBeInTheDocument()
  })

  it('applies the trigger wrapper class', () => {
    const { container } = render(
      <RudiTooltipTrigger>
        <button>Hover me</button>
        <RudiTooltip>Helpful hint</RudiTooltip>
      </RudiTooltipTrigger>,
    )
    expect(container.firstChild).toHaveClass('rudi-tooltip-trigger')
  })

  it('does not render the tooltip when not hovered', () => {
    render(
      <RudiTooltipTrigger>
        <button>Hover me</button>
        <RudiTooltip>Helpful hint</RudiTooltip>
      </RudiTooltipTrigger>,
    )
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
  })

  it('has no accessibility violations', async () => {
    const { container } = render(
      <RudiTooltipTrigger>
        <button>Hover me</button>
        <RudiTooltip>Helpful hint</RudiTooltip>
      </RudiTooltipTrigger>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  it('opens on keyboard focus, describes the trigger, and closes on Escape', async () => {
    const user = userEvent.setup()
    render(
      <RudiTooltipTrigger delay={0}>
        <RudiButton>Save</RudiButton>
        <RudiTooltip>Saves the draft</RudiTooltip>
      </RudiTooltipTrigger>,
    )
    await user.tab()
    const button = screen.getByRole('button', { name: 'Save' })
    expect(button).toHaveFocus()
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Saves the draft')
    expect(button).toHaveAccessibleDescription('Saves the draft')
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
  })

  // The lazy reference that a Server Component sends for a client child, as in `next dev`. Only React
  // 19 sends these (Next's App Router bundles its own React 19), and only React 19's
  // Children.toArray unwraps them, so the case can't arise on React 18.
  it.skipIf(Number(reactVersion.split('.')[0]) < 19)('accepts children that arrive as lazy references', async () => {
    const asLazy = (element: React.ReactElement) =>
      lazy(() => Promise.resolve({ default: element as never })) as unknown as React.ReactElement
    const user = userEvent.setup()
    const children: [React.ReactElement, React.ReactElement] = [
      asLazy(<RudiButton>Save</RudiButton>),
      asLazy(<RudiTooltip>Saves the draft</RudiTooltip>),
    ]
    await act(async () => {
      render(
        <Suspense>
          <RudiTooltipTrigger>{children}</RudiTooltipTrigger>
        </Suspense>,
      )
    })
    await user.tab()
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAccessibleDescription('Saves the draft')
  })

  it('keeps a ref the consumer put on the trigger', () => {
    const ref = createRef<HTMLButtonElement>()
    render(
      <RudiTooltipTrigger>
        <RudiButton ref={ref}>Save</RudiButton>
        <RudiTooltip>Saves the draft</RudiTooltip>
      </RudiTooltipTrigger>,
    )
    expect(ref.current).toBe(screen.getByRole('button'))
  })

  // React 18 warns when a function component without forwardRef is given a ref.
  it('accepts a trigger that does not take a ref, without a warning', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    function PlainTrigger(props: { 'aria-describedby'?: string }) {
      return <button type="button" {...props}>Save</button>
    }
    const user = userEvent.setup()
    render(
      <RudiTooltipTrigger delay={0}>
        <PlainTrigger />
        <RudiTooltip>Saves the draft</RudiTooltip>
      </RudiTooltipTrigger>,
    )
    await user.tab()
    expect(screen.getByRole('button')).toHaveAccessibleDescription('Saves the draft')
    expect(consoleError).not.toHaveBeenCalled()
    consoleError.mockRestore()
  })

  it('stays open on focus while the pointer passes over or another key is pressed, until blur', async () => {
    const user = userEvent.setup()
    render(
      <RudiTooltipTrigger delay={0}>
        <RudiButton>Save</RudiButton>
        <RudiTooltip>Saves the draft</RudiTooltip>
      </RudiTooltipTrigger>,
    )
    await user.tab()
    await user.hover(screen.getByRole('button'))
    await user.unhover(screen.getByRole('button'))
    expect(screen.getByRole('tooltip')).toBeInTheDocument()
    await user.keyboard('{Control}{Shift}')
    expect(screen.getByRole('tooltip')).toBeInTheDocument()
    await user.tab()
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
  })

  it.each(['{Enter}', ' '])('closes when the focused trigger is pressed with "%s"', async (key) => {
    const user = userEvent.setup()
    const onPress = vi.fn()
    render(
      <RudiTooltipTrigger delay={0}>
        <RudiButton onPress={onPress}>Save</RudiButton>
        <RudiTooltip>Saves the draft</RudiTooltip>
      </RudiTooltipTrigger>,
    )
    await user.tab()
    expect(screen.getByRole('tooltip')).toBeInTheDocument()
    await user.keyboard(key)
    expect(onPress).toHaveBeenCalledOnce()
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
  })

  it.each([
    ['button', <RudiButton key="b">Save</RudiButton>],
    ['textbox', <input key="i" aria-label="Name" />],
  ])('closes when a hovered %s is pressed, and stays closed', async (role, trigger) => {
    const user = userEvent.setup()
    render(
      <RudiTooltipTrigger delay={0}>
        {trigger}
        <RudiTooltip>Saves the draft</RudiTooltip>
      </RudiTooltipTrigger>,
    )
    await user.hover(document.body) // React Aria ignores a hover that follows a key press.
    await user.hover(screen.getByRole(role))
    expect(screen.getByRole('tooltip')).toBeInTheDocument()
    await user.click(screen.getByRole(role))
    expect(screen.getByRole(role)).toHaveFocus()
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
  })

  it('lets clicks through to what is under the tooltip', () => {
    render(
      <>
        <style>{readFileSync('src/components/Tooltip/tooltip.css', 'utf8')}</style>
        <RudiTooltip>Saves the draft</RudiTooltip>
      </>,
    )
    expect(screen.getByRole('tooltip')).toHaveStyle({ pointerEvents: 'none' })
  })

  // jsdom has no layout, so the boxes are stubbed: a 400px trigger with a 40px tooltip 6px above it.
  // Real hit testing, clicks on a covered control, and table rows need a browser.
  it.each([
    ['over the tooltip', 200, 10, true],
    ['in the gap beside the tooltip', 100, 34, true],
    ['on a diagonal from the far end of the trigger', 120, 25, true],
    ['above the far end of the trigger', 10, 10, false],
    ['beside the trigger', 420, 50, false],
    ['above the tooltip', 200, -5, false],
  ])('with the pointer %s (%i, %i), open is %s', async (_where, clientX, clientY, isOpen) => {
    const user = userEvent.setup()
    const { container } = render(
      <RudiTooltipTrigger delay={0}>
        <RudiButton>Save</RudiButton>
        <RudiTooltip>Hi</RudiTooltip>
      </RudiTooltipTrigger>,
    )
    container.querySelector('.rudi-tooltip-trigger')!.getBoundingClientRect = () =>
      new DOMRect(0, 36, 400, 40)
    await user.hover(document.body) // React Aria ignores a hover that follows a key press.
    await user.hover(screen.getByRole('button'))
    screen.getByRole('tooltip').getBoundingClientRect = () => new DOMRect(180, 0, 40, 30)
    fireEvent.pointerMove(document.body, { clientX, clientY })
    expect(screen.queryAllByRole('tooltip')).toHaveLength(isOpen ? 1 : 0)
  })

  it('closes when the pointer leaves the window', async () => {
    const user = userEvent.setup()
    render(
      <RudiTooltipTrigger delay={0}>
        <RudiButton>Save</RudiButton>
        <RudiTooltip>Hi</RudiTooltip>
      </RudiTooltipTrigger>,
    )
    await user.hover(document.body) // React Aria ignores a hover that follows a key press.
    await user.hover(screen.getByRole('button'))
    expect(screen.getByRole('tooltip')).toBeInTheDocument()
    act(() => {
      document.documentElement.dispatchEvent(new PointerEvent('pointerleave'))
    })
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
  })
})
