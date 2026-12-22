// Storybook only loads Welcome.mdx. The pages in src/docs are built by the docs
// site from a release tag, so a syntax error there would surface only after the
// tag exists. Compile every MDX file here instead.
import { readFileSync, readdirSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { compile } from '@mdx-js/mdx'
import remarkGfm from 'remark-gfm'

const root = resolve(__dirname, '../..')

const files = [
  join(root, '.storybook/Welcome.mdx'),
  ...readdirSync(join(root, 'src/docs'), { recursive: true, encoding: 'utf8' })
    .filter((f) => f.endsWith('.mdx'))
    .map((f) => join(root, 'src/docs', f)),
]

describe('MDX pages compile', () => {
  it('found the pages', () => {
    expect(files.length).toBeGreaterThan(50)
  })

  it.each(files.map((f) => [relative(root, f), f]))('%s', async (_, file) => {
    await expect(compile(readFileSync(file, 'utf8'), { remarkPlugins: [remarkGfm] })).resolves.toBeDefined()
  })
})
