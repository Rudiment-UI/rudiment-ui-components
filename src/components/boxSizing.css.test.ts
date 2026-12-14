import { globSync, readFileSync } from 'node:fs'
import { describe, it, expect } from 'vitest'

// The package ships no CSS reset, so a full-size element with padding or a border is larger than its
// container unless it sets `box-sizing: border-box`. Storybook hides this, because it loads Tailwind's
// reset. jsdom does no layout, so this checks the declarations rather than measured sizes.
const FILLS = /(?:^|[;\s])(?:width|height|inline-size|block-size):\s*100%/
const ADDS = /(?:^|[;\s])(?:padding|border)(?:-(?:inline|block|x|y|top|right|bottom|left))?:\s*(?!0\s*(?:;|$)|none)/

describe('component CSS without a reset', () => {
  it.each(globSync('src/{components,layouts,typography}/**/*.css').sort())('%s', (file) => {
    const css = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
    const overflowing = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
      .filter(([, , body]) => FILLS.test(body) && ADDS.test(body) && !body.includes('border-box'))
      .map(([, selector]) => selector.trim())
    expect(overflowing).toEqual([])
  })
})
