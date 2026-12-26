// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { createMeets, guardRules, readRules, writeRules } from './cascade.mjs'
import { atoms, covers, overlaps } from './css-properties.mjs'

const anyClasses = createMeets([[['*'], ['*']]])
const guard = (sheets, meets = anyClasses) =>
  guardRules(Object.entries(sheets).map(([unit, css]) => ({ unit, rules: readRules(css, unit) })), meets).map(({ rules }) => writeRules(rules))

describe('guardRules', () => {
  it('makes a rule step aside for a later one on the same element, without changing its specificity', () => {
    expect(guard({ icon: '.icon{color:gray;width:1em}', button: '.button__icon{color:inherit}' })).toEqual([
      '.icon:not(:where(.button__icon)){color:gray}\n.icon{width:1em}',
      '.button__icon{color:inherit}',
    ])
  })

  it('leaves rules alone when specificity already decides, or the classes never meet', () => {
    const sheets = { icon: '.icon{color:gray}', button: '.button .button__icon{color:inherit}' }
    expect(guard(sheets)[0]).toBe('.icon{color:gray}')
    const meets = createMeets([[['card'], ['stack']]])
    expect(guard({ icon: '.icon{color:gray}', stack: '.stack{color:red}' }, meets)[0]).toBe('.icon{color:gray}')
  })

  it('repeats a later declaration that overrides a part, or applies inside a query', () => {
    expect(guard({ a: '.a{margin:0}', b: '.b{margin-top:1px;color:red}' })[0]).toBe('.a{margin:0}\n.b{margin-top:1px}')
    expect(guard({ a: '.a{color:red}', b: '@container (width>=0){.b{color:blue}}' })[0]).toBe(
      '.a{color:red}\n@container (width>=0){.b{color:blue}}',
    )
  })

  it('keeps pseudo-elements last', () => {
    expect(guard({ a: '.a::after{color:red}', b: '.b:after{color:blue}' })[0]).toBe('.a:not(:where(.b))::after{color:red}')
  })

  it('refuses CSS it cannot reason about', () => {
    expect(() => guard({ a: '@layer x{.a{color:red}}' })).toThrow(/don't support/)
    expect(() => guard({ a: '.a{&:hover{color:red}}' })).toThrow(/nested/)
    expect(() => guard({ a: '.a{mask:none}', b: '.b{mask:none}' })).toThrow(/longhands/)
  })

  // The claim behind the separate stylesheets, on random ones: load the files in any order, with
  // repeats, and every element gets the values it has with all of them in their original order.
  it('gives every element the same values in any order', () => {
    let state = 7
    const random = (n) => (state = (state * 1103515245 + 12345) % 2147483648) % n
    const pick = (list) => list[random(list.length)]
    const names = ['a', 'b', 'c', 'd', 'e', 'f']
    const properties = ['color', 'margin', 'margin-top', 'margin-block', 'margin-left', 'margin-inline-start']
    const sides = ['margin-block-start', 'margin-block-end', 'margin-left', 'margin-right']

    /** The winning declaration for each longhand, in left-to-right text, with the query on or off. */
    const resolve = (element, rules, queryIsOn) => {
      const won = {}
      for (const { conditions, selectors, declarations } of rules) {
        if (conditions.length && !queryIsOn) continue
        for (const selector of selectors) {
          if (!element.matches(selector.element)) continue
          for (const { property, value } of declarations) {
            const longhands = property === 'color' ? ['color'] : sides.filter((side) => overlaps(atoms(property), atoms(side)) && !(property.endsWith('inline-start') && side.endsWith('right')))
            for (const longhand of longhands) {
              if (!won[longhand] || selector.specificity >= won[longhand].specificity) won[longhand] = { value, specificity: selector.specificity }
            }
          }
        }
      }
      return JSON.stringify(Object.entries(won).map(([name, { value }]) => [name, value]).sort())
    }

    for (let round = 0; round < 150; round++) {
      let value = 0
      const sheets = Object.fromEntries(
        names.map((unit) => [
          unit,
          Array.from({ length: 1 + random(3) }, () => {
            const other = pick(['', '', `.${pick(names)}`])
            const rule = `.${unit}${other}{${pick(properties)}:${++value}px;${pick(properties)}:${++value}px}`
            return random(4) ? rule : `@media (width>1px){${rule}}`
          }).join(''),
        ]),
      )
      const original = Object.values(sheets).join('')
      const guarded = guard(sheets)
      const loaded = Array.from({ length: 10 }, () => pick([...guarded, original]))
      const all = [...guarded, ...loaded].sort(() => random(3) - 1).join('')
      const [expected, actual] = [original, all].map((css) => readRules(css, 'test'))
      for (let i = 0; i < 12; i++) {
        const element = document.createElement('div')
        element.className = names.filter(() => random(2)).join(' ')
        for (const queryIsOn of [true, false]) {
          expect(resolve(element, actual, queryIsOn), `${original}\n${element.className}`).toBe(resolve(element, expected, queryIsOn))
        }
      }
    }
  })
})

describe('css-properties', () => {
  const both = (test, a, b) => test(atoms(a), atoms(b))
  it('knows which properties collide', () => {
    expect(both(overlaps, 'margin', 'margin-block-start')).toBe(true)
    expect(both(overlaps, 'margin-top', 'margin-block')).toBe(true)
    expect(both(overlaps, 'margin-left', 'margin-inline-end')).toBe(true)
    expect(both(overlaps, 'inline-size', 'width')).toBe(true)
    expect(both(overlaps, 'border', 'border-inline-end-color')).toBe(true)
    expect(both(overlaps, 'all', 'color')).toBe(true)
    expect(both(overlaps, 'border', 'border-radius')).toBe(false)
    expect(both(overlaps, 'margin-block', 'margin-inline')).toBe(false)
    expect(both(overlaps, 'all', '--token')).toBe(false)
  })
  it('knows when one replaces the other completely', () => {
    expect(both(covers, 'margin', 'margin-left')).toBe(true)
    expect(both(covers, 'margin-inline', 'margin-left')).toBe(true)
    expect(both(covers, 'margin-inline-start', 'margin-left')).toBe(false)
    expect(both(covers, 'background-color', 'background')).toBe(false)
  })
})
