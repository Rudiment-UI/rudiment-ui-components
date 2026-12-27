// The hidden data table must not make the page scroll. jsdom has no layout, so this runs in a browser.
import type { ReactElement } from 'react'
import { expect, it } from 'vitest'
import { mount, settle } from '@/test-browser'
import { RudiBarChart } from './BarChart/BarChart'
import { RudiDonutChart } from './DonutChart/DonutChart'
import { RudiLineChart } from './LineChart/LineChart'

const data = Array.from({ length: 200 }, (_, i) => ({ day: `A day with a long name, number ${i}`, sales: i }))
const slices = data.map(({ day, sales }) => ({ name: day, value: sales + 1 }))

it.each<[string, ReactElement]>([
  ['RudiLineChart', <RudiLineChart label="Sales" data={data} indexKey="day" dataKeys={['sales']} />],
  ['RudiBarChart', <RudiBarChart label="Sales" data={data} indexKey="day" dataKeys={['sales']} />],
  ['RudiDonutChart', <RudiDonutChart label="Sales" data={slices} showLegend={false} />],
])('%s adds no scroll below or beside itself', async (_name, chart) => {
  const { container } = mount(<div style={{ inlineSize: 300, blockSize: 400, overflow: 'auto' }}>{chart}</div>)
  await settle()
  const box = container.firstElementChild!
  expect(container.querySelectorAll('tbody tr')).toHaveLength(200)
  expect(box.scrollHeight).toBe(box.clientHeight)
  expect(box.scrollWidth).toBe(box.clientWidth)
  expect(document.documentElement.scrollHeight).toBeLessThan(1000)
})
