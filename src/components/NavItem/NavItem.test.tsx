import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { RudiNavItem, type RudiNavItemProps } from './NavItem'
import { NavItemContext } from './NavItemContext'
import { RudiButton } from '../Button/Button'
import { RudiTooltip, RudiTooltipTrigger } from '../Tooltip/Tooltip'

vi.mock('@iconify/react', () => ({
  addCollection: vi.fn(),
  getIcon: () => null,
  Icon: (props: Record<string, unknown>) => (
    <svg data-testid="iconify-icon" data-icon={props.icon} />
  ),
}))

describe('NavItem', () => {
  it('renders label text', () => {
    render(<RudiNavItem label="Dashboard" />)
    expect(screen.getByText('Dashboard')).toBeInTheDocument()
  })

  it('renders as <a> when href is provided', () => {
    render(<RudiNavItem label="Settings" href="/settings" />)
    expect(screen.getByRole('link', { name: 'Settings' })).toBeInTheDocument()
  })

  it('renders as <button> when no href', () => {
    render(<RudiNavItem label="Dashboard" />)
    expect(screen.getByRole('button', { name: 'Dashboard' })).toBeInTheDocument()
  })

  it('calls onPress when clicked', async () => {
    const onPress = vi.fn()
    render(<RudiNavItem label="Dashboard" onPress={onPress} />)
    await userEvent.click(screen.getByRole('button', { name: 'Dashboard' }))
    expect(onPress).toHaveBeenCalledOnce()
  })

  it('renders Icon when icon prop is provided', () => {
    render(<RudiNavItem label="Dashboard" icon="lucide:home" />)
    expect(screen.getByTestId('iconify-icon')).toBeInTheDocument()
  })

  it('does not render icon element when icon is not provided', () => {
    render(<RudiNavItem label="Dashboard" />)
    expect(screen.queryByTestId('iconify-icon')).not.toBeInTheDocument()
  })

  it('renders badge slot', () => {
    render(<RudiNavItem label="Messages" badge={<span>5</span>} />)
    expect(screen.getByText('5')).toBeInTheDocument()
  })

  it('applies active class when isActive is true', () => {
    const { container } = render(<RudiNavItem label="Dashboard" isActive />)
    expect(container.firstChild).toHaveClass('rudi-nav-item--active')
  })

  it('does not apply active class when isActive is false', () => {
    const { container } = render(<RudiNavItem label="Dashboard" />)
    expect(container.firstChild).not.toHaveClass('rudi-nav-item--active')
  })

  it('sets disabled attribute on button when isDisabled is true', () => {
    render(<RudiNavItem label="Dashboard" isDisabled />)
    expect(screen.getByRole('button', { name: 'Dashboard' })).toBeDisabled()
  })

  it('sets aria-disabled on link when isDisabled is true', () => {
    render(<RudiNavItem label="Settings" href="/settings" isDisabled />)
    expect(screen.getByRole('link', { name: 'Settings' })).toHaveAttribute(
      'aria-disabled',
      'true',
    )
  })

  it('merges custom className', () => {
    const { container } = render(
      <RudiNavItem label="Dashboard" className="my-nav" />,
    )
    expect(container.firstChild).toHaveClass('rudi-nav-item')
    expect(container.firstChild).toHaveClass('my-nav')
  })

  it('has no accessibility violations as a link', async () => {
    const { container } = render(
      <nav>
        <RudiNavItem label="Settings" href="/settings" />
      </nav>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  it('has no accessibility violations as a button', async () => {
    const { container } = render(<RudiNavItem label="Dashboard" />)
    expect(await axe(container)).toHaveNoViolations()
  })
  it('marks the active link as the current page', () => {
    render(
      <>
        <RudiNavItem label="Home" href="/" isActive />
        <RudiNavItem label="Other" href="/other" />
      </>,
    )
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Other' })).not.toHaveAttribute('aria-current')
  })

  it('marks an active button item as current', () => {
    render(<RudiNavItem label="Inbox" isActive />)
    expect(screen.getByRole('button', { name: 'Inbox' })).toHaveAttribute('aria-current', 'true')
  })

  it('activates a link with Enter but not Space, like a native link', async () => {
    const user = userEvent.setup()
    const onPress = vi.fn()
    render(<RudiNavItem label="Home" href="#home" onPress={onPress} />)
    await user.tab()
    expect(screen.getByRole('link', { name: 'Home' })).toHaveFocus()
    await user.keyboard(' ')
    expect(onPress).not.toHaveBeenCalled()
    await user.keyboard('{Enter}')
    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it('activates a button with Space and Enter', async () => {
    const user = userEvent.setup()
    const onPress = vi.fn()
    render(<RudiNavItem label="Log out" onPress={onPress} />)
    await user.tab()
    expect(screen.getByRole('button', { name: 'Log out' })).toHaveFocus()
    await user.keyboard(' ')
    expect(onPress).toHaveBeenCalledTimes(1)
    await user.keyboard('{Enter}')
    expect(onPress).toHaveBeenCalledTimes(2)
  })
})

describe('NavItem rail tooltip', () => {
  // Stands in for the container query in nav-item.css, which jsdom doesn't evaluate. Real hit testing,
  // the popover's position and clicks on what it covers need a browser.
  const Rail = ({ isRail = true, ...props }: Partial<RudiNavItemProps> & { isRail?: boolean }) => (
    <NavItemContext.Provider value={{ placement: 'sidebar', isRail }}>
      <style>{'.rudi-nav-item__label { position: absolute }'}</style>
      <RudiNavItem label="Home" icon="lucide:home" {...props} />
    </NavItemContext.Provider>
  )
  const tooltip = () => screen.queryByRole('tooltip')

  // jsdom matches :focus-visible on the first Tab only. Every focus in these tests is by keyboard.
  const matches = Element.prototype.matches
  beforeEach(() => {
    vi.spyOn(Element.prototype, 'matches').mockImplementation(function (this: Element, selector) {
      return matches.call(this, selector === ':focus-visible' ? ':focus' : selector)
    })
  })
  afterEach(() => vi.restoreAllMocks())

  it.each([['button', {}], ['link', { href: '#home' }]])(
    'on a %s, stays open on focus while the pointer passes over or another key is pressed, until blur',
    async (role, props) => {
      const user = userEvent.setup()
      render(<Rail {...props} badge={<b>3</b>} />)
      await user.tab()
      expect(tooltip()).toHaveTextContent('Home3')
      await user.hover(screen.getByRole(role))
      await user.unhover(screen.getByRole(role))
      await user.keyboard('{Control}{Shift}')
      // Longer than the close delay.
      await act(() => new Promise((resolve) => setTimeout(resolve, 150)))
      expect(tooltip()).toBeInTheDocument()
      await user.tab()
      expect(tooltip()).not.toBeInTheDocument()
    },
  )

  it.each(['{Enter}', ' ', '{Escape}'])('closes on "%s"', async (key) => {
    const user = userEvent.setup()
    render(<Rail />)
    await user.tab()
    expect(tooltip()).toBeInTheDocument()
    await user.keyboard(key)
    expect(tooltip()).not.toBeInTheDocument()
  })

  it('lets clicks through to what is under the tooltip', async () => {
    const user = userEvent.setup()
    render(
      <>
        <style>{readFileSync('src/components/NavItem/nav-item.css', 'utf8')}</style>
        <Rail />
      </>,
    )
    await user.tab()
    expect(tooltip()).toHaveStyle({ pointerEvents: 'none' })
  })

  // Boxes are stubbed: a 40px item with a 20px-high tooltip 8px beside it.
  it.each([
    ['right', 'in the gap', 104, 120, true],
    ['right', 'on a diagonal from the corner of the item', 102, 106, true],
    ['right', 'over the tooltip', 150, 120, true],
    ['right', 'above the path', 107, 95, false],
    ['right', 'under the tooltip', 150, 135, false],
    ['right', 'past the end of the tooltip', 200, 120, false],
    ['left', 'in the gap', 56, 120, true],
    ['left', 'on a diagonal from the corner of the item', 58, 106, true],
    ['left', 'over the tooltip', 10, 120, true],
    ['left', 'above the path', 53, 95, false],
    ['left', 'under the tooltip', 10, 135, false],
  ])('with the tooltip on the %s and the pointer %s (%i, %i), open is %s', async (side, _where, clientX, clientY, isOpen) => {
    const user = userEvent.setup()
    render(<Rail />)
    const item = screen.getByRole('button')
    item.getBoundingClientRect = () => new DOMRect(60, 100, 40, 40)
    await user.hover(document.body) // React Aria ignores a hover that follows a key press.
    await user.hover(item)
    const bubble = await screen.findByRole('tooltip')
    bubble.getBoundingClientRect = () => new DOMRect(side === 'right' ? 108 : -28, 110, 80, 20)
    fireEvent.pointerMove(document.body, { clientX, clientY })
    await act(() => new Promise((resolve) => setTimeout(resolve, 150)))
    expect(screen.queryAllByRole('tooltip')).toHaveLength(isOpen ? 1 : 0)
  })

  // At the bottom of the window the tooltip is pushed up until it clears the item on both axes.
  it.each([
    ['on the way to the tooltip', 105, 98, true],
    ['over the tooltip', 150, 80, true],
    ['on the page', 400, 300, false],
  ])('with the tooltip above and beside the item and the pointer %s (%i, %i), open is %s', async (_where, clientX, clientY, isOpen) => {
    const user = userEvent.setup()
    render(<Rail />)
    const item = screen.getByRole('button')
    item.getBoundingClientRect = () => new DOMRect(60, 100, 40, 40)
    await user.hover(document.body) // React Aria ignores a hover that follows a key press.
    await user.hover(item)
    const bubble = await screen.findByRole('tooltip')
    bubble.getBoundingClientRect = () => new DOMRect(108, 70, 80, 20)
    fireEvent.pointerMove(document.body, { clientX, clientY })
    await act(() => new Promise((resolve) => setTimeout(resolve, 150)))
    expect(screen.queryAllByRole('tooltip')).toHaveLength(isOpen ? 1 : 0)
  })

  it('does not come back when the sidebar expands and collapses again', async () => {
    const user = userEvent.setup()
    const { rerender } = render(<Rail />)
    await user.tab()
    expect(tooltip()).toBeInTheDocument()
    rerender(<Rail isRail={false} />)
    expect(tooltip()).not.toBeInTheDocument()
    await user.tab()
    rerender(<Rail />)
    expect(tooltip()).not.toBeInTheDocument()
  })

  // Boxes are stubbed: a 100px-tall sidebar, and an item that the scroll moves.
  describe('when the sidebar scrolls', () => {
    const scrollTo = (itemTop: number) => {
      const sidebar = screen.getByRole('complementary')
      sidebar.getBoundingClientRect = () => new DOMRect(0, 0, 60, 100)
      screen.getByRole('button').getBoundingClientRect = () => new DOMRect(0, itemTop, 40, 40)
      fireEvent.scroll(sidebar)
    }

    it('keeps a tooltip opened by focus, hidden while the item is out of view', async () => {
      const user = userEvent.setup()
      render(<aside><Rail /></aside>)
      await user.tab()
      scrollTo(50)
      expect(tooltip()).toBeVisible()
      scrollTo(120)
      expect(screen.getByRole('tooltip', { hidden: true })).not.toBeVisible()
      scrollTo(50)
      expect(tooltip()).toBeVisible()
      await user.keyboard('{Escape}')
      scrollTo(40)
      expect(tooltip()).not.toBeInTheDocument()
    })

    it('closes a tooltip opened by hover', async () => {
      const user = userEvent.setup()
      render(<aside><Rail /></aside>)
      await user.hover(document.body) // React Aria ignores a hover that follows a key press.
      await user.hover(screen.getByRole('button'))
      await screen.findByRole('tooltip')
      scrollTo(50)
      expect(tooltip()).not.toBeInTheDocument()
    })
  })

  it('replaces an open RudiTooltip', async () => {
    const user = userEvent.setup()
    render(
      <>
        <RudiTooltipTrigger delay={0}>
          <RudiButton>Save</RudiButton>
          <RudiTooltip>Saves the draft</RudiTooltip>
        </RudiTooltipTrigger>
        <Rail />
      </>,
    )
    await user.tab()
    expect(tooltip()).toHaveTextContent('Saves the draft')
    await user.hover(document.body)
    await user.hover(screen.getByRole('button', { name: 'Home' }))
    expect(await screen.findByText('Home', { selector: '[role="tooltip"]' })).toBeInTheDocument()
    expect(screen.getAllByRole('tooltip')).toHaveLength(1)
  })
})
