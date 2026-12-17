import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, it, expect } from 'vitest'

const read = (file: string) => readFileSync(resolve(__dirname, '../../../tokens/build', file), 'utf8')
const value = (css: string, name: string) => css.match(new RegExp(`${name}:\\s*([^;]+);`))?.[1]

describe('Select popover tokens', () => {
  it('emits popover-max-height, and the combo box list aliases it', () => {
    const css = read('tokens.css')
    expect(value(css, '--rudi-component-select-popover-max-height')).toBe('16rem')
    expect(value(css, '--rudi-component-combo-box-popover-max-height')).toBe(
      'var(--rudi-component-select-popover-max-height)',
    )
  })

  it('emits popover-shadow through the menu shadow, so the dark theme gives the dark shadow', () => {
    const light = read('tokens.css')
    const dark = read('tokens-dark.css')
    const alias = 'var(--rudi-component-menu-popover-shadow)'
    expect(value(light, '--rudi-component-select-popover-shadow')).toBe(alias)
    expect(value(dark, '--rudi-component-select-popover-shadow')).toBe(alias)
    expect(value(dark, '--rudi-component-menu-popover-shadow')).toContain('rgb(0 0 0 / 0.3)')
  })

  it('reads the shadow token in the stylesheet, not a fixed shadow', () => {
    const css = readFileSync(resolve(__dirname, 'select.css'), 'utf8')
    expect(css).toContain('box-shadow: var(--rudi-component-select-popover-shadow)')
  })
})
