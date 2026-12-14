import { useState } from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { describe, it, expect, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { RudiAppShell, type RudiAppShellProps } from './AppShell'
import { RudiNavItem } from '@/components/NavItem/NavItem'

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

describe('RudiAppShell sidebar modes', () => {
  // The stylesheet isn't loaded in jsdom. This stands in for the rail styles in nav-item.css;
  // the real ones are checked in the browser by the stories.
  function RailStyles() {
    return <style>{'.rudi-app-shell--sidebar-rail .rudi-nav-item__label { position: absolute }'}</style>
  }

  function ModeShell({
    inside,
    outside,
    ...props
  }: Omit<RudiAppShellProps, 'children'> & { inside?: React.ReactNode; outside?: React.ReactNode }) {
    return (
      <RudiAppShell {...props}>
        <RudiAppShell.Sidebar>
          <nav aria-label="Main">
            <RudiNavItem label="Home" icon="lucide:home" href="/" badge={<b>3</b>} />
            <RudiNavItem label="website" href="/website" />
          </nav>
          {inside}
        </RudiAppShell.Sidebar>
        <RudiAppShell.Content>
          {outside}
          <RudiAppShell.Main>Page</RudiAppShell.Main>
        </RudiAppShell.Content>
      </RudiAppShell>
    )
  }

  it('is full by default, with no mode class and no rail markup', () => {
    const { container } = render(<ModeShell />)
    expect(container.firstChild).toHaveAttribute(
      'class',
      'rudi-app-shell rudi-app-shell--breakpoint-lg',
    )
    expect(container.querySelector('.rudi-nav-item__initial')).toBeNull()
  })

  it('toggles between full and the rail, and reports the state', async () => {
    const user = userEvent.setup()
    const onSidebarModeChange = vi.fn()
    const { container } = render(
      <ModeShell onSidebarModeChange={onSidebarModeChange} inside={<RudiAppShell.CollapseButton />} />,
    )
    const button = screen.getByRole('button', { name: 'Collapse sidebar' })
    expect(button).toHaveAttribute('aria-expanded', 'true')
    expect(button).toHaveAttribute('aria-controls', screen.getByRole('complementary').id)

    button.focus()
    await user.keyboard('{Enter}')
    expect(container.firstChild).toHaveClass('rudi-app-shell--sidebar-rail')
    expect(onSidebarModeChange).toHaveBeenLastCalledWith('rail')
    // The same element, so focus stays on it.
    expect(button).toHaveAccessibleName('Expand sidebar')
    expect(button).toHaveAttribute('aria-expanded', 'false')
    expect(button).toHaveFocus()

    await user.click(button)
    expect(container.firstChild).not.toHaveClass('rudi-app-shell--sidebar-rail')
    expect(onSidebarModeChange).toHaveBeenLastCalledWith('full')
  })

  it('leaves a controlled mode to the parent', async () => {
    const onSidebarModeChange = vi.fn()
    const { container } = render(
      <ModeShell
        sidebarMode="rail"
        onSidebarModeChange={onSidebarModeChange}
        inside={<RudiAppShell.CollapseButton />}
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Expand sidebar' }))
    expect(onSidebarModeChange).toHaveBeenCalledExactlyOnceWith('full')
    expect(container.firstChild).toHaveClass('rudi-app-shell--sidebar-rail')
  })

  it('takes translated labels', () => {
    const { rerender } = render(
      <ModeShell
        sidebarMode="full"
        inside={<RudiAppShell.CollapseButton collapseLabel="Einklappen" expandLabel="Ausklappen" />}
      />,
    )
    expect(screen.getByRole('button', { name: 'Einklappen' })).toBeInTheDocument()
    rerender(
      <ModeShell
        sidebarMode="rail"
        inside={<RudiAppShell.CollapseButton collapseLabel="Einklappen" expandLabel="Ausklappen" />}
      />,
    )
    expect(screen.getByRole('button', { name: 'Ausklappen' })).toBeInTheDocument()
  })

  it('translates the drawer backdrop', () => {
    render(
      <RudiAppShell>
        <RudiAppShell.Sidebar closeLabel="Schließen">Nav</RudiAppShell.Sidebar>
      </RudiAppShell>,
    )
    expect(screen.getByRole('button', { name: 'Schließen' })).toBeInTheDocument()
  })

  it('shows an item label in a portalled tooltip on focus and closes it on Escape', async () => {
    const user = userEvent.setup()
    render(
      <>
        <RailStyles />
        <ModeShell defaultSidebarMode="rail" />
      </>,
    )
    await user.tab()
    const item = screen.getByRole('link', { name: /^Home/ })
    // jsdom matches :focus-visible on the first Tab only.
    const matches = item.matches.bind(item)
    item.matches = (selector: string) => matches(selector === ':focus-visible' ? ':focus' : selector)
    await user.tab()
    expect(item).toHaveFocus()
    const tooltip = screen.getByRole('tooltip')
    expect(tooltip).toHaveTextContent('Home')
    expect(screen.getByRole('complementary')).not.toContainElement(tooltip)
    // The label is already the name, so the tooltip must not repeat it as a description.
    expect(item).not.toHaveAttribute('aria-describedby')
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('tooltip')).not.toBeInTheDocument())
  })

  it('shows no tooltip while the label is visible', async () => {
    const user = userEvent.setup()
    // Rail mode without the rail styles is what the drawer looks like below the breakpoint.
    const { rerender } = render(<ModeShell sidebarMode="rail" />)
    await user.tab()
    await user.tab()
    expect(screen.getByRole('link', { name: /^Home/ })).toHaveFocus()
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()

    rerender(<ModeShell sidebarMode="full" />)
    expect(screen.getByRole('link', { name: /^Home/ })).toHaveFocus()
    await user.tab()
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
  })

  it('gives an item without an icon its first letter in the rail, outside the accessible name', () => {
    const { container } = render(<ModeShell defaultSidebarMode="rail" />)
    const initials = container.querySelectorAll('.rudi-nav-item__initial')
    expect([...initials].map((el) => el.textContent)).toEqual(['w'])
    expect(screen.getByRole('link', { name: 'website' })).toContainElement(initials[0] as HTMLElement)
  })

  it('marks sidebar slots with the width they are for', () => {
    render(
      <ModeShell
        inside={
          <RudiAppShell.SidebarSlot showIn="rail" className="mine" data-testid="slot">
            A
          </RudiAppShell.SidebarSlot>
        }
      />,
    )
    expect(screen.getByTestId('slot')).toHaveClass('rudi-app-shell__sidebar-slot--rail', 'mine')
  })

  it('moves focus from a hidden sidebar to the collapse button outside it', async () => {
    const user = userEvent.setup()
    render(
      <ModeShell
        inside={<RudiAppShell.CollapseButton collapseTo="hidden" collapseLabel="Hide" />}
        outside={<RudiAppShell.CollapseButton collapseTo="hidden" expandLabel="Show" />}
      />,
    )
    screen.getByRole('button', { name: 'Hide' }).focus()
    await user.keyboard('{Enter}')
    const outside = screen
      .getAllByRole('button', { expanded: false })
      .find((el) => !screen.getByRole('complementary').contains(el) && el.getAttribute('aria-label') === 'Show')
    expect(outside).toHaveFocus()
  })

  it('moves focus to main when nothing outside brings the sidebar back', () => {
    const { rerender } = render(<ModeShell sidebarMode="full" />)
    screen.getByRole('link', { name: 'website' }).focus()
    rerender(<ModeShell sidebarMode="hidden" />)
    expect(screen.getByRole('main')).toHaveFocus()
  })

  it('moves focus into the sidebar when the pressed button unmounts', async () => {
    const user = userEvent.setup()
    function App() {
      const [mode, setMode] = useState<RudiAppShellProps['sidebarMode']>('hidden')
      return (
        <ModeShell
          sidebarMode={mode}
          onSidebarModeChange={setMode}
          inside={<RudiAppShell.CollapseButton collapseTo="hidden" collapseLabel="Hide" />}
          outside={mode === 'hidden' && <RudiAppShell.CollapseButton expandLabel="Show" />}
        />
      )
    }
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'Show' }))
    expect(screen.getByRole('button', { name: 'Hide' })).toHaveFocus()
  })

  it('leaves focus alone when it is outside the sidebar, or in the drawer', () => {
    const { container, rerender } = render(
      <ModeShell sidebarMode="full" outside={<button type="button">Other</button>} />,
    )
    const other = screen.getByRole('button', { name: 'Other' })
    other.focus()
    rerender(<ModeShell sidebarMode="hidden" outside={<button type="button">Other</button>} />)
    expect(other).toHaveFocus()

    rerender(<ModeShell sidebarMode="full" outside={<button type="button">Other</button>} />)
    const sidebar = container.querySelector<HTMLElement>('.rudi-app-shell__sidebar')!
    sidebar.style.position = 'fixed'
    const item = screen.getByRole('link', { name: 'website' })
    item.focus()
    rerender(<ModeShell sidebarMode="hidden" outside={<button type="button">Other</button>} />)
    expect(item).toHaveFocus()
  })

  it('has no accessibility violations as a rail', async () => {
    const { container } = render(
      <ModeShell
        defaultSidebarMode="rail"
        inside={<RudiAppShell.CollapseButton />}
        outside={<RudiAppShell.MenuButton />}
      />,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('RudiAppShell compactNav="hidden"', () => {
  it('has no drawer, backdrop or menu button, and ignores the open state', () => {
    const { container } = render(
      <RudiAppShell compactNav="hidden" defaultSidebarOpen>
        <RudiAppShell.Sidebar>Nav</RudiAppShell.Sidebar>
        <RudiAppShell.Content>
          <RudiAppShell.MenuButton />
          <RudiAppShell.Main>Page</RudiAppShell.Main>
        </RudiAppShell.Content>
      </RudiAppShell>,
    )
    expect(container.firstChild).toHaveClass('rudi-app-shell--compact-nav-hidden')
    expect(container.firstChild).not.toHaveClass('rudi-app-shell--sidebar-open')
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})

describe('RudiAppShell breakpoints', () => {
  // Media queries can't read custom properties or class names, so app-shell.css repeats its
  // responsive rules, with a literal width, for each breakpoint token.
  const tokens = JSON.parse(readFileSync('tokens/responsive.json', 'utf8'))
  const css = readFileSync('src/components/AppShell/app-shell.css', 'utf8')
  const names = Object.keys(tokens.breakpoint)

  /** The rules for one breakpoint: from its comment to the next one, without its name and width. */
  const rulesFor = (name: string) => {
    const start = css.indexOf(`/* ${name} */`)
    const end = css.indexOf('\n}\n', css.indexOf('@media (width >=', start)) + 3
    expect(start).toBeGreaterThan(-1)
    return css.slice(start, end).replaceAll(`breakpoint-${name}`, 'breakpoint').replace(`/* ${name} */`, '')
  }

  it.each(names)('has rules at the %s token width', (name) => {
    const width = tokens.breakpoint[name].$value
    const rules = rulesFor(name)
    expect(rules.match(/@media \(.*\)/g)).toEqual([
      `@media (width < ${width})`,
      `@media (width >= ${width})`,
    ])
    expect(rules).not.toMatch(/breakpoint-/)
  })

  it.each(names)('gives %s the same rules as lg', (name) => {
    const normalize = (n: string) => rulesFor(n).replaceAll(tokens.breakpoint[n].$value, 'WIDTH')
    expect(normalize(name)).toBe(normalize('lg'))
  })

  it.each(['sm', 'md', 'xl'] as const)('sets the class for breakpoint="%s"', (breakpoint) => {
    const { container } = render(<RudiAppShell breakpoint={breakpoint}>x</RudiAppShell>)
    expect(container.firstChild).toHaveClass(`rudi-app-shell--breakpoint-${breakpoint}`)
    expect(container.firstChild).not.toHaveClass('rudi-app-shell--breakpoint-lg')
  })
})
