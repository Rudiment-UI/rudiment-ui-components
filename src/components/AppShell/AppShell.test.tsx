import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { describe, it, expect, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { RudiAppShell } from './AppShell'

function Shell() {
  return (
    <RudiAppShell>
      <RudiAppShell.Sidebar aria-label="Primary">
        <nav aria-label="Main">Nav</nav>
      </RudiAppShell.Sidebar>
      <RudiAppShell.Content>
        <header>
          <RudiAppShell.MenuButton />
        </header>
        <RudiAppShell.Main>
          <h1>Page</h1>
        </RudiAppShell.Main>
      </RudiAppShell.Content>
    </RudiAppShell>
  )
}

describe('AppShell', () => {
  it('renders the base class on the root', () => {
    const { container } = render(<Shell />)
    expect(container.firstChild).toHaveClass('rudi-app-shell')
  })

  it('renders sidebar as an aside landmark with a label', () => {
    render(<Shell />)
    const aside = screen.getByRole('complementary', { name: 'Primary' })
    expect(aside).toHaveClass('rudi-app-shell__sidebar')
  })

  it('renders a main landmark with a centered inner wrapper', () => {
    const { container } = render(<Shell />)
    const main = screen.getByRole('main')
    expect(main).toHaveClass('rudi-app-shell__main')
    expect(
      container.querySelector('.rudi-app-shell__main-inner'),
    ).toBeInTheDocument()
  })

  it('toggles the drawer-open class when the menu button is pressed', async () => {
    const user = userEvent.setup()
    const { container } = render(<Shell />)
    const root = container.firstChild as HTMLElement
    expect(root).not.toHaveClass('rudi-app-shell--sidebar-open')

    await user.click(screen.getByRole('button', { name: 'Open navigation' }))
    expect(root).toHaveClass('rudi-app-shell--sidebar-open')
  })

  it('closes the drawer when the backdrop is pressed', async () => {
    const user = userEvent.setup()
    const { container } = render(<Shell />)
    const root = container.firstChild as HTMLElement

    await user.click(screen.getByRole('button', { name: 'Open navigation' }))
    expect(root).toHaveClass('rudi-app-shell--sidebar-open')

    await user.click(screen.getByRole('button', { name: 'Close navigation' }))
    expect(root).not.toHaveClass('rudi-app-shell--sidebar-open')
  })

  it('exposes the drawer state on the menu button', async () => {
    const user = userEvent.setup()
    render(<Shell />)
    const button = screen.getByRole('button', { name: 'Open navigation' })
    const sidebar = screen.getByRole('complementary')
    expect(button).toHaveAttribute('aria-expanded', 'false')
    expect(button).toHaveAttribute('aria-controls', sidebar.id)
    await user.click(button)
    expect(button).toHaveAttribute('aria-expanded', 'true')
  })

  it('closes the drawer on Escape and returns focus to the menu button', async () => {
    const user = userEvent.setup()
    const { container } = render(<Shell />)
    const root = container.firstChild as HTMLElement
    const button = screen.getByRole('button', { name: 'Open navigation' })
    await user.click(button)
    await user.tab()
    await user.keyboard('{Escape}')
    expect(root).not.toHaveClass('rudi-app-shell--sidebar-open')
    expect(button).toHaveFocus()
  })

  it('supports a controlled open state', () => {
    const { container } = render(
      <RudiAppShell isSidebarOpen>
        <RudiAppShell.Sidebar>Nav</RudiAppShell.Sidebar>
        <RudiAppShell.Content>
          <RudiAppShell.Main>Content</RudiAppShell.Main>
        </RudiAppShell.Content>
      </RudiAppShell>,
    )
    expect(container.firstChild).toHaveClass('rudi-app-shell--sidebar-open')
  })

  it('applies a custom sidebar width as a CSS variable', () => {
    render(
      <RudiAppShell>
        <RudiAppShell.Sidebar aria-label="Nav" width="18rem">
          Nav
        </RudiAppShell.Sidebar>
        <RudiAppShell.Content>
          <RudiAppShell.Main>Content</RudiAppShell.Main>
        </RudiAppShell.Content>
      </RudiAppShell>,
    )
    const aside = screen.getByRole('complementary', { name: 'Nav' })
    expect(aside.style.getPropertyValue('--sidebar-width')).toBe('18rem')
  })

  it('merges custom class names on subcomponents', () => {
    const { container } = render(
      <RudiAppShell className="my-shell">
        <RudiAppShell.Sidebar className="my-side">Nav</RudiAppShell.Sidebar>
        <RudiAppShell.Content className="my-content">
          <RudiAppShell.Main className="my-main">Content</RudiAppShell.Main>
        </RudiAppShell.Content>
      </RudiAppShell>,
    )
    expect(container.querySelector('.rudi-app-shell')).toHaveClass('my-shell')
    expect(container.querySelector('.rudi-app-shell__sidebar')).toHaveClass(
      'my-side',
    )
    expect(container.querySelector('.rudi-app-shell__content')).toHaveClass(
      'my-content',
    )
    expect(container.querySelector('.rudi-app-shell__main')).toHaveClass(
      'my-main',
    )
  })

  it('throws when a subcomponent is used outside the shell', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<RudiAppShell.MenuButton />)).toThrow(
      /inside <RudiAppShell>/,
    )
    spy.mockRestore()
  })

  it('has no accessibility violations', async () => {
    const { container } = render(<Shell />)
    expect(await axe(container)).toHaveNoViolations()
  })

  describe('skip link', () => {
    it('is the first tab stop and focuses main when activated', async () => {
      const user = userEvent.setup()
      render(<Shell />)
      await user.tab()
      const link = screen.getByRole('link', { name: 'Skip to content' })
      expect(link).toHaveFocus()
      await user.keyboard('{Enter}')
      const main = screen.getByRole('main')
      expect(main).toHaveFocus()
      expect(main).toHaveAttribute('tabindex', '-1')
      expect(link.getAttribute('href')).toBe(`#${main.id}`)
    })

    it('takes a custom label and can be omitted', () => {
      const { rerender } = render(
        <RudiAppShell skipLinkLabel="Jump to page">
          <RudiAppShell.Main>x</RudiAppShell.Main>
        </RudiAppShell>,
      )
      expect(screen.getByRole('link', { name: 'Jump to page' })).toBeInTheDocument()
      rerender(
        <RudiAppShell skipLinkLabel={false}>
          <RudiAppShell.Main>x</RudiAppShell.Main>
        </RudiAppShell>,
      )
      expect(screen.queryByRole('link')).not.toBeInTheDocument()
    })
  })
})

describe('RudiAppShell drawer breakpoint', () => {
  // Media queries can't read custom properties, so app-shell.css repeats the value.
  it('matches the lg breakpoint token', () => {
    const tokens = JSON.parse(readFileSync('tokens/responsive.json', 'utf8'))
    const css = readFileSync('src/components/AppShell/app-shell.css', 'utf8')
    expect(css).toContain(`@media (width < ${tokens.breakpoint.lg.$value})`)
  })
})
