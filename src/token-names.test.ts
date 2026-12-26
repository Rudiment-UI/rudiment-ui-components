// Every `--rudi-*` name used or documented must be a token the stylesheet declares.
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { expect, it } from 'vitest'

const read = (file: string) => readFileSync(file, 'utf8')
const files = (dir: string, pattern: RegExp) =>
  readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter((file) => pattern.test(file)).map((file) => join(dir, file))

const declared = new Set(
  files('tokens/build', /\.css$/).flatMap((file) => [...read(file).matchAll(/(--rudi-[\w-]+):/g)].map(([, name]) => name)),
)

/** `--rudi-color-text-{default,subtle}` as two names. A range such as `{xs…4xl}` becomes its two ends. */
function expand(name: string): string[] {
  const group = /\{([^{}]*)\}/.exec(name)
  if (!group) return [name]
  return group[1].split(/[,…]/).flatMap((part) => expand(name.replace(group[0], part.trim())))
}

it('found the tokens', () => {
  expect(declared.size).toBeGreaterThan(500)
})

it('llms-intro.md lists tokens that exist', () => {
  const names = [...read('scripts/llms-intro.md').matchAll(/`(--rudi-[\w{},…-]+)`/g)].flatMap(([, name]) => expand(name))
  expect(names.length).toBeGreaterThan(30)
  expect(names.filter((name) => !name.endsWith('-*') && !name.endsWith('-') && !declared.has(name))).toEqual([])
})

it.each(files('src', /\.(tsx?|css)$/).filter((file) => !/\.test\.tsx?$/.test(file)))('%s uses tokens that exist', (file) => {
  const source = read(file)
  const own = new Set([...source.matchAll(/['"]?(--rudi-[\w-]+)['"]?\]?\s*:/g)].map(([, name]) => name))
  const used = [...source.matchAll(/var\((--rudi-[\w-]+)[,)]|resolve\('(--rudi-[\w-]+)'\)/g)].map(([, a, b]) => a ?? b)
  expect(used.filter((name) => !declared.has(name) && !own.has(name))).toEqual([])
})
