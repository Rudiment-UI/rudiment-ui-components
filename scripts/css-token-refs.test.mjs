// Every var(--rudi-*) a library stylesheet reads must be a custom property something
// defines: a token in tokens/build/*.css, or one a component sets itself (inline style or
// its own CSS). An undefined name doesn't error in the browser; the declaration silently
// falls back, which is how RudiTag's borders read `-border-color` while the token was `-border`.
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)],
  )
const declared = (text) => [...text.matchAll(/(--rudi-[\w-]+)\s*:/g)].map((m) => m[1])

describe('library CSS token references', () => {
  it('reads only custom properties that are defined', () => {
    const defined = new Set(
      readdirSync('tokens/build')
        .filter((f) => f.endsWith('.css'))
        .flatMap((f) => declared(readFileSync(join('tokens/build', f), 'utf8'))),
    )
    const sources = walk('src').filter((f) => /\.(css|tsx?)$/.test(f))
    // Custom properties a component declares itself (e.g. `--rudi-*` set on `style`).
    for (const f of sources) for (const name of declared(readFileSync(f, 'utf8'))) defined.add(name)

    const missing = sources
      .filter((f) => f.endsWith('.css'))
      .flatMap((f) =>
        [...readFileSync(f, 'utf8').matchAll(/var\((--rudi-[\w-]+)/g)]
          .map((m) => m[1])
          .filter((name) => !defined.has(name))
          .map((name) => `${f}: ${name}`),
      )
    expect(missing).toEqual([])
  })
})
