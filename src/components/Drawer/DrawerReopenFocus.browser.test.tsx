import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { addStyle, mount, press, settle } from '../../test-browser'
import { RudiDrawer } from './Drawer'
import { RudiDialog } from '../Dialog/Dialog'
import { RudiButton } from '../Button/Button'

/** Closing asks first. Keeping the edit closes the question and reopens the drawer. */
function Guard() {
  const [isOpen, setOpen] = useState(false)
  const [isAsking, setAsking] = useState(false)
  const keep = () => {
    setAsking(false)
    setOpen(true)
  }
  return (
    <>
      <RudiButton onPress={() => setOpen(true)}>Edit record</RudiButton>
      <RudiDrawer isOpen={isOpen} onClose={() => (setOpen(false), setAsking(true))} title="Edit">
        <input aria-label="Name" defaultValue="Ada" />
      </RudiDrawer>
      <RudiDialog isOpen={isAsking} onClose={keep} title="Discard?">
        <RudiButton onPress={keep}>Keep editing</RudiButton>
      </RudiDialog>
    </>
  )
}

const panel = () => document.querySelector('.rudi-drawer')

describe('a drawer reopened by the overlay that asked about closing it', () => {
  it.each(['[aria-label="Name"]', '[aria-label="Close"]'])('keeps focus inside, closed from %s', async (from) => {
    // Long enough that the answer always lands during the slide.
    addStyle(':root { --rudi-component-drawer-duration: 20s }')
    mount(<Guard />)
    document.querySelector('button')!.focus()
    await press('{Enter}')
    await expect.poll(() => panel()).not.toBeNull()
    document.querySelector<HTMLElement>(`.rudi-drawer ${from}`)!.focus()
    await press('{Escape}')
    await settle()
    await press('{Escape}')
    await settle()
    await expect.poll(() => panel()!.contains(document.activeElement)).toBe(true)
  })
})
