import { act } from '@testing-library/react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { RudiAccordion } from './Accordion'

const app = (
  <>
    <RudiAccordion defaultExpandedKeys={['a']}>
      <RudiAccordion.Item id="a" title="A">Open text</RudiAccordion.Item>
      <RudiAccordion.Item id="b" title="B">Closed text</RudiAccordion.Item>
    </RudiAccordion>
    <RudiAccordion expansionMode="single" defaultExpandedKeys={['d', 'c']}>
      <RudiAccordion.Item id="c" title="C" isDisabled>Closed text</RudiAccordion.Item>
      <RudiAccordion.Item id="d" title="D">Open text</RudiAccordion.Item>
    </RudiAccordion>
  </>
)

/** Renders as a server would, where there is no `document`. */
function renderOnServer() {
  vi.stubGlobal('document', undefined)
  try {
    return renderToString(app)
  } finally {
    vi.unstubAllGlobals()
  }
}

describe('RudiAccordion server rendering (A21)', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    document.body.innerHTML = ''
  })

  it('shows the open panels, and hides the closed ones, before any script runs', () => {
    const container = document.createElement('div')
    container.innerHTML = renderOnServer()
    const visible = [...container.querySelectorAll('.rudi-accordion__panel')].map((panel) => !panel.hasAttribute('hidden'))
    expect(visible).toEqual([true, false, false, true])
  })

  it('hydrates without a mismatch', async () => {
    const html = renderOnServer()
    // From here on: jsdom has a `document` when React Aria loads, so React 18 warns about layout effects
    // in the render above. A real server has none, and doesn't warn.
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const onRecoverableError = vi.fn()
    const container = document.body.appendChild(document.createElement('div'))
    container.innerHTML = html
    const root = await act(async () => hydrateRoot(container, app, { onRecoverableError }))
    expect(onRecoverableError).not.toHaveBeenCalled()
    expect(error).not.toHaveBeenCalled()
    act(() => root.unmount())
  })
})
