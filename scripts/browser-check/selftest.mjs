// Proves each check catches a known fault and passes its counterpart. A wrong shared check misleads
// every later run, so run this after any change here: `node --test scripts/browser-check/selftest.mjs`.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, it } from 'node:test'
import { format } from './report.mjs'
import { check, findStory, ROOT, THEMES } from './run.mjs'

const known = (story, options) => check({ target: `scripts/browser-check/fixtures/Known.stories.jsx/${story}`, themes: ['default'], ...options })
const messages = (result, level = 'fail') => result.findings.filter((f) => f.level === level).map((f) => `${f.area}: ${f.message}`)
const has = (list, pattern) => assert.ok(list.some((line) => pattern.test(line)), `nothing matches ${pattern} in\n${list.join('\n') || '(none)'}`)
const hasNone = (list, pattern) => assert.ok(!list.some((line) => pattern.test(line)), `${pattern} matches in\n${list.join('\n')}`)

describe('contrast', () => {
  it('fails faint text and passes dark text', async () => {
    const failures = messages(await known('Contrast', { checks: ['contrast'] }))
    has(failures, /Faint words/)
    hasNone(failures, /Plain words/)
  })

  it('takes story args', async () => {
    assert.deepEqual(messages(await known('Contrast', { checks: ['contrast'], args: '{"color":"#111"}' })), [])
  })

  it('applies each theme, with the page background that goes with it', async () => {
    const result = await known('ContrastInDarkOnly', { checks: ['contrast'], themes: THEMES })
    const [finding, ...rest] = result.findings
    assert.equal(rest.length <= 3, true)
    assert.deepEqual(
      [...new Set(result.findings.flatMap((f) => f.themes))].sort(),
      THEMES.filter((theme) => theme.includes('dark')).sort(),
    )
    assert.equal(finding.level, 'fail')
  })

  it('has the same themes as the browser tests', () => {
    const source = readFileSync(path.join(ROOT, 'src/test-browser.tsx'), 'utf8')
    const list = /export const themes = \[([^\]]+)\]/.exec(source)[1]
    assert.deepEqual([...list.matchAll(/'([^']+)'/g)].map((m) => m[1]), THEMES)
  })
})

describe('focus', () => {
  it('fails a missing or faint indicator, even next to a ringed neighbor, and lists the order', async () => {
    const result = await known('FocusRings', { checks: ['focus'] })
    const failures = messages(result)
    has(failures, /"Bare": no visible focus indicator/)
    has(failures, /"Faint": focus indicator changes by less than 3:1/)
    has(failures, /"Bare radio": no visible focus indicator/)
    // Ringed, fading in, drawn on a sibling, or hidden until focused.
    hasNone(failures, /"Ringed|"Fading"|"Skip to content"/)
    assert.equal(failures.length, 3)
    assert.deepEqual(
      result.order.map((stop) => stop.name),
      ['Skip to content', 'Ringed', 'Bare', 'Ringed too', 'Faint', 'Fading', 'Ringed radio', 'Bare radio', 'Ringed zone'],
    )
  })

  it('measures stops that scroll each other out of view', async () => {
    const result = await known('Scrolling', { checks: ['focus'] })
    assert.deepEqual(messages(result), ['focus: button "Bare far down": no visible focus indicator (0px change)'])
    assert.equal(result.order.length, 5)
    assert.ok(result.order.filter((stop) => stop.indicator.ratio >= 3).length === 4)
  })

  it('walks a menu with the arrow keys', async () => {
    const result = await known('ArrowMenu', { checks: ['focus'] })
    assert.deepEqual(result.order.map((stop) => stop.name), ['Edit', 'Copy', 'Delete'])
    assert.deepEqual(messages(result), ['focus: menuitem "Copy": no visible focus indicator (0px change)'])
    assert.equal(result.arrows, true)
  })

  it('measures a ring under something that a neighbor draws over it', async () => {
    assert.deepEqual(messages(await known('Covered', { checks: ['focus'] })), [])
  })

  it('measures the stops of a dialog that holds one or two', async () => {
    assert.deepEqual(messages(await known('PairInDialog', { checks: ['focus'] })), ['focus: button "Bare": no visible focus indicator (0px change)'])
    assert.deepEqual(messages(await known('Only', { checks: ['focus'] })), ['focus: button "Bare": no visible focus indicator (0px change)'])
  })

  it('lists options that only a highlight moves through, without calling it a trap', async () => {
    const result = await known('VirtualList', { checks: ['focus'] })
    assert.deepEqual(messages(result), [])
    has(messages(result, 'unknown'), /2 item\(s\) of an open list or menu never had focus: .*France/)
  })

  it('finds a control that keeps focus', async () => {
    has(messages(await known('TabTrap', { checks: ['focus'] })), /doesn't move focus past button "Sticky"/)
  })

  it('finds a tab cycle that never leaves the page', async () => {
    has(messages(await known('TabCycle', { checks: ['focus'] })), /cycles back to button "First"/)
  })

  it('warns about a positive tabindex', async () => {
    has(messages(await known('TabIndex', { checks: ['focus'] }), 'warn'), /"Jumps ahead" has tabindex=3/)
  })
})

describe('reflow', () => {
  const reflowOf = async (story, level) => messages(await known(story, { checks: ['reflow'] }), level)

  it('fails a page that scrolls sideways', async () => {
    const failures = await reflowOf('TooWide')
    has(failures, /scrolls sideways by \d+px/)
    has(failures, /off the screen: .*A fixed 600px block/)
  })

  it('fails a fixed panel wider than the screen', async () => {
    has(await reflowOf('TooWideAndFixed'), /off the screen: .*A fixed panel/)
  })

  it('fails hidden text and warns about an ellipsis', async () => {
    const result = await known('CutOff', { checks: ['reflow'] })
    has(messages(result), /text cut off: .*A sentence far too long/)
    has(messages(result), /text cut off: .*A paragraph inside/)
    has(messages(result, 'warn'), /ellipsis: .*A title/)
  })

  it('warns about words in a box that scrolls sideways', async () => {
    has(await reflowOf('ScrollsSideways', 'warn'), /scrolls sideways in its own box: .*Words that have to be/)
  })

  it('passes wrapping text, a scrolling box and screen reader text', async () => {
    const result = await known('Reflows', { checks: ['reflow'] })
    assert.deepEqual(result.findings, [])
    has([...result.scrollers], /scrolls 60\dpx/)
  })
})

describe('accessibility tree', () => {
  it('fails a control with no name and dumps the rest', async () => {
    const result = await known('Unnamed', { checks: ['tree'] })
    assert.deepEqual(messages(result), ['tree: a button has no accessible name'])
    has(result.tree, /button "Close"/)
  })
})

describe('decorations', () => {
  it('asks nothing of a drawing in a progress bar or of a flag', async () => {
    assert.deepEqual((await known('Decorations', { checks: ['contrast', 'tree'] })).findings, [])
  })
})

describe('overlays', () => {
  it('checks inside the open overlay and leaves out the inert page behind it', async () => {
    const result = await known('Overlay', { open: ['Open'], themes: ['default', 'dark'] })
    const failures = messages(result)
    has(failures, /Faint inside/)
    hasNone(failures, /Behind the dialog/)
    has(failures, /"Bare inside": no visible focus indicator/)
    has(messages(result, 'warn'), /scrolls sideways in its own box: div\.rudi-dialog__body/)
    has(result.tree, /^dialog "Known faults"/)
    assert.ok(result.order.some((stop) => stop.name === 'Bare inside'))
    hasNone(failures, /keyboard trap/)
  })

  it('refuses to pass when the trigger opens nothing', async () => {
    await assert.rejects(known('Overlay', { open: ['Does nothing'] }), /changed nothing/)
  })

  it('refuses to pass when there is no such trigger', async () => {
    await assert.rejects(known('Overlay', { open: ['Missing'] }), /nothing matches "Missing".*"Open"/)
  })
})

describe('broken pages', () => {
  it('refuses a story that throws', async () => {
    await assert.rejects(known('Throws'), /rendered nothing.*Broken on purpose/)
  })

  it('fails on a console error', async () => {
    has(messages(await known('LogsAnError', { checks: ['reflow'] })), /page: Something went wrong/)
  })
})

describe('command line', () => {
  const run = (...args) => spawnSync(process.execPath, ['scripts/browser-check.mjs', ...args], { cwd: ROOT, encoding: 'utf8' })
  const fixture = (story) => `scripts/browser-check/fixtures/Known.stories.jsx/${story}`

  it('exits 1 on a failure, with failures before the details', () => {
    const { status, stdout } = run(fixture('Unnamed'), '--themes', 'default')
    assert.equal(status, 1)
    assert.ok(stdout.indexOf('FAILURES') < stdout.indexOf('FOCUS ORDER'))
  })

  it('exits 2 on an unknown theme, check or component', () => {
    for (const args of [['Button', '--themes', 'drak'], ['Button', '--checks', 'color'], ['Buton']]) {
      assert.equal(run(...args).status, 2, args.join(' '))
    }
  })

  it('finds a story by name, id or path, in file order', () => {
    const file = 'src/components/Drawer/Drawer.stories.tsx'
    for (const target of ['Drawer', 'drawer/default', 'components-overlays-drawer--default', file]) {
      assert.deepEqual([findStory(target).file, findStory(target).story], [file, 'Default'], target)
    }
    assert.equal(findStory('components-overlays-drawer--long-content').story, 'LongContent')
  })

  it('keeps a long report under 20 kB, with the failures kept', () => {
    const many = Array.from({ length: 500 }, (_, i) => ({ level: 'fail', area: 'contrast', message: `element ${i} ${'x'.repeat(200)}`, themes: ['dark'] }))
    const report = format(
      { options: { file: 'f', story: 's', names: ['s'], open: [], press: [], checks: ['tree'], themes: ['default', 'dark'] }, findings: many, order: [], tree: many.map((f) => f.message), scrollers: new Set() },
      1,
    )
    assert.ok(report.length < 20_000, `${report.length} characters`)
    assert.match(report, /element 0 /)
  })
})

// Added by rudi-a11y on 2026-12-28. Each was a false pass, or a false failure, when written. A fix
// may report these another way than asserted here, but none may stay silent.
describe('review gaps', () => {
  const every = (result) => result.findings.map((f) => `${f.level} ${f.area}: ${f.message}`)
  const failsOn = async (story, check, pattern) => has(messages(await known(story, { checks: [check] })), pattern)

  it('fails text the same color as its background', () => failsOn('Invisible', 'contrast', /Invisible words/))

  it('checks, or lists as not checked, text scrolled out of view in a dialog', async () => {
    has(every(await known('ScrolledOutInDialog', { checks: ['contrast'] })), /Faint at the end/)
  })

  it('finds a control in a dialog that keeps focus', () => failsOn('SwallowsTabInDialog', 'focus', /First/))

  it('walks the stops before the one that starts with focus', () => failsOn('StartsInTheMiddle', 'focus', /"Bare before": no visible focus indicator/))

  it('walks past, or reports, a stop that drops focus', () => failsOn('DropsFocus', 'focus', /Blurs itself|Never measured/))

  it('fails a focusable control inside aria-hidden', async () => {
    assert.ok(messages(await known('HiddenButFocusable', { checks: ['focus', 'tree'] })).length)
  })

  it('fails a tab stop with no role or name', async () => {
    assert.ok(messages(await known('FocusableWithoutName', { checks: ['focus', 'tree'] })).length)
  })

  it('fails an image and a radio group with no name', async () => {
    const failures = messages(await known('UnnamedImageAndGroup', { checks: ['tree'] }))
    has(failures, /image/)
    has(failures, /radiogroup/)
  })

  it('fails a control wholly past the edge of a fixed bar', () => failsOn('WhollyOffScreen', 'reflow', /Delete/))

  it('fails a control below the screen that nothing scrolls to', () => failsOn('CutOffBelow', 'reflow', /Accept/))

  it('refuses to pass when the trigger changes the page but opens nothing', async () => {
    await assert.rejects(known('Counter', { open: ['Add one'], checks: ['tree'] }))
  })

  it('opens a trigger by its visible text, or says what its name is', async () => {
    try {
      await known('LabelledTrigger', { open: ['Choose a color'], checks: ['tree'] })
    } catch (error) {
      assert.match(error.message, /Choose a color Favorite color/)
    }
  })

  it('does not headline PASS when something went unchecked', () => {
    const findings = [{ level: 'unknown', area: 'contrast', message: 'p: cannot tell', themes: ['default'] }]
    const report = format(
      { options: { file: 'f', story: 's', names: ['s'], open: [], press: [], checks: ['contrast'], themes: ['default'] }, findings, order: [], tree: [], scrollers: new Set() },
      1,
    )
    assert.doesNotMatch(report, /^PASS\./m)
  })
})

// Added by rudi-a11y on 2026-12-28, after the first fixes. Each still passed, or failed wrongly.
describe('review gaps, round 2', () => {
  const failsOn = async (story, pattern) => has(messages(await known(story, { checks: ['focus'] })), pattern)

  it('fails a dialog that cycles between some of its stops', () => failsOn('CycleInDialog', /trap/))

  it('fails a trap in a dialog that is not modal', () => failsOn('TrapInNonModalDialog', /trap/))

  it('fails a trap in a list that sits in the page', () => failsOn('TrapInInlineListbox', /trap/))

  it('fails a tab cycle met after the walk has passed the end of the page', () => failsOn('CycleAfterAutofocus', /trap/))

  it('fails an editable box with no name', () => failsOn('UnnamedEditable', /takes focus with no/))

  it('opens a dialog that was in the DOM all along', async () => {
    await known('KeptMounted', { open: ['Show help'], checks: ['tree'] })
  })
})
