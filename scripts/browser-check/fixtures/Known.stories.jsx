// Stories with a known fault each, so `selftest.mjs` can show that every check catches its own.
// Colors are literal wherever a theme must not change the result.
import { useRef, useState } from 'react'
import { RudiDialog } from '../../../src/components/Dialog/Dialog'

export default { title: 'BrowserCheck/Known' }

const white = { background: '#fff', color: '#111', padding: 12 }
const row = { display: 'flex', gap: 4, alignItems: 'center', flexWrap: 'wrap' }

const rings = (
  <style>{`
    .k { font: inherit; color: #111; background: #fff; border: 1px solid #555; padding: 6px 10px; }
    .k:focus { outline: none; }
    .k-good:focus-visible { outline: 3px solid #0000cc; outline-offset: 2px; }
    .k-faint:focus-visible { outline: 3px solid #e4e4e4; outline-offset: 2px; }
    .k-fading { outline: 3px solid transparent; transition: outline-color 400ms; }
    .k-fading:focus-visible { outline: 3px solid #0000cc; }
    .k-radio input { position: absolute; opacity: 0; width: 1px; height: 1px; }
    .k-radio span { display: inline-block; width: 16px; height: 16px; border: 1px solid #555; border-radius: 50%; vertical-align: middle; }
    .k-radio-good input:focus-visible + span { outline: 2px solid #0000cc; outline-offset: 2px; }
    .k-zone:focus-within { outline: 2px solid #0000cc; }
    .k-skip { position: absolute; left: -9999px; }
    .k-skip:focus { position: static; }
  `}</style>
)

export const Contrast = {
  render: ({ color = '#999' }) => (
    <div style={white}>
      <p style={{ color }}>Faint words</p>
      <p>Plain words</p>
    </div>
  ),
}

/** Dark text on the page's own background: fine in a light theme, not in a dark one. */
export const ContrastInDarkOnly = {
  render: () => <p style={{ color: '#222' }}>Dark words</p>,
}

export const FocusRings = {
  render: () => (
    <div style={{ ...white, ...row }}>
      {rings}
      <a className="k k-good k-skip" href="#content">Skip to content</a>
      <button className="k k-good">Ringed</button>
      <button className="k">Bare</button>
      <button className="k k-good">Ringed too</button>
      <button className="k k-faint">Faint</button>
      <button className="k k-fading">Fading</button>
      <label className="k-radio k-radio-good"><input type="radio" name="a" /><span /> Ringed radio</label>
      <label className="k-radio"><input type="radio" name="b" /><span /> Bare radio</label>
      {/* As a drop zone is built: a button nobody sees, with the ring on the box around it. */}
      <div className="k-zone" style={{ padding: 20 }}>
        <span style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)' }}>
          <button>Ringed zone</button>
        </span>
        Drop files here
      </div>
    </div>
  ),
}

/** Stops far enough apart that each one scrolls the last out of view, on the page and in a box. */
export const Scrolling = {
  render: () => (
    <div style={white}>
      {rings}
      <button className="k k-good">Top</button>
      <div style={{ height: 1500 }} />
      <button className="k">Bare far down</button>
      <div style={{ height: 1500 }} />
      <div style={{ height: 120, overflow: 'auto' }}>
        <button className="k k-good">In a box</button>
        <div style={{ height: 600 }} />
        <button className="k k-good">Far down the box</button>
      </div>
      <div style={{ height: 1500 }} />
      <button className="k k-good">Bottom</button>
    </div>
  ),
}

/** A menu that Tab can't move through, with one item that shows no focus. */
export const ArrowMenu = {
  render: () => {
    const move = (event) => {
      if (event.key === 'Tab') event.preventDefault()
      if (event.key === 'ArrowDown') event.target.nextElementSibling?.focus()
    }
    return (
      <div role="menu" aria-label="Actions" style={{ ...white, ...row }} onKeyDown={move} ref={(menu) => menu?.firstElementChild.focus()}>
        <button role="menuitem" tabIndex={-1} className="k k-good">Edit</button>
        <button role="menuitem" tabIndex={-1} className="k">Copy</button>
        <button role="menuitem" tabIndex={-1} className="k k-good">Delete</button>
        {rings}
      </div>
    )
  },
}

/** A skip link drawn over the control after it, which must not hide that control's ring. */
export const Covered = {
  render: () => (
    <div style={white}>
      {rings}
      <style>{`.k-over { position: absolute; left: -9999px; background: #111; color: #fff; } .k-over:focus { left: 0; top: 0; width: 200px; height: 60px; }`}</style>
      <a className="k-over" href="#content">Skip to content</a>
      <button className="k k-good">Under the link</button>
      <button className="k k-good">Beside</button>
    </div>
  ),
}

/** Two stops that trap focus, so there is no third to compare with. */
export const PairInDialog = {
  render: () => (
    <div role="dialog" aria-label="Confirm" tabIndex={-1} style={{ ...white, ...row }} onKeyDown={(e) => {
      if (e.key !== 'Tab') return
      e.preventDefault()
      const { nextElementSibling, previousElementSibling } = e.target
      ;(nextElementSibling?.tagName === 'BUTTON' ? nextElementSibling : previousElementSibling).focus()
    }} ref={(dialog) => dialog?.querySelector('button').focus()}>
      {rings}
      <button className="k k-good">Ringed</button>
      <button className="k">Bare</button>
    </div>
  ),
}

/** One stop, and focus can't leave it. */
export const Only = {
  render: () => (
    <div role="dialog" aria-label="Notice" tabIndex={-1} style={white} onKeyDown={(e) => e.key === 'Tab' && e.preventDefault()} ref={(dialog) => dialog?.querySelector('button').focus()}>
      {rings}
      <button className="k">Bare</button>
    </div>
  ),
}

export const TabTrap = {
  render: () => (
    <div style={white}>
      {rings}
      <button className="k k-good" onKeyDown={(e) => e.key === 'Tab' && e.preventDefault()}>Sticky</button>
      <button className="k k-good">Unreachable</button>
    </div>
  ),
}

export const TabCycle = {
  render: () => (
    <div style={white}>
      {rings}
      <button className="k k-good" id="first">First</button>
      <button
        className="k k-good"
        onKeyDown={(e) => {
          if (e.key !== 'Tab') return
          e.preventDefault()
          document.getElementById('first').focus()
        }}
      >
        Second
      </button>
      <button className="k k-good">Third</button>
    </div>
  ),
}

export const TabIndex = {
  render: () => (
    <div style={white}>
      {rings}
      <button className="k k-good">Plain</button>
      <button className="k k-good" tabIndex={3}>Jumps ahead</button>
    </div>
  ),
}

export const TooWide = {
  render: () => <div style={{ width: 600, background: '#eee' }}>A fixed 600px block</div>,
}

/** A fixed element doesn't make the page scroll, so only its box gives it away. */
export const TooWideAndFixed = {
  render: () => <div style={{ position: 'fixed', top: 0, left: 0, width: 500 }}>A fixed panel</div>,
}

export const CutOff = {
  render: () => (
    <>
      <div style={{ overflow: 'hidden', whiteSpace: 'nowrap', width: 120 }}>A sentence far too long for its box</div>
      <div style={{ overflow: 'hidden', width: 120 }}>
        <p style={{ width: 400, margin: 0 }}>A paragraph inside a box that hides it</p>
      </div>
      <div style={{ overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis', width: 120 }}>A title that gets an ellipsis</div>
    </>
  ),
}

export const ScrollsSideways = {
  render: () => (
    <div style={{ overflowX: 'auto' }}>
      <p style={{ width: 600 }}>Words that have to be scrolled to</p>
    </div>
  ),
}

export const Reflows = {
  render: () => (
    <>
      <p>Words that wrap onto as many lines as they need to fit the width of the page they are on.</p>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: 600 }}>
          <tbody>
            <tr>
              <td>A wide table in a box that scrolls</td>
            </tr>
          </tbody>
        </table>
      </div>
      <span style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)' }}>For screen readers only</span>
    </>
  ),
}

export const Unnamed = {
  render: () => (
    <div style={white}>
      {rings}
      <button className="k k-good"><svg width="16" height="16" aria-hidden="true" /></button>
      <button className="k k-good" aria-label="Close">x</button>
    </div>
  ),
}

/** A fault of each kind behind a trigger, in a portal, plus one behind it that is inert once open. */
export const Overlay = {
  render: () => {
    const [isOpen, setOpen] = useState(false)
    return (
      <div style={white}>
        {rings}
        <p style={{ color: '#999' }}>Behind the dialog</p>
        <button className="k k-good" onClick={() => setOpen(true)}>Open</button>
        <button className="k k-good">Does nothing</button>
        <RudiDialog isOpen={isOpen} onClose={() => setOpen(false)} title="Known faults">
          <div style={white}>
            {rings}
            <p style={{ color: '#aaa' }}>Faint inside</p>
            <button className="k">Bare inside</button>
            <div style={{ width: 500 }}>Wide inside</div>
          </div>
        </RudiDialog>
      </div>
    )
  },
}

/** As a searchable select: focus stays on the field, and the arrow keys move a highlight, not focus. */
export const VirtualList = {
  render: () => (
    <div role="dialog" aria-label="Pick" tabIndex={-1} style={white} ref={(dialog) => dialog?.querySelector('input').focus()}>
      {rings}
      <input className="k k-good" aria-label="Search" onKeyDown={(e) => e.key === 'Tab' && e.preventDefault()} />
      <div role="listbox" aria-label="Places">
        <div role="option" aria-selected="false">France</div>
        <div role="option" aria-selected="false">Spain</div>
      </div>
    </div>
  ),
}

/** A drawing inside a progress bar is presentational, and a flag brings its own colors. */
export const Decorations = {
  render: () => (
    <div style={white}>
      <div role="progressbar" aria-label="Loading" aria-valuenow={40}>
        <svg width="16" height="16" />
      </div>
      <p>
        <span>{'\u{1F1EB}\u{1F1F7}'}</span> France
      </p>
    </div>
  ),
}

export const Throws = {
  render: () => {
    throw new Error('Broken on purpose')
  },
}

export const LogsAnError = {
  render: () => {
    console.error('Something went wrong')
    return <p>Rendered</p>
  },
}

// Added by rudi-a11y on 2026-12-28. Each of these passed, and shouldn't have. --------------------

/** White on white. axe calls 1:1 "incomplete", not a violation. */
export const Invisible = {
  render: () => (
    <div style={white}>
      <p style={{ color: '#fff' }}>Invisible words</p>
    </div>
  ),
}

/** Faint text that has to be scrolled to inside a dialog. axe doesn't look at it. */
export const ScrolledOutInDialog = {
  render: () => (
    <RudiDialog isOpen onClose={() => {}} title="Long">
      <div style={{ height: 1600 }}>Top of a long body</div>
      <p style={{ color: '#aaa' }}>Faint at the end</p>
    </RudiDialog>
  ),
}

export const SwallowsTabInDialog = {
  render: () => (
    <div role="dialog" aria-label="Edit" tabIndex={-1} style={white} ref={(dialog) => dialog?.querySelector('button').focus()}>
      {rings}
      <button className="k k-good" onKeyDown={(e) => e.key === 'Tab' && e.preventDefault()}>First</button>
      <button className="k">Second</button>
      <button className="k">Third</button>
    </div>
  ),
}

/** Focus starts in the middle, so the walk reaches the end of the page and never comes back round. */
export const StartsInTheMiddle = {
  render: () => (
    <div style={white}>
      {rings}
      <button className="k">Bare before</button>
      <button className="k k-good" ref={(button) => button?.focus()}>Starts here</button>
      <button className="k k-good">After</button>
    </div>
  ),
}

export const DropsFocus = {
  render: () => (
    <div style={white}>
      {rings}
      <button className="k k-good">First</button>
      <button className="k" onFocus={(e) => e.target.blur()}>Blurs itself</button>
      <button className="k">Never measured</button>
    </div>
  ),
}

export const HiddenButFocusable = {
  render: () => (
    <div style={white}>
      {rings}
      <button className="k k-good">Plain</button>
      <div aria-hidden="true">
        <button className="k k-good">Hidden from AT</button>
      </div>
    </div>
  ),
}

export const FocusableWithoutName = {
  render: () => (
    <div style={white}>
      {rings}
      <div tabIndex={0} className="k k-good" />
    </div>
  ),
}

export const UnnamedImageAndGroup = {
  render: () => (
    <div style={white}>
      <img src="data:image/gif;base64,R0lGODlhAQABAIAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==" width="40" height="40" />
      <div role="radiogroup">
        <label>
          <input type="radio" /> One
        </label>
      </div>
    </div>
  ),
}

/** The second button is wholly past the right edge, and a fixed bar doesn't make the page scroll. */
export const WhollyOffScreen = {
  render: () => (
    <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, display: 'flex', gap: 16 }}>
      <button style={{ flex: '0 0 312px' }}>Cancel</button>
      <button style={{ flex: '0 0 120px' }}>Delete</button>
    </div>
  ),
}

/** As a dialog with no scrolling body: the button is below the screen and nothing scrolls to it. */
export const CutOffBelow = {
  render: () => (
    <div style={{ position: 'fixed', inset: 0, overflow: 'hidden' }}>
      <div style={{ height: 900 }}>Terms</div>
      <button>Accept</button>
    </div>
  ),
}

/** The button changes the page but opens nothing. */
export const Counter = {
  render: () => {
    const [count, setCount] = useState(0)
    return (
      <div style={white}>
        {rings}
        <button className="k k-good" aria-label="Add one" onClick={() => setCount(count + 1)}>
          {count}
        </button>
      </div>
    )
  },
}

/** Named as a select trigger is: by its value and then its label. */
export const LabelledTrigger = {
  render: () => {
    const [isOpen, setOpen] = useState(false)
    return (
      <div style={white}>
        {rings}
        <span id="trigger-label">Favorite color</span>
        <button id="trigger" aria-labelledby="trigger trigger-label" className="k k-good" onClick={() => setOpen(true)}>
          Choose a color
        </button>
        {isOpen && <p>Open</p>}
      </div>
    )
  },
}

// Added by rudi-a11y on 2026-12-28, round 2. -----------------------------------------------------

const tabTo = (id) => (e) => {
  if (e.key !== 'Tab' || e.shiftKey) return
  e.preventDefault()
  document.getElementById(id).focus()
}

/** A dialog that cycles between two of its four stops. */
export const CycleInDialog = {
  render: () => (
    <div role="dialog" aria-modal="true" aria-label="Edit" tabIndex={-1} style={white} ref={(dialog) => dialog && !dialog.contains(document.activeElement) && dialog.focus()}>
      {rings}
      <button id="cycle-one" className="k k-good">One</button>
      <button className="k k-good" onKeyDown={tabTo('cycle-one')}>Two</button>
      <button className="k">Three</button>
      <button className="k">Four</button>
    </div>
  ),
}

/** Not modal, so the page's other stops must stay reachable. */
export const TrapInNonModalDialog = {
  render: () => (
    <div style={white}>
      {rings}
      <div role="dialog" aria-label="Chat">
        <button className="k k-good" onKeyDown={(e) => e.key === 'Tab' && e.preventDefault()}>Sticky</button>
      </div>
      <button className="k">After the dialog</button>
    </div>
  ),
}

/** A list that sits in the page isn't an overlay. */
export const TrapInInlineListbox = {
  render: () => (
    <div style={white}>
      {rings}
      <div role="listbox" aria-label="Files">
        <div role="option" aria-selected="false" tabIndex={0} className="k k-good" onKeyDown={(e) => e.key === 'Tab' && e.preventDefault()}>Sticky option</div>
      </div>
      <button className="k">After the list</button>
    </div>
  ),
}

/** The page ends once before the walk meets the cycle. */
export const CycleAfterAutofocus = {
  render: () => {
    const focused = useRef(false)
    return (
      <div style={white}>
        {rings}
        <button id="page-cycle-one" className="k k-good">Cycle one</button>
        <button className="k k-good" onKeyDown={tabTo('page-cycle-one')}>Cycle two</button>
        <button className="k">Beyond</button>
        <button
          className="k k-good"
          ref={(button) => {
            if (!button || focused.current) return
            focused.current = true
            button.focus()
          }}
        >
          Starts here
        </button>
      </div>
    )
  },
}

/** An editable box is focusable with no tabindex, as a scrolling box is, but it takes input. */
export const UnnamedEditable = {
  render: () => (
    <div style={white}>
      {rings}
      <div contentEditable suppressContentEditableWarning className="k k-good" style={{ width: 200, minHeight: 20 }} />
    </div>
  ),
}

/** A dialog that is always in the DOM, and hidden until asked for. */
export const KeptMounted = {
  render: () => {
    const [isOpen, setOpen] = useState(false)
    return (
      <div style={white}>
        {rings}
        <button className="k k-good" onClick={() => setOpen(true)}>Show help</button>
        <div role="dialog" aria-label="Help" hidden={!isOpen}>
          <button className="k k-good">Close</button>
        </div>
      </div>
    )
  },
}
