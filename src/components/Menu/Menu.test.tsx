import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { describe, it, expect } from 'vitest'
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
