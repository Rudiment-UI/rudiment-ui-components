import { expect, it } from 'vitest'
import { mount } from '@/test-browser'
import { RudiSegment } from './Segment'
import { RudiSegmentedControl } from './SegmentedControl'

it.each([false, true])('wraps when its segments do not fit, fullWidth: %s', (fullWidth) => {
  const { container } = mount(
    <div style={{ inlineSize: 240 }}>
      <RudiSegmentedControl label="View" fullWidth={fullWidth}>
        {['Overview', 'Shipments', 'Customers', 'Invoices'].map((name) => <RudiSegment key={name} value={name}>{name}</RudiSegment>)}
      </RudiSegmentedControl>
    </div>,
  )
  const box = container.firstElementChild!.getBoundingClientRect()
  for (const segment of container.querySelectorAll('.rudi-segment')) {
    expect(segment.getBoundingClientRect().right).toBeLessThanOrEqual(box.right)
  }
})

it('stays on one line when its segments fit', () => {
  const { container } = mount(
    <RudiSegmentedControl label="Range">
      {['1D', '1W', '1M', '1Y'].map((name) => <RudiSegment key={name} value={name}>{name}</RudiSegment>)}
    </RudiSegmentedControl>,
  )
  const tops = [...container.querySelectorAll('.rudi-segment')].map((segment) => segment.getBoundingClientRect().top)
  expect(new Set(tops).size).toBe(1)
})
