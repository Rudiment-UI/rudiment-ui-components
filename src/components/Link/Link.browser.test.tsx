// An external link's name as Chromium works it out, and its size on the page.
import { expect, it } from 'vitest'
import { accessibleNames, can, mount } from '@/test-browser'
import { RudiLink } from './Link'

function Sentence() {
  return (
    <p style={{ inlineSize: 'fit-content' }}>
      See <RudiLink href="https://example.com" external>the report</RudiLink>.
    </p>
  )
}

it.skipIf(!can.readAccessibilityTree)('says an external link opens in a new tab', async () => {
  mount(<Sentence />)
  expect(await accessibleNames('link')).toEqual(['the report (opens in a new tab)'])
})

it('takes up no room for the hidden text', () => {
  const { container } = mount(<Sentence />)
  const width = () => container.firstElementChild!.getBoundingClientRect().width
  const before = width()
  const hidden = [...container.querySelectorAll('span')].find((span) => span.textContent === '(opens in a new tab)')!
  hidden.remove()
  expect(width()).toBe(before)
})
