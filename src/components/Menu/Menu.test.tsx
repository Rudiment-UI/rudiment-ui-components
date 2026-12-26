import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { describe, it, expect, vi } from 'vitest'
import { RudiMenuTrigger } from './MenuTrigger'
import { RudiMenu } from './Menu'
import { RudiMenuItem } from './MenuItem'
import { RudiSubmenuTrigger } from './SubmenuTrigger'
import { RudiButton } from '../Button/Button'

function Menu({ header }: { header?: React.ReactNode }) {
  return (
    <RudiMenuTrigger>
      <RudiButton>Account</RudiButton>
      <RudiMenu header={header} aria-label="Account menu">
        <RudiMenuItem id="profile">Profile</RudiMenuItem>
        <RudiMenuItem id="settings">Settings</RudiMenuItem>
        <RudiMenuItem id="sign">Sign out</RudiMenuItem>
      </RudiMenu>
    </RudiMenuTrigger>
  )
}

describe('Menu header', () => {
  it('renders no header element by default and sets no aria-describedby', async () => {
    const user = userEvent.setup()
    render(<Menu />)
    await user.click(screen.getByRole('button', { name: 'Account' }))
    expect(document.querySelector('.rudi-menu__header')).toBeNull()
    expect(screen.getByRole('menu')).not.toHaveAttribute('aria-describedby')
  })

  it('renders the header outside the menu role and describes the menu with it', async () => {
    const user = userEvent.setup()
    render(<Menu header={<span>Ada Lovelace ada@example.com</span>} />)
    await user.click(screen.getByRole('button', { name: 'Account' }))
    const menu = screen.getByRole('menu')
    const header = document.querySelector('.rudi-menu__header')!
    expect(header).toHaveTextContent('Ada Lovelace')
    expect(menu.contains(header)).toBe(false)
    expect(menu).toHaveAccessibleDescription('Ada Lovelace ada@example.com')
    expect(screen.getAllByRole('menuitem')).toHaveLength(3)
  })

  it('marks the focused item for its focus ring with the keyboard, not on hover', async () => {
    const user = userEvent.setup()
    render(<Menu />)
    await user.click(screen.getByRole('button', { name: 'Account' }))
    const [first, second] = screen.getAllByRole('menuitem')
    await user.hover(second)
    expect(second).not.toHaveAttribute('data-focus-visible')
    await user.keyboard('{Home}')
    expect(first).toHaveAttribute('data-focus-visible')
  })

  it('skips the header with arrow keys and typeahead', async () => {
    const user = userEvent.setup()
    render(<Menu header={<span>Sally header</span>} />)
    await user.click(screen.getByRole('button', { name: 'Account' }))
    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('menuitem', { name: 'Profile' })).toHaveFocus()
    await user.keyboard('{ArrowUp}')
    expect(screen.getByRole('menuitem', { name: 'Sign out' })).toHaveFocus()
    await user.keyboard('Se')
    expect(screen.getByRole('menuitem', { name: 'Settings' })).toHaveFocus()
  })

  it('keeps submenus working', async () => {
    const user = userEvent.setup()
    render(
      <RudiMenuTrigger>
        <RudiButton>More</RudiButton>
        <RudiMenu header={<span>Header</span>} aria-label="More">
          <RudiSubmenuTrigger>
            <RudiMenuItem id="share">Share</RudiMenuItem>
            <RudiMenu aria-label="Share">
              <RudiMenuItem id="email">Email</RudiMenuItem>
            </RudiMenu>
          </RudiSubmenuTrigger>
          <RudiMenuItem id="other">Other</RudiMenuItem>
        </RudiMenu>
      </RudiMenuTrigger>,
    )
    await user.click(screen.getByRole('button', { name: 'More' }))
    await user.keyboard('{ArrowDown}{ArrowRight}')
    expect(await screen.findByRole('menuitem', { name: 'Email' })).toBeInTheDocument()
  })

  it('has no axe violations with a header', async () => {
    const user = userEvent.setup()
    const { baseElement } = render(<Menu header={<span>Ada</span>} />)
    await user.click(screen.getByRole('button', { name: 'Account' }))
    expect(await axe(baseElement)).toHaveNoViolations()
  })
})

/**
 * Fakes a running exit animation on elements that have `data-exiting`, so a React Aria popover stays
 * mounted in its exit state until `finish` runs. jsdom has no Web Animations API.
 */
function holdExitAnimation() {
  let finish!: () => void
  const finished = new Promise<void>((resolve) => (finish = resolve))
  const proto = HTMLElement.prototype as unknown as { getAnimations?: (this: HTMLElement) => unknown[] }
  const original = proto.getAnimations
  proto.getAnimations = function () {
    return this.dataset.exiting !== undefined ? [{ finished, playState: 'running' }] : []
  }
  return {
    finish: async () => {
      finish()
      await finished
    },
    restore: () => {
      if (original) proto.getAnimations = original
      else delete proto.getAnimations
    },
  }
}

describe('Menu popoverClassName', () => {
  function ClassMenu({ className, popoverClassName }: { className?: string; popoverClassName?: string }) {
    return (
      <RudiMenuTrigger>
        <RudiButton>Account</RudiButton>
        <RudiMenu aria-label="Account menu" className={className} popoverClassName={popoverClassName}>
          <RudiMenuItem id="profile">Profile</RudiMenuItem>
        </RudiMenu>
      </RudiMenuTrigger>
    )
  }
  const open = async () => {
    await userEvent.click(screen.getByRole('button', { name: 'Account' }))
    return screen.getByRole('menu').closest<HTMLElement>('.rudi-menu__popover')!
  }

  it('merges popoverClassName onto the popover with its BEM class', async () => {
    render(<ClassMenu popoverClassName="toolbar-menu" />)
    expect((await open()).className).toBe('rudi-menu__popover toolbar-menu')
  })

  it('leaves the popover class list unchanged without popoverClassName', async () => {
    render(<ClassMenu />)
    expect((await open()).className).toBe('rudi-menu__popover')
  })

  it('keeps className on the list, not the popover', async () => {
    render(<ClassMenu className="list-x" popoverClassName="toolbar-menu" />)
    const popover = await open()
    const menu = screen.getByRole('menu')
    expect(menu).toHaveClass('rudi-menu__list', 'list-x')
    expect(menu).not.toHaveClass('toolbar-menu')
    expect(popover).not.toHaveClass('list-x')
  })

  it('keeps the class on the popover while data-exiting is set', async () => {
    const exit = holdExitAnimation()
    try {
      render(<ClassMenu popoverClassName="toolbar-menu" />)
      await open()
      await userEvent.keyboard('{Escape}')
      const popover = document.querySelector('.rudi-menu__popover')
      expect(popover).toHaveAttribute('data-exiting')
      expect(popover).toHaveClass('toolbar-menu')
      await exit.finish()
      await vi.waitFor(() => expect(document.querySelector('.rudi-menu__popover')).toBeNull())
    } finally {
      exit.restore()
    }
  })

  it("gives a submenu only its own popoverClassName, not its parent's", async () => {
    const user = userEvent.setup()
    render(
      <RudiMenuTrigger>
        <RudiButton>More</RudiButton>
        <RudiMenu aria-label="More" popoverClassName="parent-menu">
          <RudiSubmenuTrigger>
            <RudiMenuItem id="share">Share</RudiMenuItem>
            <RudiMenu aria-label="Share" popoverClassName="child-menu">
              <RudiMenuItem id="email">Email</RudiMenuItem>
            </RudiMenu>
          </RudiSubmenuTrigger>
        </RudiMenu>
      </RudiMenuTrigger>,
    )
    await user.click(screen.getByRole('button', { name: 'More' }))
    await user.keyboard('{ArrowDown}{ArrowRight}')
    const parent = screen.getByRole('menu', { name: 'More' }).closest('.rudi-menu__popover')
    const child = (await screen.findByRole('menu', { name: 'Share' })).closest('.rudi-menu__popover')
    expect(child).not.toBe(parent)
    expect(parent?.className).toBe('rudi-menu__popover parent-menu')
    expect(child?.className).toBe('rudi-menu__popover child-menu')
  })

  it('carries a wrapper data-theme onto the portaled popover with the class', async () => {
    render(<div data-theme="dark"><ClassMenu popoverClassName="toolbar-menu" /></div>)
    // jsdom has no ResizeObserver, so React Aria measures the trigger on a window resize.
    act(() => void window.dispatchEvent(new Event('resize')))
    const popover = await open()
    expect(popover).toHaveAttribute('data-theme', 'dark')
    expect(popover.className).toBe('rudi-menu__popover toolbar-menu')
    // The theme style must merge with, not replace, the trigger width MenuTrigger sets.
    expect(popover.style.getPropertyValue('--trigger-width')).not.toBe('')
  })

  it('carries a wrapper data-theme onto a submenu popover', async () => {
    const user = userEvent.setup()
    render(
      <div data-theme="dark">
        <RudiMenuTrigger>
          <RudiButton>More</RudiButton>
          <RudiMenu aria-label="More">
            <RudiSubmenuTrigger>
              <RudiMenuItem id="share">Share</RudiMenuItem>
              <RudiMenu aria-label="Share" popoverClassName="child-menu">
                <RudiMenuItem id="email">Email</RudiMenuItem>
              </RudiMenu>
            </RudiSubmenuTrigger>
          </RudiMenu>
        </RudiMenuTrigger>
      </div>,
    )
    await user.click(screen.getByRole('button', { name: 'More' }))
    await user.keyboard('{ArrowDown}{ArrowRight}')
    const child = (await screen.findByRole('menu', { name: 'Share' })).closest('.rudi-menu__popover')
    expect(child).toHaveAttribute('data-theme', 'dark')
    expect(child).toHaveClass('child-menu')
  })

  it('has no axe violations with popoverClassName set', async () => {
    const { baseElement } = render(<ClassMenu popoverClassName="toolbar-menu" />)
    await open()
    expect(await axe(baseElement)).toHaveNoViolations()
  })
})

// jsdom does no layout. These pin the structure and the rules the browser needs to scroll a long
// menu inside React Aria's inline max-height; the geometry is checked in Chromium.
describe('Menu scrolling', () => {
  const css = readFileSync(resolve(__dirname, 'menu.css'), 'utf8')
  const rule = (selector: string) => {
    const match = css.match(new RegExp(`(?:^|\\n)${selector.replace(/[.[\]]/g, '\\$&')}\\s*\\{([^}]*)\\}`))
    if (!match) throw new Error(`no rule for ${selector}`)
    return match[1]
  }

  it('renders the header and the list as direct children of the popover', async () => {
    render(<Menu header="Signed in as Ada" />)
    await userEvent.click(screen.getByRole('button', { name: 'Account' }))
    const list = screen.getByRole('menu')
    const popover = list.parentElement!
    expect(popover).toHaveClass('rudi-menu__popover')
    expect(list).toHaveClass('rudi-menu__list')
    // React Aria's visually hidden dismiss buttons sit around them, unclassed.
    const parts = [...popover.children].map((el) => el.className).filter(Boolean)
    expect(parts).toEqual(['rudi-menu__header', 'rudi-menu__list'])
  })

  it('makes the popover a column that clips, so the list is the scroller', () => {
    const popover = rule('.rudi-menu__popover')
    expect(popover).toMatch(/display:\s*flex;/)
    expect(popover).toMatch(/flex-direction:\s*column;/)
    expect(popover).toMatch(/box-sizing:\s*border-box;/)
    expect(popover).toMatch(/overflow:\s*hidden;/)
  })

  it('lets the list shrink below its content and scroll', () => {
    const list = rule('.rudi-menu__list')
    expect(list).toMatch(/min-block-size:\s*0;/)
    expect(list).toMatch(/overflow-y:\s*auto;/)
  })

  it('keeps the header whole above the scrolling list', () => {
    expect(rule('.rudi-menu__header')).toMatch(/flex-shrink:\s*0;/)
  })
})
