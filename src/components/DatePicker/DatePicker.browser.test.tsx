import { parseDate } from '@internationalized/date'
import { describe, expect, it } from 'vitest'
import { mount, press, themes } from '@/test-browser'
import { RudiInput } from '../Input/Input'
import { RudiDatePicker } from './DatePicker'
import { RudiDateRangePicker } from './DateRangePicker'

const range = { start: parseDate('2026-01-01'), end: parseDate('2026-01-09') }
const all = (container: Element, selector: string) => [...container.querySelectorAll<HTMLElement>(selector)]

describe('date segments', () => {
  it.each(themes)('are at least 24 by 24 px in the %s theme, in a field no taller than an input', (theme) => {
    document.documentElement.dataset.theme = theme
    const { container } = mount(
      <div style={{ inlineSize: 288 }}>
        <RudiInput label="Name" />
        <RudiDatePicker label="Empty" />
        <RudiDatePicker label="Start" defaultValue={parseDate('2026-01-01')} />
        <RudiDateRangePicker label="Stay" defaultValue={range} />
      </div>,
    )
    const segments = all(container, '[role="spinbutton"]')
    expect(segments).toHaveLength(12)
    for (const segment of segments) {
      const { width, height } = segment.getBoundingClientRect()
      expect(width).toBeGreaterThanOrEqual(24)
      expect(height).toBeGreaterThanOrEqual(24)
    }
    const inputHeight = container.querySelector('.rudi-input__field')!.getBoundingClientRect().height
    for (const field of all(container, '.rudi-date-picker__field')) {
      expect(field.getBoundingClientRect().height).toBe(inputHeight)
      expect(field.scrollWidth, 'fits a 320px screen').toBeLessThanOrEqual(field.clientWidth)
    }
  })

  it('still take typed digits and arrow keys', async () => {
    const { container } = mount(<RudiDatePicker label="Start" />)
    const [month, day] = all(container, '[role="spinbutton"]')
    month.focus()
    await press('5')
    expect(month.getAttribute('aria-valuenow')).toBe('5')
    expect(document.activeElement).toBe(day)
    await press('{ArrowUp}')
    expect(day.hasAttribute('aria-valuenow')).toBe(true)
  })
})
