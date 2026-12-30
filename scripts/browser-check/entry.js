// The page the browser check loads: one story, one theme, and the library's own CSS, as an app would
// have it. Storybook's preview isn't used, because its Tailwind reset hides box-sizing and color bugs
// and its 2rem wrapper would take 64px from a 320px page.
import { composeStories } from '@storybook/react-vite'
import { createElement } from 'react'
import { createRoot } from 'react-dom/client'

const files = import.meta.glob(['/src/**/*.stories.tsx', '/scripts/browser-check/fixtures/*.stories.jsx'])

async function main() {
  const params = new URLSearchParams(location.search)
  const theme = params.get('theme')
  await (params.has('tailwind') ? import('/src/app.css') : import('/src/styles.css'))

  // Both names come from the URL, so only an object's own functions are called.
  const path = `/${params.get('file')}`
  const load = Object.hasOwn(files, path) ? files[path] : undefined
  if (typeof load !== 'function') throw new Error(`Only story files under src/ can be checked, not ${params.get('file')}`)
  const stories = composeStories(await load())
  const name = params.get('story')
  const Story = Object.hasOwn(stories, name) ? stories[name] : undefined
  if (typeof Story !== 'function') throw new Error(`${params.get('file')} has no story named ${name}`)

  const root = document.documentElement
  if (theme !== 'default') root.setAttribute('data-theme', theme)
  root.style.colorScheme = theme.includes('dark') ? 'dark' : 'light'
  // A misspelled token leaves the page white, which gives false contrast results in the dark themes.
  const background = `--rudi-color-background-${params.get('bg')}`
  if (!getComputedStyle(root).getPropertyValue(background)) throw new Error(`There is no ${background} token`)
  const padding = Story.parameters?.layout === 'fullscreen' ? '0' : '16px'
  // The page fills the screen, as an app's does. On a shorter one, axe takes a dialog that sits below
  // the page's box for hidden text, and passes it without looking.
  document.body.style.cssText = `margin: 0; box-sizing: border-box; min-height: 100vh; padding: ${padding}; background-color: var(${background}); color: var(--rudi-color-text-default); font-family: var(--rudi-font-family-sans)`

  createRoot(document.getElementById('root')).render(createElement(Story, JSON.parse(params.get('args') ?? '{}')))
  requestAnimationFrame(() => requestAnimationFrame(() => (window.__check = {})))
}

main().catch((error) => (window.__check = { error: error.message }))
