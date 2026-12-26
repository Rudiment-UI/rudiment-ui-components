// A field as wide as the page. React Aria keeps a list 12px from the edges, so one as wide as the field
// sticks out. From react-aria-components 1.22 on, that scrolled the page, and the scroll closed the list.
import type { ReactElement } from 'react'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { RudiComboBox, RudiOption, RudiSearchSelect, RudiSearchSelectOption, RudiSelect } from '@/index'
import { click, mount } from '@/test-browser'

beforeEach(() => {
  document.body.style.margin = '0'
})
afterEach(() => {
  document.body.style.margin = ''
})

it.each<[string, ReactElement]>([
  ['RudiComboBox', <RudiComboBox label="Size" defaultSelectedKey="s"><RudiOption key="s">Small</RudiOption></RudiComboBox>],
  ['RudiSelect', <RudiSelect label="Size" defaultSelectedKey="s"><RudiOption key="s">Small</RudiOption></RudiSelect>],
  ['RudiSearchSelect', <RudiSearchSelect label="Size" defaultSelectedKey="s"><RudiSearchSelectOption id="s" textValue="Small">Small</RudiSearchSelectOption></RudiSearchSelect>],
])('%s opens inside the page, and stays open', async (_name, field) => {
  const { container } = mount(field)
  await click(container.querySelector('button')!)
  await new Promise((resolve) => setTimeout(resolve, 300))
  const list = document.querySelector('[class*="__popover"]')
  expect(list).not.toBeNull()
  expect(list!.getBoundingClientRect().right).toBeLessThanOrEqual(document.documentElement.clientWidth)
})
