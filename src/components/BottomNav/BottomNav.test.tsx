import { createRef } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { describe, it, expect, vi } from 'vitest'
import { RudiAppShell } from '@/components/AppShell/AppShell'
import { RudiNavItem } from '@/components/NavItem/NavItem'
import { RudiBottomNav } from './BottomNav'

const items = (
  <>
    <RudiNavItem label="Home" icon="lucide:home" href="/" isActive />
    <RudiNavItem label="Search" icon="lucide:search" href="/search" />
  </>
)

describe('BottomNav', () => {
  it('renders a labelled nav landmark with its items, and forwards its ref', () => {
    const ref = createRef<HTMLElement>()
    render(
      <RudiBottomNav ref={ref} label="Main" className="mine">
        {items}
      </RudiBottomNav>,
    )
    const nav = screen.getByRole('navigation', { name: 'Main' })
    expect(ref.current).toBe(nav)
    expect(nav).toHaveClass('rudi-bottom-nav', 'mine')
    expect(nav).toContainElement(screen.getByRole('link', { name: 'Home' }))
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page')
  })

  it('stacks the items it holds and no others', () => {
    render(
      <>
        <RudiNavItem label="Elsewhere" href="/elsewhere" />
        <RudiBottomNav label="Main">{items}</RudiBottomNav>
      </>,
    )
    expect(screen.getByRole('link', { name: 'Home' })).toHaveClass('rudi-nav-item--stacked')
    expect(screen.getByRole('link', { name: 'Elsewhere' })).not.toHaveClass('rudi-nav-item--stacked')
  })

  it('activates items with the pointer and the keyboard', async () => {
    const user = userEvent.setup()
    const onPress = vi.fn()
    render(
      <RudiBottomNav label="Main">
        <RudiNavItem label="Add" icon="lucide:plus" onPress={onPress} />
      </RudiBottomNav>,
    )
    await user.click(screen.getByRole('button', { name: 'Add' }))
    await user.keyboard('{Enter}')
    expect(onPress).toHaveBeenCalledTimes(2)
  })

  it('reserves its own space outside a shell and leaves it to the shell inside one', () => {
    const { container, rerender } = render(<RudiBottomNav label="Main">{items}</RudiBottomNav>)
    expect(container.querySelector('.rudi-bottom-nav-spacer')).toBeInTheDocument()
    rerender(
      <RudiAppShell>
        <RudiBottomNav label="Main">{items}</RudiBottomNav>
      </RudiAppShell>,
    )
    expect(container.querySelector('.rudi-bottom-nav-spacer')).toBeNull()
  })

  it('keeps items in a rail sidebar and in the bar apart', () => {
    render(
      <RudiAppShell defaultSidebarMode="rail" compactNav="hidden">
        <RudiAppShell.Sidebar>
          <RudiNavItem label="Docs" href="/docs" />
        </RudiAppShell.Sidebar>
        <RudiBottomNav label="Main">
          <RudiNavItem label="Help" href="/help" />
        </RudiBottomNav>
      </RudiAppShell>,
    )
    expect(screen.getByRole('link', { name: 'Docs' })).not.toHaveClass('rudi-nav-item--stacked')
    expect(screen.getByRole('link', { name: 'Help' }).querySelector('.rudi-nav-item__initial')).toBeNull()
  })

  it('has no accessibility violations', async () => {
    const { container } = render(<RudiBottomNav label="Main">{items}</RudiBottomNav>)
    expect(await axe(container)).toHaveNoViolations()
  })
})
