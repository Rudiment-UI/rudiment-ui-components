import { describe, it, expect } from 'vitest'
import { validateFiles } from './validateFiles'

const file = (name: string, type: string, size = 10) =>
  new File(['x'.repeat(size)], name, { type })

describe('validateFiles', () => {
  const png = file('a.png', 'image/png')
  const pdf = file('b.pdf', 'application/pdf')
  const txt = file('c.txt', 'text/plain')

  it('accepts everything when no rules are set (multiple on)', () => {
    expect(validateFiles([png, pdf, txt], { allowsMultiple: true })).toEqual({
      accepted: [png, pdf, txt],
      rejected: [],
    })
  })

  it('matches MIME wildcards, exact MIME types and extensions, ignoring case', () => {
    const upper = file('SCAN.PDF', '')
    const rules = { acceptedFileTypes: ['image/*', 'application/pdf', '.PDF'], allowsMultiple: true }
    const { accepted, rejected } = validateFiles([png, pdf, txt, upper], rules)
    expect(accepted).toEqual([png, pdf, upper])
    expect(rejected).toEqual([{ file: txt, reason: 'type' }])
  })

  it('rejects a file with no MIME type when only MIME types are accepted', () => {
    const unknown = file('data', '')
    expect(validateFiles([unknown], { acceptedFileTypes: ['image/*'] }).rejected[0].reason).toBe('type')
  })

  it('does not let a wildcard match a different top-level type', () => {
    expect(validateFiles([file('a.svg', 'application/svg')], { acceptedFileTypes: ['image/*'] }).accepted).toEqual([])
  })

  it('rejects files over maxSize and accepts a file exactly at it', () => {
    const big = file('big.png', 'image/png', 11)
    const exact = file('ok.png', 'image/png', 10)
    const { accepted, rejected } = validateFiles([big, exact], { maxSize: 10, allowsMultiple: true })
    expect(accepted).toEqual([exact])
    expect(rejected).toEqual([{ file: big, reason: 'size' }])
  })

  it('keeps the first valid file and rejects the rest as count when multiple is off', () => {
    const { accepted, rejected } = validateFiles([txt, png, pdf], {
      acceptedFileTypes: ['image/*', '.pdf'],
    })
    expect(accepted).toEqual([png])
    expect(rejected).toEqual([
      { file: txt, reason: 'type' },
      { file: pdf, reason: 'count' },
    ])
  })

  it('treats an empty accept list as no restriction', () => {
    expect(validateFiles([txt], { acceptedFileTypes: [] }).accepted).toEqual([txt])
  })
})
