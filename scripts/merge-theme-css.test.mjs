import { describe, expect, it } from 'vitest'
import { mergeThemeCss } from './merge-theme-css.mjs'

const AUTO = '@media(prefers-color-scheme:dark){[data-theme=auto]{--bg: var(--c);--c: #000}}'
const CSS = [
  '@import url("https://example.com/a;b.css");',
  ':root{--c: #fff;--bg: var(--c);--font: "Inter";--z: 1}',
  ':root,[data-theme]{--space: var(--s)}',
  '[data-theme=dark]{--c: #000;--bg: var(--c);--font: "Inter"}',
  AUTO,
  '[data-theme=soft]{--c: #fff;--bg: var(--c);--font: "Inter"}',
  '.a:after{content:"};{"}',
].join('')

describe('mergeThemeCss', () => {
  it('declares what every theme shares once, before the rules it came from', () => {
    expect(mergeThemeCss(CSS)).toBe(
      [
        '@import url("https://example.com/a;b.css");',
        ':root,[data-theme=dark],[data-theme=soft]{--bg: var(--c);--font: "Inter"}',
        // `--c` differs in one theme and `--z` is only in :root, so they stay where they were.
        ':root{--c: #fff;--z: 1}',
        ':root,[data-theme]{--space: var(--s)}',
        '[data-theme=dark]{--c: #000}',
        AUTO,
        '[data-theme=soft]{--c: #fff}',
        '.a:after{content:"};{"}',
      ].join(''),
    )
  })

  it('fails when it finds nothing to merge, so a change in the build output is noticed', () => {
    expect(() => mergeThemeCss(':root{--c: #fff}.a{color:red}')).toThrow(/no tokens shared/)
    expect(() => mergeThemeCss(':root{--c: #fff}[data-theme=dark]{--c: #000}')).toThrow(/no tokens shared/)
  })

  it('fails on a value it would split wrongly', () => {
    expect(() => mergeThemeCss(':root{--font: "a;b"}[data-theme=dark]{--font: "a;b"}')).toThrow(/only custom properties/)
  })
})
