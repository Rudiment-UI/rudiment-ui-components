import { useEffect, useState } from 'react'
import { describe, expect, it } from 'vitest'
import { mount, press, settle } from '../../test-browser'
import { RudiDrawer } from './Drawer'
import { RudiDialog } from '../Dialog/Dialog'
import { RudiButton } from '../Button/Button'

/** Saving closes the drawer, and the app then opens a confirmation. */
function Saved() {
  const [isOpen, setOpen] = useState(false)
  const [wasSaved, setWasSaved] = useState(false)
  const [isConfirming, setConfirming] = useState(false)
  useEffect(() => {
    if (!wasSaved || isOpen) return
    setConfirming(true)
    setWasSaved(false)
  }, [wasSaved, isOpen])
  return (
    <>
      <RudiButton onPress={() => setOpen(true)}>Edit</RudiButton>
      <RudiDrawer isOpen={isOpen} onClose={() => setOpen(false)} title="Shipment">
        <RudiButton
          onPress={() => {
            setWasSaved(true)
            setOpen(false)
          }}
        >
          Save
        </RudiButton>
      </RudiDrawer>
      <RudiDialog isOpen={isConfirming} onClose={() => setConfirming(false)} title="Saved">
        <RudiButton onPress={() => setConfirming(false)}>OK</RudiButton>
      </RudiDialog>
    </>
  )
}

const button = (name: string) => [...document.querySelectorAll('button')].find((element) => element.textContent === name)!
const wait = () => new Promise((resolve) => setTimeout(resolve, 600))

describe('a dialog the app opens as a drawer closes', () => {
  it('returns focus to the drawer’s trigger when it closes', async () => {
    const errors: string[] = []
    const record = (event: ErrorEvent) => {
      errors.push(event.message)
      event.preventDefault()
    }
    window.addEventListener('error', record)
    mount(<Saved />)
    await settle()
    button('Edit').focus()
    await press('{Enter}')
    await wait()
    button('Save').focus()
    await press('{Enter}')
    await wait()
    button('OK').focus()
    await press('{Enter}')
    await wait()
    window.removeEventListener('error', record)
    expect(document.activeElement).toBe(button('Edit'))
    expect(errors).toEqual([])
  })
})
