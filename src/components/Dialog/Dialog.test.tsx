import { act, render, screen } from '@testing-library/react'
import { axe } from 'vitest-axe'
import { describe, it, expect, vi } from 'vitest'
import { lazy, Suspense, useState } from 'react'
import { renderToString } from 'react-dom/server'
import userEvent from '@testing-library/user-event'
import { RudiDialog, RudiDialogFooter } from './Dialog'

describe('Dialog', () => {
  it('renders nothing when isOpen is false', () => {
    const { container } = render(
      <RudiDialog isOpen={false} onClose={() => {}} title="Confirm">
        Content
      </RudiDialog>,
    )
    expect(container.firstChild).toBeNull()
  })

  it('renders the dialog when isOpen is true', () => {
    render(
      <RudiDialog isOpen onClose={() => {}} title="Confirm">
        Content
      </RudiDialog>,
    )
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('renders the title', () => {
    render(
      <RudiDialog isOpen onClose={() => {}} title="Confirm action">
        Content
      </RudiDialog>,
    )
    expect(screen.getByText('Confirm action')).toBeInTheDocument()
  })

  it('applies the base class to the dialog', () => {
    render(
      <RudiDialog isOpen onClose={() => {}} title="Confirm">
        Content
      </RudiDialog>,
    )
    expect(screen.getByRole('dialog')).toHaveClass('rudi-dialog')
  })

  it('applies the md size class by default', () => {
    render(
      <RudiDialog isOpen onClose={() => {}} title="Confirm">
        Content
      </RudiDialog>,
    )
    expect(screen.getByRole('dialog')).toHaveClass('rudi-dialog--md')
  })

  it('applies the specified size class', () => {
    render(
      <RudiDialog isOpen onClose={() => {}} title="Confirm" size="lg">
        Content
      </RudiDialog>,
    )
    expect(screen.getByRole('dialog')).toHaveClass('rudi-dialog--lg')
  })

  it('renders the title with the title class', () => {
    render(
      <RudiDialog isOpen onClose={() => {}} title="Confirm">
        Content
      </RudiDialog>,
    )
    expect(screen.getByText('Confirm')).toHaveClass('rudi-dialog__title')
  })

  it('renders the body wrapper', () => {
    const { container } = render(
      <RudiDialog isOpen onClose={() => {}} title="Confirm">
        Body text
      </RudiDialog>,
    )
    expect(
      document.body.querySelector('.rudi-dialog__body'),
    ).toBeInTheDocument()
  })

  it('renders children in the body', () => {
    render(
      <RudiDialog isOpen onClose={() => {}} title="Confirm">
        Body text
      </RudiDialog>,
    )
    expect(screen.getByText('Body text')).toBeInTheDocument()
  })

  it('merges a custom className', () => {
    render(
      <RudiDialog isOpen onClose={() => {}} title="Confirm" className="my-dialog">
        Content
      </RudiDialog>,
    )
    expect(screen.getByRole('dialog')).toHaveClass('rudi-dialog')
    expect(screen.getByRole('dialog')).toHaveClass('my-dialog')
  })

  it('has no accessibility violations', async () => {
    const { container } = render(
      <RudiDialog isOpen onClose={() => {}} title="Confirm">
        Content
      </RudiDialog>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
  it('is labelled by its title when rendered open', () => {
    render(
      <RudiDialog isOpen onClose={() => {}} title="Assign tracker">
        <p>Body</p>
      </RudiDialog>,
    )
    expect(
      screen.getByRole('dialog', { name: 'Assign tracker' }),
    ).toBeInTheDocument()
  })

  it('is labelled by its title when opened after mount', async () => {
    function Harness() {
      const [isOpen, setOpen] = useState(false)
      return (
        <>
          <button onClick={() => setOpen(true)}>Open</button>
          <RudiDialog isOpen={isOpen} onClose={() => setOpen(false)} title="Assign tracker">
            <p>Body</p>
          </RudiDialog>
        </>
      )
    }
    render(<Harness />)
    await userEvent.click(screen.getByRole('button', { name: 'Open' }))
    expect(
      screen.getByRole('dialog', { name: 'Assign tracker' }),
    ).toBeInTheDocument()
  })

  it('closes on Escape when dismissable', async () => {
    function Harness() {
      const [isOpen, setOpen] = useState(true)
      return (
        <RudiDialog isOpen={isOpen} onClose={() => setOpen(false)} title="Assign tracker">
          <button>Inside</button>
        </RudiDialog>
      )
    }
    render(<Harness />)
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
  it('renders RudiDialog.Footer actions after the body', () => {
    render(
      <RudiDialog isOpen onClose={() => {}} title="Remove shipment">
        <p>Body text</p>
        <RudiDialog.Footer>
          <button>Cancel</button>
        </RudiDialog.Footer>
      </RudiDialog>,
    )
    const footer = screen.getByRole('button', { name: 'Cancel' }).parentElement!
    expect(footer).toHaveClass('rudi-dialog__footer')
    expect(screen.getByText('Body text').closest('.rudi-dialog__body')).not.toContainElement(footer)
  })

  // What a Server Component sends for a client child: its type is a lazy reference.
  it('keeps the footer out of the scrolling body when its type is a lazy reference', async () => {
    const asLazy = (type: typeof RudiDialogFooter) => lazy(() => Promise.resolve({ default: type }))
    const Footer = asLazy(RudiDialogFooter)
    const Other = asLazy(({ children }) => <p>{children}</p>)
    await act(async () => {
      render(
        <Suspense>
          <RudiDialog isOpen onClose={() => {}} title="Edit">
            <Other>Body text</Other>
            <Footer>Actions</Footer>
          </RudiDialog>
        </Suspense>,
      )
    })
    const footer = screen.getByText('Actions')
    expect(footer).toHaveClass('rudi-dialog__footer')
    expect(footer.parentElement).toBe(screen.getByRole('dialog', { name: 'Edit' }))
    expect(screen.getByText('Body text').parentElement).toHaveClass('rudi-dialog__body')
  })

  it('leaves a footer that is not a direct child in place, so it stays in its form', () => {
    render(
      <RudiDialog isOpen onClose={() => {}} title="Edit">
        <form>
          <RudiDialog.Footer>Actions</RudiDialog.Footer>
        </form>
      </RudiDialog>,
    )
    expect(screen.getByText('Actions').closest('form')).not.toBeNull()
  })

  it('is named by its title when it is open in the server-rendered page', async () => {
    const ui = (
      <RudiDialog isOpen onClose={() => {}} title="Edit">
        <RudiDialog.Footer>Actions</RudiDialog.Footer>
      </RudiDialog>
    )
    const container = document.createElement('div')
    document.body.append(container)
    container.innerHTML = renderToString(ui)
    expect(container).toBeEmptyDOMElement()
    const onRecoverableError = vi.fn()
    render(ui, { container, hydrate: true, onRecoverableError })
    expect(await screen.findByRole('dialog')).toHaveAccessibleName('Edit')
    expect(onRecoverableError).not.toHaveBeenCalled()
  })

  it('has a close button when dismissable', async () => {
    function Harness() {
      const [isOpen, setOpen] = useState(true)
      return (
        <RudiDialog isOpen={isOpen} onClose={() => setOpen(false)} title="Assign tracker">
          <p>Body</p>
        </RudiDialog>
      )
    }
    render(<Harness />)
    await userEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('stays open on Escape when not dismissable', async () => {
    const onClose = vi.fn()
    render(
      <RudiDialog isOpen onClose={onClose} title="Saving" isDismissable={false}>
        <button>Inside</button>
      </RudiDialog>,
    )
    await userEvent.keyboard('{Escape}')
    expect(onClose).not.toHaveBeenCalled()
  })

  it('has no close button when not dismissable', () => {
    render(
      <RudiDialog isOpen onClose={() => {}} title="Saving" isDismissable={false}>
        <p>Body</p>
      </RudiDialog>,
    )
    expect(screen.queryByRole('button', { name: 'Close' })).not.toBeInTheDocument()
  })

  it('uses closeLabel for the close button', async () => {
    const { baseElement } = render(
      <RudiDialog isOpen onClose={() => {}} title="Confirm" closeLabel="Fermer">
        Content
      </RudiDialog>,
    )
    expect(screen.getByRole('button', { name: 'Fermer' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Close' })).not.toBeInTheDocument()
    expect(await axe(baseElement)).toHaveNoViolations()
  })

  describe('header icon and actions', () => {
    it('renders the default header unchanged without icon or headerActions', () => {
      render(
        <RudiDialog isOpen onClose={() => {}} title="Plain">
          Body
        </RudiDialog>,
      )
      const header = screen.getByRole('dialog').querySelector('.rudi-dialog__header')!
      expect(header.querySelector('.rudi-dialog__heading')).toBeNull()
      expect(header.querySelector('.rudi-dialog__actions')).toBeNull()
      expect(header.children).toHaveLength(2)
    })

    it('shows an Iconify icon above the title, hidden from assistive technology', () => {
      render(
        <RudiDialog isOpen onClose={() => {}} title="Delete note" icon="lucide:trash-2">
          Body
        </RudiDialog>,
      )
      const dialog = screen.getByRole('dialog', { name: 'Delete note' })
      const heading = dialog.querySelector('.rudi-dialog__heading')!
      expect(heading.firstElementChild).toHaveClass('rudi-dialog__icon')
      expect(heading.firstElementChild).toHaveAttribute('aria-hidden', 'true')
      expect(heading.lastElementChild?.tagName).toBe('H2')
    })

    it('renders headerActions before the close button, and they are tabbable', async () => {
      const user = userEvent.setup()
      render(
        <RudiDialog
          isOpen
          onClose={() => {}}
          title="Edit"
          headerActions={<button>Help</button>}
        >
          <button>Body control</button>
        </RudiDialog>,
      )
      const actions = screen.getByRole('dialog').querySelector('.rudi-dialog__actions')!
      expect([...actions.querySelectorAll('button')].map((b) => b.textContent || b.getAttribute('aria-label'))).toEqual(['Help', 'Close'])
      expect(screen.getByRole('button', { name: 'Help' })).toHaveFocus()
      await user.tab()
      expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus()
      await user.tab()
      expect(screen.getByRole('button', { name: 'Body control' })).toHaveFocus()
    })

    it('shows headerActions without a close button when not dismissable', () => {
      render(
        <RudiDialog
          isOpen
          onClose={() => {}}
          title="Required"
          isDismissable={false}
          headerActions={<button>Help</button>}
        >
          Body
        </RudiDialog>,
      )
      expect(screen.getByRole('button', { name: 'Help' })).toBeInTheDocument()
      expect(screen.queryByRole('button', { name: 'Close' })).toBeNull()
    })

    it('has no axe violations with an icon and actions', async () => {
      const { baseElement } = render(
        <RudiDialog
          isOpen
          onClose={() => {}}
          title="Edit"
          icon="lucide:info"
          headerActions={<button aria-label="Help">?</button>}
        >
          Body
        </RudiDialog>,
      )
      expect(await axe(baseElement)).toHaveNoViolations()
    })
  })
})
