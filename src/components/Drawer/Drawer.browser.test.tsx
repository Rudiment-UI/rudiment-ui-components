import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { addStyle, centerOf, emulateMedia, mouse, mount, press, settle } from '../../test-browser'
import { RudiDrawer } from './Drawer'
import { RudiDialog } from '../Dialog/Dialog'
import { RudiButton } from '../Button/Button'
import { RudiImage } from '../Image/Image'
import { RudiMenu } from '../Menu/Menu'
import { RudiMenuItem } from '../Menu/MenuItem'
import { RudiMenuTrigger } from '../Menu/MenuTrigger'
import { RudiSelect } from '../Select/Select'
import { RudiOption } from '../Select/Option'
import { RudiSwitch } from '../Switch/Switch'

const errors: unknown[] = []
const record = (event: ErrorEvent) => {
  errors.push(event.message)
  event.preventDefault()
}
beforeEach(() => {
  errors.length = 0
  window.addEventListener('error', record)
  vi.spyOn(console, 'error')
})
afterEach(() => {
  window.removeEventListener('error', record)
  expect(errors).toEqual([])
  expect(console.error).not.toHaveBeenCalled()
  vi.restoreAllMocks()
})

/** Long enough that a closing drawer is still there for the whole test. */
const slowMotion = () => addStyle(':root { --rudi-component-drawer-duration: 30s; }')
const finishMotion = async () => {
  document.getAnimations().forEach((animation) => animation.finish())
  await settle()
}

const overlay = () => document.querySelector<HTMLElement>('.rudi-drawer__overlay')
const panel = () => document.querySelector<HTMLElement>('.rudi-drawer')!
const button = (name: string) => [...document.querySelectorAll('button')].find((element) => element.textContent === name)!
const closeButton = () => document.querySelector<HTMLElement>('.rudi-drawer [aria-label="Close"]')!
const focused = () => document.activeElement
const focusIsInDrawer = () => !!focused()?.closest('.rudi-drawer')

/** The drawer has been told to close, and hasn't gone yet. */
function expectLeaving() {
  expect(overlay()?.dataset.exiting).toBe('true')
}

let count = { save: 0, close: 0, picture: 0, toggle: 0 }
let setOpen: (isOpen: boolean) => void

const picture = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="4" height="1"/>'

function Page() {
  const [isOpen, set] = useState(false)
  setOpen = set
  const save = () => {
    count.save++
    set(false)
  }
  return (
    <>
      <RudiButton onPress={() => set(true)}>Edit</RudiButton>
      <RudiDrawer
        isOpen={isOpen}
        onClose={() => {
          count.close++
          set(false)
        }}
        title="Edit shipment"
      >
        <RudiSwitch onChange={() => count.toggle++}>Notify</RudiSwitch>
        {/* The image turns pointer events back on for a button in its overlay. */}
        <RudiImage
          src={picture}
          alt=""
          aspectRatio="4 / 1"
          overlay={
            <RudiButton
              onPress={() => {
                count.picture++
                set(false)
              }}
            >
              Use photo
            </RudiButton>
          }
        />
        <RudiDrawer.Footer>
          <RudiButton onPress={save}>Save</RudiButton>
          <RudiButton>Cancel</RudiButton>
        </RudiDrawer.Footer>
      </RudiDrawer>
    </>
  )
}

/** Mounts a page and opens its drawer from the keyboard, with the entrance over. */
async function open(page: React.ReactElement = <Page />, from = 'Edit') {
  count = { save: 0, close: 0, picture: 0, toggle: 0 }
  slowMotion()
  mount(page)
  await settle()
  button(from).focus()
  await press('{Enter}')
  await finishMotion()
  expect(focusIsInDrawer()).toBe(true)
}

const twice: [string, (target: HTMLElement) => Promise<void>][] = [
  [
    'a double click',
    async (target) => {
      const { x, y } = centerOf(target)
      await mouse.click(x, y)
      await mouse.click(x, y)
    },
  ],
  [
    'two presses of Enter',
    async (target) => {
      target.focus()
      await press('{Enter}')
      await press('{Enter}')
    },
  ],
  [
    'two presses of Space',
    async (target) => {
      target.focus()
      await press(' ')
      await press(' ')
    },
  ],
  [
    'a held Enter',
    async (target) => {
      target.focus()
      await press('{Enter>4/}')
    },
  ],
  [
    // A screen reader's press is a click with no pointer or key behind it.
    'two screen reader clicks',
    async (target) => {
      target.click()
      await settle()
      target.click()
      await settle()
    },
  ],
  [
    // The keyup of this Space has no click to come, so the next click is a press of its own.
    'Space, then a screen reader click',
    async (target) => {
      target.focus()
      await press(' ')
      target.click()
      await settle()
    },
  ],
]

describe('a press on a drawer that is closing', () => {
  it.each(twice)('runs a footer button’s action once for %s', async (_, act) => {
    await open()
    await act(button('Save'))
    expectLeaving()
    expect(count.save).toBe(1)
    await finishMotion()
    expect(overlay()).toBeNull()
    expect(focused()).toBe(button('Edit'))
  })

  it.each(twice)('calls onClose once for %s on the close button', async (_, act) => {
    await open()
    await act(closeButton())
    expectLeaving()
    expect(count.close).toBe(1)
    await finishMotion()
    expect(focused()).toBe(button('Edit'))
  })

  it.each(twice)('runs once for %s on a button that takes pointer events back', async (_, act) => {
    await open()
    await act(button('Use photo'))
    expect(count.picture).toBe(1)
  })

  // The closing overlay takes no pointer events, so only the page being inert stops the second click.
  it('does not let a double click through to the page behind', async () => {
    let behind = 0
    function Covered() {
      const [isOpen, set] = useState(false)
      return (
        <>
          <RudiButton onPress={() => set(true)}>Edit</RudiButton>
          <button style={{ position: 'fixed', inset: 0 }} onClick={() => behind++}>
            Behind
          </button>
          <RudiDrawer isOpen={isOpen} onClose={() => set(false)} title="Shipment">
            <RudiDrawer.Footer>
              <RudiButton onPress={() => set(false)}>Save</RudiButton>
            </RudiDrawer.Footer>
          </RudiDrawer>
        </>
      )
    }
    await open(<Covered />)
    const { x, y } = centerOf(button('Save'))
    await mouse.click(x, y)
    await mouse.click(x, y)
    expectLeaving()
    expect(behind).toBe(0)
    await finishMotion()
    // The same click reaches the page once the drawer has gone, so the button really was underneath.
    await mouse.click(x, y)
    expect(behind).toBe(1)
  })

  it('ignores a key that was already waiting behind a keyup', async () => {
    await open()
    await press('{Escape}')
    const save = button('Save')
    save.dispatchEvent(new KeyboardEvent('keyup', { key: ' ', bubbles: true }))
    // False when the guard cancels it. No timer can have run yet.
    expect(save.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }))).toBe(false)
  })

  it('leaves a form control as it was', async () => {
    await open()
    const toggle = document.querySelector<HTMLInputElement>('input[role="switch"]')!
    await press('{Escape}')
    expectLeaving()
    toggle.click()
    toggle.focus()
    await press(' ')
    expect(toggle.checked).toBe(false)
    expect(count.toggle).toBe(0)
  })

  it('still lets Tab move and ignores Escape, as before', async () => {
    await open()
    await press('{Escape}')
    button('Save').focus()
    await press('{Tab}')
    expect(focused()).toBe(button('Cancel'))
    await press('{Escape}')
    expect(count.close).toBe(1)
  })

  it('takes presses again once it has gone and been opened anew', async () => {
    await open()
    button('Save').focus()
    await press('{Enter}')
    await finishMotion()
    await press('{Enter}')
    await finishMotion()
    button('Save').focus()
    await press('{Enter}')
    expect(count.save).toBe(2)
  })

  it('takes presses again when the app reopens it while it slides out', async () => {
    await open()
    await press('{Escape}')
    expectLeaving()
    setOpen(true)
    await settle()
    expect(overlay()!.dataset.exiting).toBeUndefined()
    expect(focusIsInDrawer()).toBe(true)
    button('Save').focus()
    await press('{Enter}')
    expect(count.save).toBe(1)
  })

  it('has focus back at once when motion is reduced', async () => {
    await emulateMedia({ 'prefers-reduced-motion': 'reduce' })
    await open()
    await press('{Escape}')
    expect(overlay()).toBeNull()
    expect(focused()).toBe(button('Edit'))
  })

  // The question about closing reopens the drawer behind itself, say to save first, and stays open.
  it('leaves a dialog usable that reopens the drawer and stays open', async () => {
    let answers = 0
    function Guard() {
      const [isOpen, set] = useState(false)
      const [isAsking, setAsking] = useState(false)
      return (
        <>
          <RudiButton onPress={() => set(true)}>Edit</RudiButton>
          <RudiDrawer
            isOpen={isOpen}
            onClose={() => {
              set(false)
              setAsking(true)
            }}
            title="Edit"
          >
            <input aria-label="Reference" />
          </RudiDrawer>
          <RudiDialog isOpen={isAsking} onClose={() => setAsking(false)} title="Discard?">
            <RudiButton
              onPress={() => {
                answers++
                set(true)
              }}
            >
              Save first
            </RudiButton>
          </RudiDialog>
        </>
      )
    }
    await open(<Guard />)
    await press('{Escape}')
    await settle()
    button('Save first').focus()
    await press('{Enter}')
    await finishMotion()
    expect(button('Save first').closest('[inert]')).toBeNull()
    expect(focused()).toBe(button('Save first'))
    await press('{Enter}')
    expect(answers).toBe(2)
    await press('{Escape}')
    expect(document.querySelector('.rudi-dialog')).toBeNull()
  })
})

// A press already under way when the drawer starts closing runs to its end. Space submits or resets
// with a click that follows keyup, so ignoring either one loses the form.
describe('a Space press that began before the drawer started closing', () => {
  let submits = 0
  beforeEach(() => {
    submits = 0
  })

  function Form() {
    const [isOpen, set] = useState(false)
    setOpen = set
    return (
      <>
        <RudiButton onPress={() => set(true)}>Edit</RudiButton>
        <RudiDrawer isOpen={isOpen} onClose={() => set(false)} title="Shipment">
          <form
            id="shipment"
            onSubmit={(event) => {
              event.preventDefault()
              submits++
            }}
          >
            <input aria-label="Name" />
          </form>
          <RudiDrawer.Footer>
            <RudiButton type="submit" form="shipment" onPress={() => set(false)}>
              Done
            </RudiButton>
          </RudiDrawer.Footer>
        </RudiDrawer>
      </>
    )
  }

  // Firefox hasn't rendered the closing drawer by the keyup of a press that closes it, so this is
  // the order that takes all three engines through that keyup and click.
  it('still submits when the app closes the drawer while Space is down', async () => {
    await open(<Form />)
    button('Done').focus()
    await press('{ >}')
    setOpen(false)
    await settle()
    expectLeaving()
    await press('{/ }')
    expect(submits).toBe(1)
  })

  it('submits after an ignored Space was let go once the app had reopened the drawer', async () => {
    await open(<Form />)
    await press('{Escape}')
    button('Done').focus()
    await press('{ >}')
    setOpen(true)
    await settle()
    await press('{/ }')
    expect(submits).toBe(0)
    await press(' ')
    expect(submits).toBe(1)
  })
})

describe('focus when a drawer closes', () => {
  it('returns to the trigger when the app closes the drawer under an open list', async () => {
    function Listed() {
      const [isOpen, set] = useState(false)
      setOpen = set
      return (
        <>
          <RudiButton onPress={() => set(true)}>Edit</RudiButton>
          <RudiDrawer isOpen={isOpen} onClose={() => set(false)} title="Shipment">
            <RudiSelect label="Carrier">
              <RudiOption key="dhl">DHL</RudiOption>
            </RudiSelect>
          </RudiDrawer>
        </>
      )
    }
    await open(<Listed />)
    document.querySelector<HTMLElement>('.rudi-select__trigger')!.focus()
    await press('{Enter}')
    expect(document.querySelector('[role="listbox"]')).not.toBeNull()
    setOpen(false)
    await settle()
    await finishMotion()
    await settle()
    expect(overlay()).toBeNull()
    expect(focused()).toBe(button('Edit'))
  })

  // The focused item is in a popover outside the drawer's own elements when the drawer starts to close.
  it('returns to the trigger when a menu item inside the drawer closes it', async () => {
    function Archive() {
      const [isOpen, set] = useState(false)
      return (
        <>
          <RudiButton onPress={() => set(true)}>Edit</RudiButton>
          <RudiDrawer isOpen={isOpen} onClose={() => set(false)} title="Row">
            <RudiMenuTrigger>
              <RudiButton>More</RudiButton>
              <RudiMenu aria-label="More" onAction={() => set(false)}>
                <RudiMenuItem key="archive">Archive</RudiMenuItem>
              </RudiMenu>
            </RudiMenuTrigger>
          </RudiDrawer>
        </>
      )
    }
    await open(<Archive />)
    button('More').focus()
    await press('{Enter}')
    await press('{Enter}')
    await finishMotion()
    expect(overlay()).toBeNull()
    expect(focused()).toBe(button('Edit'))
  })

  it('returns into the drawer a nested one was opened from', async () => {
    function Nested() {
      const [isOuter, setOuter] = useState(false)
      const [isInner, setInner] = useState(false)
      return (
        <>
          <RudiButton onPress={() => setOuter(true)}>Edit</RudiButton>
          <RudiDrawer isOpen={isOuter} onClose={() => setOuter(false)} title="Outer">
            <RudiButton onPress={() => setInner(true)}>More</RudiButton>
            <RudiDrawer isOpen={isInner} onClose={() => setInner(false)} title="Inner">
              Body
            </RudiDrawer>
          </RudiDrawer>
        </>
      )
    }
    await open(<Nested />)
    button('More').focus()
    await press('{Enter}')
    await finishMotion()
    await press('{Escape}')
    await finishMotion()
    expect(focused()).toBe(button('More'))
    await press('{Escape}')
    await finishMotion()
    expect(focused()).toBe(button('Edit'))
  })

  it.each([
    ['another drawer', RudiDrawer],
    ['a dialog', RudiDialog],
  ])('hands its trigger on to %s opened in its place', async (_, Next) => {
    function Swap() {
      const [step, setStep] = useState(0)
      return (
        <>
          <RudiButton onPress={() => setStep(1)}>Edit</RudiButton>
          <RudiDrawer isOpen={step === 1} onClose={() => setStep(0)} title="First">
            <RudiDrawer.Footer>
              <RudiButton onPress={() => setStep(2)}>Next</RudiButton>
            </RudiDrawer.Footer>
          </RudiDrawer>
          <Next isOpen={step === 2} onClose={() => setStep(0)} title="Second">
            <RudiButton>Inside</RudiButton>
          </Next>
        </>
      )
    }
    await open(<Swap />)
    button('Next').focus()
    await press('{Enter}')
    await finishMotion()
    expect(focused()!.closest('[role="dialog"]')!.textContent).toContain('Second')
    await press('{Escape}')
    await finishMotion()
    expect(focused()).toBe(button('Edit'))
  })
})

/** The whole drawer can leave the page without being closed first, as on a change of route. */
function Unmountable() {
  const [isShown, setShown] = useState(true)
  const [isOpen, set] = useState(false)
  unmountDrawer = () => setShown(false)
  return (
    <>
      <RudiButton onPress={() => set(true)}>Edit</RudiButton>
      {isShown && (
        <RudiDrawer isOpen={isOpen} onClose={() => set(false)} title="Row">
          Body
        </RudiDrawer>
      )}
    </>
  )
}
let unmountDrawer: () => void

describe.each(['full', 'reduced'])('focus return with %s motion', (motion) => {
  const setMotion = () => (motion === 'reduced' ? emulateMedia({ 'prefers-reduced-motion': 'reduce' }) : undefined)

  it('goes to the trigger when the drawer is dismissed', async () => {
    await setMotion()
    await open()
    await press('{Escape}')
    await finishMotion()
    expect(focused()).toBe(button('Edit'))
  })

  it('goes to the menu button when a menu item opened the drawer', async () => {
    await setMotion()
    slowMotion()
    function FromMenu() {
      const [isOpen, set] = useState(false)
      return (
        <>
          <RudiMenuTrigger>
            <RudiButton>Actions</RudiButton>
            <RudiMenu aria-label="Actions" onAction={() => set(true)}>
              <RudiMenuItem id="edit" label="Edit shipment" />
            </RudiMenu>
          </RudiMenuTrigger>
          <RudiDrawer isOpen={isOpen} onClose={() => set(false)} title="Row">
            Body
          </RudiDrawer>
        </>
      )
    }
    mount(<FromMenu />)
    await settle()
    button('Actions').focus()
    await press('{Enter}')
    await press('{Enter}')
    await finishMotion()
    expect(focusIsInDrawer()).toBe(true)
    await press('{Escape}')
    await finishMotion()
    expect(focused()).toBe(button('Actions'))
  })

  it('goes to the trigger when the drawer is unmounted while open', async () => {
    await setMotion()
    await open(<Unmountable />)
    unmountDrawer()
    await settle()
    expect(overlay()).toBeNull()
    expect(focused()).toBe(button('Edit'))
  })
})

describe('a drawer reopened while it closes', () => {
  it('takes focus again and is modal again', async () => {
    await open()
    await press('{Escape}')
    expectLeaving()
    setOpen(true)
    await settle()
    expect(overlay()!.dataset.exiting).toBeUndefined()
    expect(panel().contains(focused())).toBe(true)
    expect(button('Edit').closest('[inert]')).not.toBeNull()
    expect(document.documentElement.style.overflow).toBe('hidden')
  })
})
