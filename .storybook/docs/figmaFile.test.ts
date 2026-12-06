// The Getting Started/Figma page links to `figma/rudiment-ui-<version>.fig`, with the
// version read from package.json. A release that bumps the version without re-exporting
// the Figma library would ship a dead link, or a design file from another version.
import { existsSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import pkg from '../../package.json'

const dir = resolve(__dirname, '../public/figma')

test('the downloadable Figma file matches the package version', () => {
  const files = (existsSync(dir) ? readdirSync(dir) : []).filter((name) => name.endsWith('.fig'))
  // Export it from Figma (File → Save local copy) after updating the Cover's version stamp.
  expect(files).toEqual([`rudiment-ui-${pkg.version}.fig`])
})
