// What each CSS property sets, so `cascade.mjs` can tell when two declarations collide:
// `margin: 0` and `margin-block-start: 1rem` do, `margin` and `padding` don't.

const SIDES = ['block-start', 'inline-end', 'block-end', 'inline-start']
const PHYSICAL = { top: 'block-start', bottom: 'block-end' }
const AXES = { block: ['block-start', 'block-end'], inline: ['inline-start', 'inline-end'] }
const BOXES = ['margin', 'padding', 'inset', 'scroll-margin', 'scroll-padding']
const SHORTHANDS = {
  gap: ['row-gap', 'column-gap'],
  overflow: ['overflow-x', 'overflow-y'],
  flex: ['flex-grow', 'flex-shrink', 'flex-basis'],
  'flex-flow': ['flex-direction', 'flex-wrap'],
  'place-items': ['align-items', 'justify-items'],
  'place-content': ['align-content', 'justify-content'],
  'place-self': ['align-self', 'justify-self'],
  'list-style': ['list-style-type', 'list-style-position', 'list-style-image'],
  outline: ['outline-width', 'outline-style', 'outline-color'],
  'text-decoration': ['text-decoration-line', 'text-decoration-style', 'text-decoration-color', 'text-decoration-thickness'],
  font: ['font-style', 'font-variant', 'font-weight', 'font-stretch', 'font-size', 'line-height', 'font-family'],
  background: ['image', 'position', 'size', 'repeat', 'origin', 'clip', 'attachment', 'color'].map((part) => `background-${part}`),
  transition: ['property', 'duration', 'timing-function', 'delay', 'behavior'].map((part) => `transition-${part}`),
  animation: ['name', 'duration', 'timing-function', 'delay', 'iteration-count', 'direction', 'fill-mode', 'play-state', 'timeline'].map((part) => `animation-${part}`),
  'grid-area': ['grid-row-start', 'grid-column-start', 'grid-row-end', 'grid-column-end'],
  'grid-row': ['grid-row-start', 'grid-row-end'],
  'grid-column': ['grid-column-start', 'grid-column-end'],
  container: ['container-name', 'container-type'],
}
const SAME = { 'inline-size': 'width', 'block-size': 'height', 'word-wrap': 'overflow-wrap' }
// Shorthands whose parts this file doesn't list. Using one fails, rather than missing a collision.
const UNKNOWN = /^(mask|columns|column-rule|grid|grid-template|border-image|offset|text-emphasis)$/
const CORNERS = ['border-start-start-radius', 'border-start-end-radius', 'border-end-end-radius', 'border-end-start-radius']
const PHYSICAL_CORNER = /^border-(top|bottom)-(left|right)-radius$/

/**
 * The longhands a property sets, with logical names. The library's own sides are block and inline,
 * for horizontal text. Physical left and right have no logical twin, because it depends on the text
 * direction, so they keep their names and `overlaps` and `covers` handle them.
 */
export function atoms(property) {
  if (property.startsWith('--')) return [property]
  if (UNKNOWN.test(property)) throw new Error(`"${property}" isn't supported in a component stylesheet. Use its longhands.`)
  if (SHORTHANDS[property]) return SHORTHANDS[property]
  if (property === 'border-radius') return CORNERS
  if (property.startsWith('border-') && property.endsWith('-radius')) return [property]
  const size = property.replace(/^(min-|max-)?(inline-size|block-size)$/, (_, prefix = '', name) => prefix + SAME[name])
  if (size !== property) return [size]
  if (SAME[property]) return [SAME[property]]
  if (['top', 'right', 'bottom', 'left'].includes(property)) return [`inset-${PHYSICAL[property] ?? property}`]
  const box = BOXES.find((name) => property === name || property.startsWith(`${name}-`))
  if (box) return sides(property.slice(box.length + 1)).map((side) => `${box}-${side}`)
  const border = property.match(/^border(?:-(block-start|block-end|inline-start|inline-end|block|inline|top|right|bottom|left))?(?:-(width|style|color))?$/)
  if (border) return sides(border[1] ?? '').flatMap((side) => (border[2] ? [border[2]] : ['width', 'style', 'color']).map((part) => `border-${side}-${part}`))
  return [property]
}

const sides = (name) => (name === '' ? SIDES : (AXES[name] ?? [PHYSICAL[name] ?? name]))

// `margin-left` is `margin-inline-start` or `margin-inline-end`, depending on the text direction.
const physical = (atom) => /-(left|right)(-|$)/.test(atom)
const inlineTwins = (atom) => ['inline-start', 'inline-end'].map((side) => atom.replace(/(left|right)(?=-|$)/, side))
const twins = (atom) => (PHYSICAL_CORNER.test(atom) ? CORNERS : physical(atom) ? inlineTwins(atom) : [atom])

// `all` sets everything but custom properties and these two.
const inAll = (atom) => !/^(--|direction$|unicode-bidi$)/.test(atom)

/** Whether two sets of longhands share one, or could in some text direction. */
export function overlaps(a, b) {
  if (a.includes('all')) return b.some(inAll)
  if (b.includes('all')) return a.some(inAll)
  return a.some((x) => b.some((y) => x === y || (physical(x) !== physical(y) && (twins(x).includes(y) || twins(y).includes(x)))))
}

/** Whether `a` sets everything that `b` sets, in every text direction. */
export function covers(a, b) {
  if (a.includes('all')) return b.every(inAll)
  return b.every((atom) => a.includes(atom) || (physical(atom) && twins(atom).every((twin) => a.includes(twin))))
}
