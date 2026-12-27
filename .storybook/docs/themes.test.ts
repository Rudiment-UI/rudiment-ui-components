import { expect, it } from 'vitest'
import { colorScheme, THEMES } from './themes'

// Without it, a dark story embedded in a dark page gets a white background around it.
it('gives every theme the color scheme it is drawn in', () => {
  expect(THEMES.map(({ value }) => [value, colorScheme(value)])).toEqual([
    ['light', 'light'],
    ['dark', 'dark'],
    ['roomy', 'light'],
    ['roomy-dark', 'dark'],
    ['soft', 'light'],
    ['soft-dark', 'dark'],
    ['compressed', 'light'],
    ['compressed-dark', 'dark'],
    ['auto', 'light dark'],
  ])
})
