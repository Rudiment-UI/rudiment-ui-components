import { expect, it } from 'vitest'
import { mount, press } from '@/test-browser'
import { RudiInput } from './Input'

it.each([
  ['with content beside the text', <RudiInput label="Search" start={<span>S</span>} />, '.rudi-input__control'],
  ['alone', <RudiInput label="Search" />, '.rudi-input__field'],
])('draws one focus ring, %s', async (_name, input, ringed) => {
  const { container } = mount(input)
  await press('{Tab}')
  const outlined = [...container.querySelectorAll('*')].filter((el) => getComputedStyle(el).outlineStyle !== 'none')
  expect(outlined).toEqual([container.querySelector(ringed)])
})
