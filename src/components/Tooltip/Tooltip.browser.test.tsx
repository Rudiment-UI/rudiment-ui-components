// Keyboard focus after the mouse, which jsdom doesn't tell apart.
import { expect, it } from 'vitest'
import { click, mount, press } from '@/test-browser'
import { RudiAppShell } from '../AppShell/AppShell'
import { RudiButton } from '../Button/Button'
import { RudiNavItem } from '../NavItem/NavItem'
import { RudiTooltip, RudiTooltipTrigger } from './Tooltip'

const example = (
  <>
    <button>Before</button>
    <RudiTooltipTrigger><RudiButton>Save</RudiButton><RudiTooltip>Draft</RudiTooltip></RudiTooltipTrigger>
  </>
)

it('opens on the first Tab after a click', async () => {
  const { container } = mount(example)
  const before = container.querySelector('button')!
  await click(before)
  before.focus() // Safari doesn't focus a button on a click.
  await press('{Tab}')
  expect(document.querySelector('[role="tooltip"]')?.textContent).toBe('Draft')
})

it('opens on the first Tab after a click in a collapsed sidebar', async () => {
  const { container } = mount(
    <RudiAppShell defaultSidebarMode="rail" breakpoint="md">
      <RudiAppShell.Sidebar><button>Before</button><RudiNavItem label="Orders" onPress={() => {}} /></RudiAppShell.Sidebar>
      <RudiAppShell.Main>Main</RudiAppShell.Main>
    </RudiAppShell>,
  )
  const before = [...container.querySelectorAll('button')].find((button) => button.textContent === 'Before')!
  await click(before)
  before.focus()
  await press('{Tab}')
  expect(document.querySelector('[role="tooltip"]')?.textContent).toContain('Orders')
})

it('stays closed when a click focuses the trigger', async () => {
  const { container } = mount(example)
  const [, trigger] = container.querySelectorAll('button')
  await press('{Tab}')
  await click(trigger)
  await new Promise((resolve) => setTimeout(resolve, 100))
  expect(document.querySelector('[role="tooltip"]')).toBeNull()
})
