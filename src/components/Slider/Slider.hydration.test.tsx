import { act } from '@testing-library/react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { RudiSlider } from './Slider'

const app = (
  <>
    <RudiSlider label="Volume" defaultValue={60} description="Help" />
    <RudiSlider
      label="Price"
      defaultValue={[20, 80]}
      formatOptions={{ style: 'currency', currency: 'USD' }}
      errorMessage="Pick a wider range."
    />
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

describe('RudiSlider server rendering (S27)', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    document.body.innerHTML = ''
  })

  it('renders the values and positions before any script runs', () => {
    const container = document.createElement('div')
    container.innerHTML = renderOnServer()
    expect([...container.querySelectorAll('output')].map((el) => el.textContent)).toEqual(['60', '$20.00 – $80.00'])
    const axis = container.querySelectorAll<HTMLElement>('.rudi-slider__axis')[1]
    expect(axis.style.getPropertyValue('--slider-low')).toBe('20%')
    expect(axis.style.getPropertyValue('--slider-high')).toBe('80%')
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
