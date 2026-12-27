// Makes component stylesheets give the same result in any load order.
//
// Two rules with the same specificity can set one property on one element: `.rudi-icon` and
// `.rudi-button__icon` meet on a button's icon. In the full stylesheet the later one wins. Separate
// files repeat rules (every file that needs icons has the icon rules), so the browser can see
// `.rudi-icon` again after `.rudi-button__icon`, and the wrong one would win.
//
// So the earlier rule steps aside itself, for just that property and just those elements:
//
//   .rudi-icon:not(:where(.rudi-button__icon)) { color: … }
//
// `:where()` has no specificity, so the rule keeps the strength it has in the full stylesheet, and
// an app's own CSS wins or loses against it exactly as before. That is why the files don't use
// `@layer`: any unlayered rule, such as the `* { padding: 0 }` in a Next.js starter, would beat them.
import * as csstree from 'css-tree'
import { atoms, covers, overlaps } from './css-properties.mjs'

const generate = (node) => csstree.generate(node)
const LEGACY_PSEUDO_ELEMENTS = new Set(['before', 'after', 'first-line', 'first-letter'])
const isPseudoElement = (node) =>
  node.type === 'PseudoElementSelector' || (node.type === 'PseudoClassSelector' && LEGACY_PSEUDO_ELEMENTS.has(node.name))

const compare = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]
const add = (a, b) => a.map((n, i) => n + b[i])

function specificity(selector) {
  let total = [0, 0, 0]
  selector.children.forEach((node) => {
    if (node.type === 'IdSelector') total = add(total, [1, 0, 0])
    else if (node.type === 'ClassSelector' || node.type === 'AttributeSelector') total = add(total, [0, 1, 0])
    else if (isPseudoElement(node) || (node.type === 'TypeSelector' && node.name !== '*')) total = add(total, [0, 0, 1])
    else if (node.type === 'PseudoClassSelector' && node.name !== 'where') {
      if (['is', 'not', 'has'].includes(node.name)) {
        const strongest = [...node.children.first.children].map(specificity).sort(compare).at(-1)
        total = add(total, strongest)
      } else total = add(total, [0, 1, 0])
    }
  })
  return total
}

/** The class names an element must have one of to match a compound selector. Empty when any element can. */
function classesOf(compound) {
  const own = compound.filter((node) => node.type === 'ClassSelector').map((node) => node.name)
  if (own.length) return own
  for (const node of compound) {
    if (node.type !== 'PseudoClassSelector' || !['is', 'where'].includes(node.name)) continue
    const options = [...node.children.first.children].map((selector) => classesOf(lastCompound(selector)))
    if (options.every((names) => names.length)) return options.flat()
  }
  return []
}

function lastCompound(selector) {
  const nodes = [...selector.children]
  return nodes.slice(nodes.findLastIndex((node) => node.type === 'Combinator') + 1)
}

function readSelector(selector) {
  const nodes = [...selector.children]
  const split = nodes.findIndex(isPseudoElement)
  const text = (list) => list.map(generate).join('')
  const compound = lastCompound(selector)
  return {
    element: text(split < 0 ? nodes : nodes.slice(0, split)),
    pseudoElement: split < 0 ? '' : text(nodes.slice(split)).replace(/^:+/, '::'),
    specificity: specificity(selector).join(),
    classes: classesOf(compound),
    tag: compound.find((node) => node.type === 'TypeSelector' && node.name !== '*')?.name,
    parentClasses: parentClassesOf(nodes),
  }
}

/** For `.a > *` or `.a > * + *`, the parent's class names: `['a']`. Null when any ancestor will do. */
function parentClassesOf(nodes) {
  const combinator = nodes.findLast((node) => node.type === 'Combinator' && !['+', '~'].includes(node.name))
  if (combinator?.name !== '>') return null
  const before = nodes.slice(0, nodes.indexOf(combinator))
  return classesOf(before.slice(before.findLastIndex((node) => node.type === 'Combinator') + 1))
}

/**
 * Reads a stylesheet into an ordered list of rules. An at-rule that isn't a condition, such as
 * `@keyframes`, is kept as text.
 */
export function readRules(css, unit) {
  const rules = []
  const visit = (nodes, conditions) =>
    nodes.forEach((node) => {
      if (node.type === 'Rule') {
        const declarations = [...node.block.children].map((d) => {
          if (d.type !== 'Declaration') throw new Error(`${unit}: nested rules aren't supported, found "${generate(d)}".`)
          return { property: d.property, value: generate(d.value), important: !!d.important }
        })
        rules.push({ unit, conditions, selectors: [...node.prelude.children].map(readSelector), declarations })
      } else if (node.type === 'Atrule' && ['media', 'container', 'supports'].includes(node.name)) {
        visit(node.block.children, [...conditions, { name: node.name, prelude: generate(node.prelude) }])
      } else if (node.type === 'Atrule' && node.name === 'keyframes') {
        rules.push({ unit, conditions, text: generate(node), keyframes: generate(node.prelude) })
      } else if (node.type !== 'Comment') {
        throw new Error(`${unit}: the component stylesheets don't support "${generate(node).slice(0, 60)}".`)
      }
    })
  visit(csstree.parse(css).children, [])
  return rules
}

/** Answers which class names can be on one element, from `collectSharedElements`. */
export function createMeets(sharedElements) {
  const matcher = (names) => {
    const patterns = [...new Set(names)].map((name) => name.replaceAll('*', '[\\w-]*'))
    return new RegExp(`^(?:${patterns.join('|') || '(?!)'})$`)
  }
  const pairs = sharedElements.map(([a, b]) => [matcher(a), matcher(b)])
  const roots = matcher(sharedElements.flatMap(([, met]) => met))
  return {
    together: memo((a, b) => pairs.some(([p, q]) => (p.test(a) && q.test(b)) || (p.test(b) && q.test(a)))),
    /** A component's outer element, which an app can place inside any other component. */
    isRoot: memo((name) => !name.includes('__') || roots.test(name)),
    /** A class that `as` can put on any component. */
    isAnywhere: memo((name) => pairs.some(([p, q]) => p.test(name) && q.test('rudi-button') && q.test('rudi-alert'))),
  }
}

function memo(answer) {
  const cache = new Map()
  return (...args) => {
    const key = args.join(' ')
    if (!cache.has(key)) cache.set(key, answer(...args))
    return cache.get(key)
  }
}

function canMatchSameElement(a, b, meets) {
  if (a.pseudoElement !== b.pseudoElement) return false
  if (a.tag && b.tag && a.tag !== b.tag) return false
  if (a.classes.length && b.classes.length) return a.classes.some((x) => b.classes.some((y) => meets.together(x, y)))
  if (!a.classes.length && !b.classes.length) return true
  // One side matches any child or descendant, such as `.rudi-stack > *`. An app chooses which
  // components go there. An inner element of a component, such as `rudi-slider__thumb`, has a parent
  // the component wrote, so `.a > *` reaches it only when `as` can put `a` on that component.
  const [any, named] = a.classes.length ? [b, a] : [a, b]
  return !any.parentClasses?.length || named.classes.some(meets.isRoot) || any.parentClasses.some(meets.isAnywhere)
}

const collide = memo((a, b) => overlaps(atoms(a), atoms(b)))
const replaces = memo((a, b) => covers(atoms(a), atoms(b)))

/**
 * Rewrites each stylesheet so that its rules give the same result wherever its copies load.
 * `sheets` is `[{ unit, rules }]` in the order of the full stylesheet.
 *
 * A rule only has to mind the rules of later stylesheets, its rivals. Rules of its own stylesheet
 * keep their order, because a stylesheet is always copied whole. For each rival there are two ways:
 *
 * - The rule steps aside with `:not(:where(…))`, as described at the top of this file.
 * - The rival's declaration is repeated after the rule. This is for a rival that overrides only part
 *   of the declaration (`margin-block-start` against `margin`), or that applies only inside a query,
 *   which a selector can't express. The repeat minds every rule that comes after the original, so it
 *   can't win where the original would lose.
 */
export function guardRules(sheets, meets) {
  const all = sheets.flatMap(({ rules }, sheet) => rules.filter((rule) => !rule.text).map((rule) => ({ ...rule, sheet })))
  // Only rules with the same specificity can be rivals.
  const bySpecificity = new Map()
  all.forEach((rule, position) => {
    rule.position = position
    for (const selector of rule.selectors) {
      if (!bySpecificity.has(selector.specificity)) bySpecificity.set(selector.specificity, [])
      bySpecificity.get(selector.specificity).push({ later: rule, rival: selector })
    }
  })

  /** Splits the rivals of a declaration into guards for its selector and declarations to repeat. */
  const settle = (rule, selector, declaration, isLater) => {
    const guards = new Set()
    const repeats = []
    for (const { later, rival } of bySpecificity.get(selector.specificity)) {
      if (!isLater(later)) continue
      const colliding = later.declarations.filter((d) => d.important === declaration.important && collide(d.property, declaration.property))
      if (!colliding.length || !canMatchSameElement(selector, rival, meets)) continue
      const alwaysApplies = later.conditions.every((c) => rule.conditions.some((own) => own.name === c.name && own.prelude === c.prelude))
      if (alwaysApplies && colliding.some((d) => replaces(d.property, declaration.property))) guards.add(rival.element)
      else colliding.forEach((d) => repeats.push({ rule: later, selector: rival, declaration: d }))
    }
    return { guard: [...guards].join(), repeats }
  }

  const rewrite = (rule, selectors, declarations, isLater, onRepeat) => {
    const variants = new Map()
    for (const selector of selectors) {
      const settled = declarations.map((declaration) => {
        const { guard, repeats } = settle(rule, selector, declaration, isLater)
        repeats.forEach(onRepeat)
        return { ...declaration, guard }
      })
      const key = JSON.stringify(settled)
      if (!variants.has(key)) variants.set(key, { selectors: [], settled })
      variants.get(key).selectors.push(selector)
    }
    return [...variants.values()].flatMap(({ selectors: group, settled }) => {
      // Neighbours with the same guard share a rule. Declarations never change places.
      const runs = []
      for (const { guard, ...declaration } of settled) {
        if (runs.at(-1)?.guard === guard) runs.at(-1).declarations.push(declaration)
        else runs.push({ guard, conditions: rule.conditions, selectors: group, declarations: [declaration] })
      }
      return runs
    })
  }

  return sheets.map(({ unit, rules }, sheet) => {
    const repeated = new Map()
    const queue = []
    const onRepeat = (repeat) => {
      const key = [repeat.rule.position, repeat.selector.element, repeat.selector.pseudoElement, repeat.declaration.property].join('|')
      if (repeated.has(key)) return
      repeated.set(key, repeat)
      queue.push(repeat)
    }
    const own = rules.flatMap((rule) =>
      rule.text ? [rule] : rewrite(rule, rule.selectors, rule.declarations, (later) => later.sheet > sheet, onRepeat),
    )
    // A repeat can need repeats of its own, so this runs until there are none left.
    for (const repeat of queue) {
      repeat.rules = rewrite(repeat.rule, [repeat.selector], [repeat.declaration], (later) => later.position > repeat.rule.position, onRepeat)
    }
    const repeats = [...repeated.values()].sort((a, b) => a.rule.position - b.rule.position).flatMap((repeat) => repeat.rules)
    return { unit, rules: [...own, ...repeats] }
  })
}

export function writeRules(rules) {
  return rules
    .map(({ text, conditions, selectors, declarations, guard = '' }) => {
      const not = guard && `:not(:where(${guard}))`
      const body =
        text ??
        `${selectors.map((s) => s.element + not + s.pseudoElement).join()}{${declarations
          .map((d) => `${d.property}:${d.value}${d.important ? '!important' : ''}`)
          .join(';')}}`
      return conditions.reduceRight((inner, { name, prelude }) => `@${name} ${prelude}{${inner}}`, body)
    })
    .join('\n')
}
