import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { releaseNotes } from './release-notes.mjs'

const root = resolve(__dirname, '..')
const changelog = '# Changelog\n\n## [Unreleased]\n\n## [0.2.0] - 2026-01-02\n\n### Added\n\n- Two\n\n## [0.1.0] - 2026-01-01\n\n- One\n'

test('returns only the requested version, without its heading', () => {
  expect(releaseNotes(changelog, '0.2.0')).toBe('### Added\n\n- Two')
  expect(releaseNotes(changelog, '0.1.0')).toBe('- One')
})

test('fails on a missing or empty entry', () => {
  expect(() => releaseNotes(changelog, '0.3.0')).toThrow('no "## [0.3.0]" entry')
  expect(() => releaseNotes(changelog, 'Unreleased')).toThrow('is empty')
})

// CI releases whatever version reaches main, so a bump without notes must fail before then.
test('the package.json version has a changelog entry GitHub will accept', () => {
  const { version } = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'))
  const notes = releaseNotes(readFileSync(resolve(root, 'CHANGELOG.md'), 'utf8'), version)
  expect(notes.length).toBeLessThan(125_000)
})
