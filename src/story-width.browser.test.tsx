// Every example must fit a phone. On the docs site, one that doesn't scrolls sideways inside its frame.
import type { ComponentType, ReactNode } from 'react'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { mount, nextFrame } from '@/test-browser'

type Args = Record<string, unknown>
interface Story {
  args?: Args
  render?: (args: Args, context: object) => ReactNode
  decorators?: Decorator | Decorator[]
  parameters?: { layout?: string }
}
type Decorator = (Story: ComponentType, context: object) => ReactNode
type Meta = Story & { title: string; component: ComponentType<Args> }

const modules = import.meta.glob<Record<string, Story> & { default: Meta }>(
  './{components,layouts,typography}/**/*.stories.tsx',
  { eager: true },
)

/** The story as a component, inside the padding that Storybook's preview adds. */
function toComponent(meta: Meta, story: Story) {
  const args = { ...meta.args, ...story.args }
  const render = story.render ?? meta.render
  const Component = meta.component
  const Base = () => (render ? render(args, { args }) : <Component {...args} />)
  const Decorated = [story.decorators ?? [], meta.decorators ?? []].flat().reduce<ComponentType>(
    (Inner, decorate) => () => decorate(Inner, { args }),
    Base,
  )
  return <div style={{ padding: '2rem' }}><Decorated /></div>
}

// Full-page stories have no padding, and AppShell shows them in a frame with its own scrolling.
const stories = Object.values(modules).flatMap(({ default: meta, ...exports }) =>
  Object.entries(exports)
    .filter(([name, story]) => !name.startsWith('__') && (story.parameters?.layout ?? meta.parameters?.layout) !== 'fullscreen')
    .map(([name, story]) => ({ id: `${meta.title} ${name}`, meta, story })),
)

it('found the stories', () => {
  expect(stories.length).toBeGreaterThan(300)
})

it.each(stories)('$id fits a 375 px screen', async ({ meta, story }) => {
  await page.viewport(375, 800)
  mount(toComponent(meta, story))
  // Charts measure themselves first.
  for (let i = 0; i < 3; i++) await nextFrame()
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(375)
})
