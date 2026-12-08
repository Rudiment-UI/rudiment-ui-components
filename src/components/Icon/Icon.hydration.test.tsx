import { act } from '@testing-library/react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { RudiIcon, registerRudiIcons } from './Icon'

registerRudiIcons({
  prefix: 'rudi-test',
  icons: {
    masked: {
      body: '<mask id="m"><path fill="#fff" d="M0 0h24v24H0z"/></mask><g mask="url(#m)"><path d="M0 0h12v24H0z"/></g>',
    },
  },
  width: 24,
  height: 24,
})

const app = (
  <>
    <RudiIcon icon="rudi-test:masked" />
    <RudiIcon icon="rudi-test:masked" />
  </>
)

describe('RudiIcon with internal ids', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    document.body.innerHTML = ''
  })

  it('renders the same HTML on every server render', () => {
    expect(renderToString(app)).toBe(renderToString(app))
  })

  it('gives each icon its own id and points its mask at it', () => {
    const html = renderToString(app)
    const ids = [...html.matchAll(/<mask id="([^"]+)"/g)].map((match) => match[1])
    expect(new Set(ids).size).toBe(2)
    for (const id of ids) {
      expect(id).toMatch(/^[\w-]+$/)
      expect(html).toContain(`url(#${id})`)
    }
  })

  it('hydrates without a mismatch', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const onRecoverableError = vi.fn()
    const container = document.body.appendChild(document.createElement('div'))
    container.innerHTML = renderToString(app)
    const before = container.innerHTML
    const root = await act(async () => hydrateRoot(container, app, { onRecoverableError }))
    expect(onRecoverableError).not.toHaveBeenCalled()
    expect(error).not.toHaveBeenCalled()
    expect(container.innerHTML).toBe(before)
    act(() => root.unmount())
  })
})
