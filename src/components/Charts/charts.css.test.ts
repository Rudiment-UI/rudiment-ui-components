import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, it, expect } from 'vitest'

// jsdom does no layout, so this checks the CSS hookup rather than computed sizes:
// each chart font-size token must be applied under .rudi-chart.
const css = readFileSync(resolve(process.cwd(), 'src/components/Charts/charts.css'), 'utf8')

describe('chart font sizes', () => {
  it.each([
    ['.recharts-cartesian-axis-tick-value', 'axis'],
    ['.recharts-label', 'label'],
    ['.recharts-legend-wrapper', 'legend'],
    ['.recharts-default-tooltip', 'tooltip'],
  ])('sizes %s with the %s token', (selector, token) => {
    const rule = new RegExp(
      `\\.rudi-chart ${selector.replace(/\./g, '\\.')}[^{]*\\{[^}]*font-size: var\\(--rudi-component-chart-${token}-font-size\\)`,
    )
    expect(css).toMatch(rule)
  })
})
