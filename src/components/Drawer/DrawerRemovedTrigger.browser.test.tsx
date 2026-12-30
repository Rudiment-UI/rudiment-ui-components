import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { addStyle, mount, press, settle } from '../../test-browser'
import { RudiDrawer } from './Drawer'
import { RudiButton } from '../Button/Button'

/** Deleting the record from its own drawer also deletes the row that opened it. */
function Rows() {
  const [rows, setRows] = useState(['Edit first', 'Edit second'])
  const [isOpen, setOpen] = useState(false)
  return (
    <>
      {rows.map((row) => (
        <RudiButton key={row} onPress={() => setOpen(true)}>
          {row}
        </RudiButton>
      ))}
      <RudiDrawer isOpen={isOpen} onClose={() => setOpen(false)} title="Shipment">
        <RudiDrawer.Footer>
          <RudiButton
            onPress={() => {
              setRows((all) => all.slice(1))
              setOpen(false)
            }}
          >
            Delete
          </RudiButton>
        </RudiDrawer.Footer>
      </RudiDrawer>
    </>
  )
}

const button = (name: string) => [...document.querySelectorAll('button')].find((element) => element.textContent === name)!

describe('a drawer whose trigger is gone by the time it closes', () => {
  it('closes without throwing', async () => {
    const errors: string[] = []
    const record = (event: ErrorEvent) => {
      errors.push(event.message)
      event.preventDefault()
    }
    window.addEventListener('error', record)
    addStyle(':root { --rudi-component-drawer-duration: 30s; }')
    mount(<Rows />)
    await settle()
    button('Edit first').focus()
    await press('{Enter}')
    document.getAnimations().forEach((animation) => animation.finish())
    await settle()
    button('Delete').focus()
    await press('{Enter}')
    await settle()
    document.getAnimations().forEach((animation) => animation.finish())
    await settle()
    window.removeEventListener('error', record)
    expect(document.querySelector('.rudi-drawer')).toBeNull()
    expect(errors).toEqual([])
  })
})
