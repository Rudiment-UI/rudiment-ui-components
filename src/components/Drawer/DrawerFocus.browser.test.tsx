// Where focus ends up after the ways a drawer is opened, followed and closed.
import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { addStyle, emulateMedia, mount, press, settle } from '../../test-browser'
import { RudiDrawer } from './Drawer'
import { RudiDialog } from '../Dialog/Dialog'
import { RudiButton } from '../Button/Button'
import { RudiMenu } from '../Menu/Menu'
import { RudiMenuItem } from '../Menu/MenuItem'
import { RudiMenuTrigger } from '../Menu/MenuTrigger'
import { RudiSelect } from '../Select/Select'
import { RudiOption } from '../Select/Option'
import { RudiPopover, RudiPopoverTrigger } from '../Popover/Popover'

const errors: string[] = []
const record = (event: ErrorEvent) => {
  errors.push(event.message)
  event.preventDefault()
}
beforeEach(() => {
  errors.length = 0
  window.addEventListener('error', record)
})
afterEach(() => window.removeEventListener('error', record))

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
const button = (name: string) => [...document.querySelectorAll('button')].find((element) => element.textContent === name)!
const finishMotion = async () => {
  for (let i = 0; i < 2; i++) {
    document.getAnimations().forEach((animation) => animation.finish())
    await settle()
  }
}
const setMotion = async (motion: string) => {
  if (motion === 'reduced') await emulateMedia({ 'prefers-reduced-motion': 'reduce' })
  // Long enough that a closing drawer is still there for the whole test.
  else addStyle(':root { --rudi-component-drawer-duration: 30s; }')
}
/** What has focus, in words. */
function focus() {
  const element = document.activeElement as HTMLElement
  if (element === document.body) return 'body'
  if (element.classList.contains('rudi-select__trigger')) return 'select'
  return element.getAttribute('aria-label') || element.textContent
}

type Kind = 'dialog' | 'drawer'

/** Save closes the drawer and opens the next overlay in the same update. */
function FollowUp({ kind }: { kind: Kind }) {
  const [isOpen, setOpen] = useState(false)
  const [isNext, setNext] = useState(false)
  const save = () => {
    setOpen(false)
    setNext(true)
  }
  const Next = kind === 'dialog' ? RudiDialog : RudiDrawer
  return (
    <>
      <RudiButton onPress={() => setOpen(true)}>Edit</RudiButton>
      <RudiDrawer isOpen={isOpen} onClose={() => setOpen(false)} title="Shipment">
        <RudiButton onPress={save}>Save</RudiButton>
      </RudiDrawer>
      <Next isOpen={isNext} onClose={() => setNext(false)} title="Saved">
        <RudiButton onPress={() => setNext(false)}>OK</RudiButton>
      </Next>
    </>
  )
}

interface FollowUpCase {
  kind: Kind
  /** Whether the second overlay is closed during the drawer's slide-out, or after it. */
  closed: 'during' | 'after'
}

const followUps: FollowUpCase[] = (['dialog', 'drawer'] as const).flatMap((kind) => (['during', 'after'] as const).map((closed) => ({ kind, closed })))

describe('an overlay the app opens as a drawer closes', () => {
  it.each(followUps)('takes focus and hands it back: $kind, closed $closed the slide', async ({ kind, closed }) => {
    await setMotion('full')
    mount(<FollowUp kind={kind} />)
    await settle()
    button('Edit').focus()
    await press('{Enter}')
    await finishMotion()
    button('Save').focus()
    await press('{Enter}')
    await sleep(200)
    await settle()
    if (closed === 'after') await finishMotion()
    expect(document.activeElement!.closest('[role="dialog"]')?.textContent).toContain('Saved')

    button('OK').focus()
    await press('{Enter}')
    await finishMotion()
    await sleep(60)
    expect(focus()).toBe('Edit')
    expect(errors).toEqual([])
  })
})

/** One page with every way into a drawer. */
function Flows() {
  const [step, setStep] = useState<'none' | 'drawer' | 'dialog' | 'second'>('none')
  const [isInner, setInner] = useState(false)
  const [hasRow, setRow] = useState(true)
  const [isTools, setTools] = useState(false)
  const open = () => setStep('drawer')
  const close = () => setStep('none')
  return (
    <>
      {hasRow && <RudiButton onPress={() => setStep('drawer')}>Start</RudiButton>}
      <RudiMenuTrigger>
        <RudiButton>Actions</RudiButton>
        <RudiMenu aria-label="Actions" onAction={open}>
          <RudiMenuItem id="edit" label="Edit shipment" />
        </RudiMenu>
      </RudiMenuTrigger>
      <RudiSelect label="Pick" onSelectionChange={open}>
        <RudiOption key="dhl">DHL</RudiOption>
      </RudiSelect>
      <RudiPopoverTrigger>
        <RudiButton>Filters</RudiButton>
        <RudiPopover title="Filters">
          <RudiButton onPress={open}>From popover</RudiButton>
        </RudiPopover>
      </RudiPopoverTrigger>
      <RudiPopoverTrigger isOpen={isTools} onOpenChange={setTools}>
        <RudiButton>Tools</RudiButton>
        <RudiPopover title="Tools">
          <RudiButton
            onPress={() => {
              setTools(false)
              open()
            }}
          >
            From tools
          </RudiButton>
        </RudiPopover>
      </RudiPopoverTrigger>
      <RudiDialog isOpen={step === 'dialog'} onClose={close} title="Dialog">
        <RudiButton>OK</RudiButton>
      </RudiDialog>
      <RudiDrawer isOpen={step === 'drawer'} onClose={close} title="First">
        <RudiButton onPress={() => setInner(true)}>More</RudiButton>
        <RudiButton onPress={() => setStep('second')}>Next</RudiButton>
        <RudiButton onPress={() => setStep('dialog')}>Ask</RudiButton>
        <RudiButton
          onPress={() => {
            setRow(false)
            close()
          }}
        >
          Delete
        </RudiButton>
        <RudiMenuTrigger>
          <RudiButton>Kebab</RudiButton>
          <RudiMenu aria-label="Kebab" onAction={close}>
            <RudiMenuItem id="archive" label="Archive" />
          </RudiMenu>
        </RudiMenuTrigger>
        <RudiDrawer isOpen={isInner} onClose={() => setInner(false)} title="Inner">
          Body
        </RudiDrawer>
      </RudiDrawer>
      <RudiDrawer isOpen={step === 'second'} onClose={close} title="Second">
        <RudiButton>Inside</RudiButton>
      </RudiDrawer>
    </>
  )
}

interface Flow {
  name: string
  /** A button's text or a selector to focus, or a key to press. */
  steps: string[]
  end: string
}

const flows: Flow[] = [
  { name: 'a button', steps: ['Start', '{Enter}', '{Escape}'], end: 'Start' },
  { name: 'a popover that stays open', steps: ['Filters', '{Enter}', 'From popover', '{Enter}', '{Escape}'], end: 'From popover' },
  { name: 'a popover that closes', steps: ['Tools', '{Enter}', 'From tools', '{Enter}', '{Escape}'], end: 'Tools' },
  { name: 'a menu', steps: ['Actions', '{Enter}', '{Enter}', '{Escape}'], end: 'Actions' },
  { name: 'a select', steps: ['.rudi-select__trigger', '{Enter}', '{Enter}', '{Escape}'], end: 'select' },
  { name: 'one drawer to the next', steps: ['Start', '{Enter}', 'Next', '{Enter}', '{Escape}'], end: 'Start' },
  { name: 'a menu, then two drawers', steps: ['Actions', '{Enter}', '{Enter}', 'Next', '{Enter}', '{Escape}'], end: 'Actions' },
  { name: 'a drawer to a dialog', steps: ['Start', '{Enter}', 'Ask', '{Enter}', '{Escape}'], end: 'Start' },
  { name: 'a nested drawer, inner closed', steps: ['Start', '{Enter}', 'More', '{Enter}', '{Escape}'], end: 'More' },
  { name: 'a nested drawer, both closed', steps: ['Start', '{Enter}', 'More', '{Enter}', '{Escape}', '{Escape}'], end: 'Start' },
  { name: 'a menu inside the drawer that closes it', steps: ['Start', '{Enter}', 'Kebab', '{Enter}', '{Enter}'], end: 'Start' },
  { name: 'a menu, with its row deleted', steps: ['Actions', '{Enter}', '{Enter}', 'Delete', '{Enter}'], end: 'Actions' },
]

describe.each(['full', 'reduced'])('focus when a drawer closes, %s motion', (motion) => {
  it.each(flows)('$name', async ({ steps, end }) => {
    await setMotion(motion)
    mount(<Flows />)
    await settle()
    for (const [index, step] of steps.entries()) {
      if (step.startsWith('{')) await press(step)
      else (step.startsWith('.') ? document.querySelector<HTMLElement>(step)! : button(step)).focus()
      if (index < steps.length - 1) await finishMotion()
      // Something has to be open before the last key, or the case proves nothing.
      if (index === steps.length - 2) expect(document.querySelector('.rudi-drawer, .rudi-dialog')).not.toBeNull()
    }
    await finishMotion()
    await sleep(60)
    expect(focus()).toBe(end)
    expect(errors).toEqual([])
  })
})
