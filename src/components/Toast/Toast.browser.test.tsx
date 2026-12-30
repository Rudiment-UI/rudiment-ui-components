import { afterEach, describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { addStyle, click, emulateMedia, mouse, mount, press, settle } from '../../test-browser'
import { RudiToastRegion } from './Toast'
import { rudiToast, type RudiToastOptions } from './toastQueue'

afterEach(() => rudiToast.clear())

/** A region, and a button well away from it that counts the clicks that reach it. */
function setup() {
  let count = 0
  const { container } = mount(
    <>
      <button type="button" onClick={() => count++}>
        Elsewhere
      </button>
      <RudiToastRegion />
    </>,
  )
  return { button: container.querySelector('button')!, clicks: () => count }
}

const toasts = () => [...document.querySelectorAll<HTMLElement>('.rudi-toast')]

async function raise(title: string, options: RudiToastOptions = {}) {
  rudiToast.info(title, { timeout: 0, ...options })
  await settle()
}

/** Long enough that every click below lands while the toast would still be moving, on a busy machine too. */
const slowMotion = () => addStyle(':root { --rudi-component-toast-motion-duration: 60s; }')

async function clickFiveTimes(button: Element) {
  for (let i = 0; i < 5; i++) await click(button)
}

/**
 * Playwright's own click, which moves and presses in one go, as pointer emulation does. The `click`
 * helper rests a frame between the two, so that anything the hover changed has rendered by the press.
 */
async function pressWithoutHovering(element: Element) {
  await userEvent.click(element)
  await settle()
}

describe('RudiToastRegion Close, pressed without hovering first', () => {
  // Keep this first in the file: the page has had no input at all.
  it('closes the toast before there has been any input', async () => {
    setup()
    await raise('Saved')
    await pressWithoutHovering(document.querySelector('.rudi-toast__close')!)
    expect(toasts()).toHaveLength(0)
  })

  it('closes the toast after the keyboard was in use, and puts focus back where it was', async () => {
    const { button } = setup()
    button.focus()
    for (const title of ['First', 'Second', 'Third']) await raise(title)
    await press('{Tab}')
    expect(toasts()[0].contains(document.activeElement)).toBe(true)
    await pressWithoutHovering(toasts()[1].querySelector('.rudi-toast__close')!)
    expect(toasts()).toHaveLength(2)
    expect(document.activeElement).toBe(button)
  })
})

describe('RudiToastRegion and the rest of the page', () => {
  it('receives every click while a toast enters', async () => {
    slowMotion()
    const { button, clicks } = setup()
    await raise('Saved')
    await clickFiveTimes(button)
    expect(clicks()).toBe(5)
    // The toast was still on its way in.
    expect(toasts()[0].getAnimations()).toHaveLength(1)
  })

  it('receives every click after a toast is closed', async () => {
    slowMotion()
    const { button, clicks } = setup()
    await raise('Saved')
    toasts()[0].getAnimations().forEach((animation) => animation.finish())
    await click(document.querySelector('.rudi-toast__close')!)
    await clickFiveTimes(button)
    expect(clicks()).toBe(5)
    expect(toasts()).toHaveLength(0)
  })

  it('receives every click after a toast dismisses itself', async () => {
    slowMotion()
    const { button, clicks } = setup()
    await raise('Saved', { timeout: 500 })
    expect(toasts()).toHaveLength(1)
    await expect.poll(() => toasts().length, { interval: 20, timeout: 10_000 }).toBe(0)
    await clickFiveTimes(button)
    expect(clicks()).toBe(5)
  })
})

describe('RudiToastRegion motion', () => {
  it('does not move a toast in for people who prefer reduced motion', async () => {
    await emulateMedia({ 'prefers-reduced-motion': 'reduce' })
    setup()
    await raise('Saved')
    expect(toasts()[0].getAnimations()).toHaveLength(0)
  })

  it('leaves the toasts already showing in place when another arrives', async () => {
    setup()
    await raise('First')
    const [first] = toasts()
    const alert = first.querySelector('[role="alert"]')
    first.getAnimations().forEach((animation) => animation.finish())
    await raise('Second')
    // The same nodes, so nothing is announced or animated a second time.
    expect(toasts()[1]).toBe(first)
    expect(first.querySelector('[role="alert"]')).toBe(alert)
    expect(first.getAnimations()).toHaveLength(0)
    expect(document.querySelectorAll('.rudi-toast [role="alert"]')).toHaveLength(2)
  })

  it('puts focus back where it was when the last toast is closed', async () => {
    const { button } = setup()
    button.focus()
    await raise('Saved')
    document.querySelector<HTMLElement>('.rudi-toast__close')!.focus()
    await press('{Enter}')
    expect(toasts()).toHaveLength(0)
    expect(document.activeElement).toBe(button)
  })
})

describe('RudiToastRegion focus when one of several toasts closes', () => {
  const TIMEOUT = 1500
  const pastTimeout = () => new Promise((resolve) => setTimeout(resolve, TIMEOUT + 500))
  const titles = () => toasts().map((toast) => toast.querySelector('.rudi-toast__title')!.textContent)

  /** Three toasts that would dismiss themselves, newest first: Third, Second, First. */
  async function three(options: RudiToastOptions = {}) {
    const page = setup()
    page.button.focus()
    const keys: string[] = []
    for (const title of ['First', 'Second', 'Third']) {
      keys.push(rudiToast.info(title, { timeout: TIMEOUT, ...options }))
    }
    await settle()
    return { ...page, keys }
  }

  /** The toasts stay while focus is on one of them, and dismiss themselves once it leaves. */
  async function expectTimersToResume(leave: () => void) {
    await pastTimeout()
    expect(toasts()).toHaveLength(2)
    leave()
    await expect.poll(() => toasts().length, { timeout: 10_000 }).toBe(0)
  }

  it.each([
    ['Close', '.rudi-toast__close'],
    ['its action', '.rudi-toast__action'],
  ])('moves to a neighbor when the keyboard presses %s', async (_, control) => {
    const { button } = await three({ action: { label: 'Undo', onPress: () => {} } })
    toasts()[1].querySelector<HTMLElement>(control)!.focus()
    await press('{Enter}')
    expect(titles()).toEqual(['Third', 'First'])
    expect(document.activeElement).toBe(toasts()[0])
    await expectTimersToResume(() => button.focus())
  })

  it('moves to the newer toast when the oldest closes', async () => {
    await three()
    toasts()[2].querySelector<HTMLElement>('.rudi-toast__close')!.focus()
    await press('{Enter}')
    expect(document.activeElement).toBe(toasts()[1])
  })

  it('moves to a neighbor when the app closes the focused toast', async () => {
    const { button, keys } = await three()
    toasts()[1].focus()
    await press('{Shift}')
    rudiToast.close(keys[1])
    await settle()
    expect(document.activeElement).toBe(toasts()[0])
    await expectTimersToResume(() => button.focus())
  })

  it('goes back where it was when the mouse presses Close, and the timers carry on', async () => {
    const { button } = await three()
    // The keyboard was in use last, so this press changes the modality.
    await press('{Shift}')
    await click(toasts()[1].querySelector('.rudi-toast__close')!)
    expect(document.activeElement).toBe(button)
    // Off the region, which pauses the timers while hovered.
    await mouse.move(window.innerWidth + 100, 0)
    await expect.poll(() => toasts().length, { timeout: 10_000 }).toBe(0)
  })

  it('leaves the region when the mouse presses Close and nothing had focus before', async () => {
    const { button } = await three()
    button.blur()
    await click(toasts()[1].querySelector('.rudi-toast__close')!)
    expect(document.activeElement).toBe(document.body)
    await mouse.move(window.innerWidth + 100, 0)
    await expect.poll(() => toasts().length, { timeout: 10_000 }).toBe(0)
  })

  it('moves to the toast that an action raised in place of its own', async () => {
    setup()
    await raise('Archived', { action: { label: 'Undo', onPress: () => rudiToast.info('Restored', { timeout: 0 }) } })
    toasts()[0].querySelector<HTMLElement>('.rudi-toast__action')!.focus()
    await press('{Enter}')
    expect(titles()).toEqual(['Restored'])
    expect(document.activeElement).toBe(toasts()[0])
  })
})
