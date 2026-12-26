// An open menu's name, as Chromium works it out for assistive technology. jsdom doesn't apply `inert`,
// which is what takes the name away.
import type { ReactElement } from 'react'
import { describe, expect, it } from 'vitest'
import { accessibleNames, can, click, mount, press } from '@/test-browser'
import { RudiButton } from '../Button/Button'
import { RudiIcon } from '../Icon/Icon'
import { RudiIconButton } from '../IconButton/IconButton'
import { RudiMenu } from './Menu'
import { RudiMenuItem } from './MenuItem'
import { RudiMenuTrigger } from './MenuTrigger'
import { RudiSubmenuTrigger } from './SubmenuTrigger'

describe.skipIf(!can.readAccessibilityTree)('the name of an open menu', () => {
  it.each<[string, ReactElement, string]>([
    ['a button', <RudiButton>Actions</RudiButton>, 'Actions'],
    ['an icon button', <RudiIconButton aria-label="More actions"><RudiIcon icon="lucide:x" /></RudiIconButton>, 'More actions'],
  ])('comes from %s', async (_what, trigger, name) => {
    const { container } = mount(
      <RudiMenuTrigger>
        {trigger}
        <RudiMenu><RudiMenuItem id="a">Edit</RudiMenuItem></RudiMenu>
      </RudiMenuTrigger>,
    )
    await click(container.querySelector('button')!)
    expect(await accessibleNames('menu')).toEqual([name])
  })

  it('comes from the item that opens a submenu', async () => {
    const { container } = mount(
      <RudiMenuTrigger>
        <RudiButton>Actions</RudiButton>
        <RudiMenu>
          <RudiSubmenuTrigger>
            <RudiMenuItem id="share" label="Share" description="By email or link" />
            <RudiMenu><RudiMenuItem id="b">Email</RudiMenuItem></RudiMenu>
          </RudiSubmenuTrigger>
        </RudiMenu>
      </RudiMenuTrigger>,
    )
    await click(container.querySelector('button')!)
    await press('{ArrowDown}{ArrowRight}')
    expect(await accessibleNames('menu')).toEqual(['Actions', 'Share'])
  })

  it('is yours when you give one', async () => {
    const { container } = mount(
      <RudiMenuTrigger>
        <RudiButton>Actions</RudiButton>
        <RudiMenu aria-label="Order actions"><RudiMenuItem id="a">Edit</RudiMenuItem></RudiMenu>
      </RudiMenuTrigger>,
    )
    await click(container.querySelector('button')!)
    expect(await accessibleNames('menu')).toEqual(['Order actions'])
  })
})
