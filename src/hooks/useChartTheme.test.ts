import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, it, expect, vi } from 'vitest'
import { useChartTheme } from './useChartTheme'

const setToken = (value: string) =>
  document.documentElement.style.setProperty('--rudi-component-chart-axis-color', value)

afterEach(() => {
  document.documentElement.removeAttribute('style')
  document.documentElement.removeAttribute('data-theme')
  vi.unstubAllGlobals()
})

describe('useChartTheme', () => {
  it('re-resolves tokens when data-theme changes', async () => {
    setToken('red')
    const { result } = renderHook(() => useChartTheme())
    expect(result.current.axisColor).toBe('red')
    setToken('blue')
    await act(async () => {
      document.documentElement.setAttribute('data-theme', 'dark')
    })
    expect(result.current.axisColor).toBe('blue')
  })

  it('re-resolves tokens when the OS color scheme changes', () => {
    const listeners = new Set<() => void>()
    vi.stubGlobal('matchMedia', () => ({
      matches: false,
      addEventListener: (_: string, fn: () => void) => listeners.add(fn),
      removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
    }))
    setToken('red')
    const { result, unmount } = renderHook(() => useChartTheme())
    setToken('blue')
    act(() => listeners.forEach((fn) => fn()))
    expect(result.current.axisColor).toBe('blue')
    unmount()
    expect(listeners.size).toBe(0)
  })

  it('reads tokens from the ref element and follows data-theme on its ancestors', async () => {
    const wrapper = document.createElement('div')
    const sibling = document.createElement('div')
    const chart = document.createElement('div')
    wrapper.append(chart)
    document.body.append(wrapper, sibling)
    setToken('red')
    chart.style.setProperty('--rudi-component-chart-axis-color', 'green')
    const ref = { current: chart }
    const { result } = renderHook(() => useChartTheme(ref))
    expect(result.current.axisColor).toBe('green')

    chart.style.setProperty('--rudi-component-chart-axis-color', 'purple')
    await act(async () => sibling.setAttribute('data-theme', 'dark'))
    expect(result.current.axisColor).toBe('green')
    await act(async () => wrapper.setAttribute('data-theme', 'dark'))
    expect(result.current.axisColor).toBe('purple')
    wrapper.remove()
    sibling.remove()
  })
})
