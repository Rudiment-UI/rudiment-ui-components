import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { describe, it, expect, vi } from 'vitest'
import { useState } from 'react'
import { RudiPopoverTrigger, RudiPopover } from './Popover'
import { RudiButton } from '../Button/Button'
import { RudiIconButton } from '../IconButton/IconButton'

function Basic(props: { onOpenChange?: (o: boolean) => void; defaultOpen?: boolean }) {
  return (
    <RudiPopoverTrigger {...props}>
      <RudiButton>Filters</RudiButton>
      <RudiPopover title="Filter list">
        {({ close }) => (
          <>
            <input aria-label="Search" />
            <button onClick={close}>Apply</button>
          </>
        )}
      </RudiPopover>
    </RudiPopoverTrigger>
  )
}

describe('Popover', () => {
  it('renders nothing until the trigger is pressed', () => {
    render(<Basic />)
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('opens from a RudiButton and names the dialog by its title', async () => {
    const user = userEvent.setup()
    render(<Basic />)
    await user.click(screen.getByRole('button', { name: 'Filters' }))
    const dialog = screen.getByRole('dialog', { name: 'Filter list' })
    expect(dialog).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Filter list' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Filters', hidden: true })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
  })

  it('opens from a RudiIconButton with aria-label as the name', async () => {
    const user = userEvent.setup()
    render(
      <RudiPopoverTrigger>
        <RudiIconButton aria-label="More"><span>+</span></RudiIconButton>
        <RudiPopover aria-label="More options">Content</RudiPopover>
      </RudiPopoverTrigger>,
    )
    await user.click(screen.getByRole('button', { name: 'More' }))
    expect(screen.getByRole('dialog', { name: 'More options' })).toBeInTheDocument()
    expect(screen.queryByRole('heading')).toBeNull()
  })

  it('opens from the keyboard and moves focus into the panel', async () => {
    const user = userEvent.setup()
    render(<Basic />)
    await user.tab()
    await user.keyboard('{Enter}')
    expect(screen.getByRole('dialog').contains(document.activeElement)).toBe(true)
  })

  it('closes on Escape and returns focus to the trigger', async () => {
    const user = userEvent.setup()
    render(<Basic />)
    const trigger = screen.getByRole('button', { name: 'Filters' })
    await user.click(trigger)
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
    await waitFor(() => expect(trigger).toHaveFocus())
  })

  it('closes on an outside press', async () => {
    const user = userEvent.setup()
    render(
      <>
        <Basic />
        <button>Elsewhere</button>
      </>,
    )
    await user.click(screen.getByRole('button', { name: 'Filters' }))
    await user.click(document.body)
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('passes close to a children function', async () => {
    const user = userEvent.setup()
    render(<Basic />)
    await user.click(screen.getByRole('button', { name: 'Filters' }))
    await user.click(screen.getByRole('button', { name: 'Apply' }))
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('reports open changes and supports defaultOpen', async () => {
    const onOpenChange = vi.fn()
    const user = userEvent.setup()
    render(<Basic defaultOpen onOpenChange={onOpenChange} />)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('can be controlled', async () => {
    const user = userEvent.setup()
    function Controlled() {
      const [open, setOpen] = useState(false)
      return (
        <>
          <button onClick={() => setOpen(true)}>Outside open</button>
          <RudiPopoverTrigger isOpen={open} onOpenChange={setOpen}>
            <RudiButton>Trigger</RudiButton>
            <RudiPopover title="Controlled">Body</RudiPopover>
          </RudiPopoverTrigger>
        </>
      )
    }
    render(<Controlled />)
    await user.click(screen.getByRole('button', { name: 'Outside open' }))
    expect(screen.getByRole('dialog', { name: 'Controlled' })).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('applies padding, width and className', () => {
    render(
      <RudiPopoverTrigger defaultOpen>
        <RudiButton>T</RudiButton>
        <RudiPopover aria-label="x" padding="lg" width={300} className="extra">
          Body
        </RudiPopover>
      </RudiPopoverTrigger>,
    )
    const panel = screen.getByRole('dialog').closest('.rudi-popover')!
    expect(panel).toHaveClass('rudi-popover--padding-lg', 'rudi-popover--fixed-width', 'extra')
    expect(panel.getAttribute('style')).toContain('--popover-panel-width: 300px')
  })

  it('defaults to md padding and no fixed width', () => {
    render(
      <RudiPopoverTrigger defaultOpen>
        <RudiButton>T</RudiButton>
        <RudiPopover aria-label="x">Body</RudiPopover>
      </RudiPopoverTrigger>,
    )
    const panel = screen.getByRole('dialog').closest('.rudi-popover')!
    expect(panel).toHaveClass('rudi-popover--padding-md')
    expect(panel).not.toHaveClass('rudi-popover--fixed-width')
  })

  it('requires a name at the type level', () => {
    // @ts-expect-error neither title nor aria-label
    const element = <RudiPopover>Body</RudiPopover>
    expect(element).toBeTruthy()
  })

  it('has no axe violations when open', async () => {
    const { baseElement } = render(<Basic defaultOpen />)
    expect(await axe(baseElement)).toHaveNoViolations()
  })
})
