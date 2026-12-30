import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { mount, press, settle } from '../../test-browser'
import { RudiDrawer } from './Drawer'
import { RudiButton } from '../Button/Button'

/** A footer button submits or resets the drawer's form and closes the drawer in the same press. */
function Form({ type, log }: { type: 'submit' | 'reset'; log: string[] }) {
  const [isOpen, setOpen] = useState(false)
  return (
    <>
      <RudiButton onPress={() => setOpen(true)}>Edit</RudiButton>
      <RudiDrawer isOpen={isOpen} onClose={() => setOpen(false)} title="Shipment">
        <form
          id="shipment"
          onSubmit={(event) => {
            event.preventDefault()
            log.push('submit')
          }}
          onReset={() => log.push('reset')}
        >
          <input aria-label="Name" defaultValue="A" />
        </form>
        <RudiDrawer.Footer>
          <RudiButton type={type} form="shipment" onPress={() => setOpen(false)}>
            Done
          </RudiButton>
        </RudiDrawer.Footer>
      </RudiDrawer>
    </>
  )
}

const button = (name: string) => [...document.querySelectorAll('button')].find((element) => element.textContent === name)!

describe('the press that closes a drawer keeps its own default action', () => {
  it.each([
    ['submit', '{Enter}'],
    ['submit', ' '],
    ['reset', '{Enter}'],
    ['reset', ' '],
  ] as const)('%s, pressed with "%s"', async (type, key) => {
    const log: string[] = []
    mount(<Form type={type} log={log} />)
    button('Edit').focus()
    await press('{Enter}')
    await expect.poll(() => button('Done')).toBeTruthy()
    await settle()
    button('Done').focus()
    await press(key)
    await expect.poll(() => document.querySelector('.rudi-drawer')).toBeNull()
    expect(log).toEqual([type])
  })
})
