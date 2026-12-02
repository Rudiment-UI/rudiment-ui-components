import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, it, expect } from 'vitest'

// Resolves the built token CSS per theme (the theme file layered over :root, as the cascade does)
// and checks the WCAG ratios the field tokens must meet.
const read = (name: string) =>
  readFileSync(resolve(__dirname, `../tokens/build/${name}.css`), 'utf8')

function declarations(css: string): Record<string, string> {
  const out: Record<string, string> = {}
  for (const m of css.matchAll(/(--rudi-[\w-]+):\s*([^;]+);/g)) out[m[1]] = m[2].trim()
  return out
}

const base = declarations(read('tokens'))
const THEMES: Record<string, Record<string, string>> = {
  default: base,
  dark: { ...base, ...declarations(read('tokens-dark')) },
  roomy: { ...base, ...declarations(read('tokens-roomy')) },
  'roomy-dark': { ...base, ...declarations(read('tokens-roomy-dark')) },
  soft: { ...base, ...declarations(read('tokens-soft')) },
  'soft-dark': { ...base, ...declarations(read('tokens-soft-dark')) },
  compressed: { ...base, ...declarations(read('tokens-compressed')) },
  'compressed-dark': { ...base, ...declarations(read('tokens-compressed-dark')) },
}

function color(theme: string, token: string): string {
  let value = THEMES[theme][token]
  for (let i = 0; i < 20 && value?.startsWith('var('); i++) {
    value = THEMES[theme][value.slice(4, -1).split(',')[0].trim()]
  }
  if (!/^#[0-9a-f]{6}$/i.test(value ?? '')) throw new Error(`${theme} ${token} is not a hex color: ${value}`)
  return value
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function ratio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

const themes = Object.keys(THEMES)

describe('placeholder contrast (WCAG 1.4.3)', () => {
  it.each(themes)('%s: placeholders clear 4.5:1 on their field background', (theme) => {
    for (const [field, bg] of [
      ['input', 'input-bg'],
      ['textarea', 'textarea-bg'],
      ['number-field', 'input-bg'],
    ]) {
      const fill = color(theme, `--rudi-component-${bg}`)
      expect(
        ratio(color(theme, `--rudi-component-${field}-placeholder-color`), fill),
        `${field} placeholder`,
      ).toBeGreaterThanOrEqual(4.5)
    }
  })
})

const CONTROL_BORDERS = [
  'input-border',
  'input-error-border',
  'select-trigger-border',
  'select-trigger-error-border',
  'checkbox-control-border',
  'radio-control-border',
  'date-picker-field-border',
  'date-picker-error-border',
  'number-field-field-border',
  'number-field-stepper-border',
  'number-field-error-border',
  'textarea-border',
  'textarea-error-border',
]

describe('field borders (WCAG 1.4.11)', () => {
  it.each(['default', 'dark', 'roomy', 'roomy-dark', 'soft', 'soft-dark'])('%s: control borders clear 3:1 on the surfaces they sit on', (theme) => {
    for (const surface of ['surface', 'surface-raised']) {
      const bg = color(theme, `--rudi-color-background-${surface}`)
      for (const token of CONTROL_BORDERS) {
        expect(
          ratio(color(theme, `--rudi-component-${token}`), bg),
          `${token} on ${surface}`,
        ).toBeGreaterThanOrEqual(3)
      }
    }
  })
})

describe('field consistency in Soft', () => {
  it.each(['soft', 'soft-dark'])('%s: field-like controls share one radius and background', (theme) => {
    const t = THEMES[theme]
    const val = (token: string) => {
      let v = t[`--rudi-component-${token}`]
      for (let i = 0; i < 20 && v?.startsWith('var('); i++) v = t[v.slice(4, -1).split(',')[0].trim()]
      return v
    }
    const radii = ['input-radius', 'select-trigger-radius', 'combo-box-radius', 'textarea-radius', 'date-picker-field-radius', 'number-field-field-radius'].map(val)
    const fills = ['input-bg', 'select-trigger-bg', 'combo-box-bg', 'textarea-bg', 'date-picker-field-bg', 'number-field-field-bg'].map(val)
    expect(new Set(radii).size).toBe(1)
    expect(new Set(fills).size).toBe(1)
  })
})
