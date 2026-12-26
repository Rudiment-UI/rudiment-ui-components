// The card clips its content to its rounded corners. That also cut off focus rings.
import { expect, it } from 'vitest'
import { mount, press } from '@/test-browser'
import { RudiCard } from './Card'

const card = () => document.querySelector<HTMLElement>('.rudi-card')!

it('does not cut off the focus ring of a link that covers the card', async () => {
  mount(
    <RudiCard padding="none">
      <a href="#order" style={{ display: 'block', outlineOffset: 2 }}>Order 1042</a>
    </RudiCard>,
  )
  expect(getComputedStyle(card()).overflow).toBe('hidden')
  await press('{Tab}')
  expect(document.activeElement?.tagName).toBe('A')
  expect(getComputedStyle(card()).overflow).toBe('visible')
})

it.each<[string, React.CSSProperties]>([
  ['block', {}],
  ['grid', { display: 'grid', gridTemplateColumns: '1fr 1fr' }],
  ['flex column', { display: 'flex', flexDirection: 'column', blockSize: 60 }],
])('keeps its size when focus moves into it, in a %s parent', async (_name, style) => {
  mount(
    <div style={{ inlineSize: 300, ...style }}>
      <RudiCard>
        <p style={{ marginBlock: 20 }}><button>Open</button></p>
        <p style={{ whiteSpace: 'nowrap', inlineSize: 500 }}>A line that is wider than the card</p>
      </RudiCard>
      <RudiCard>Next</RudiCard>
    </div>,
  )
  const size = () => {
    const { width, height } = card().getBoundingClientRect()
    return [width, height, document.querySelector('button')!.getBoundingClientRect().top]
  }
  const before = size()
  await press('{Tab}')
  expect(document.activeElement?.tagName).toBe('BUTTON')
  expect(size()).toEqual(before)
})
