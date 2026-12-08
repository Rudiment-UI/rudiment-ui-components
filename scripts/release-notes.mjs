// Prints one version's section of CHANGELOG.md, for the GitHub release notes:
// `node scripts/release-notes.mjs 0.15.0` (default: the package.json version).
// Fails when the version has no entry, so CI never publishes an empty release.
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

export function releaseNotes(changelog, version) {
  const lines = changelog.split(/\r?\n/)
  const start = lines.findIndex((line) => line.startsWith(`## [${version}]`))
  if (start === -1) throw new Error(`CHANGELOG.md has no "## [${version}]" entry.`)
  const length = lines.slice(start + 1).findIndex((line) => line.startsWith('## ['))
  const notes = lines.slice(start + 1, length === -1 ? undefined : start + 1 + length).join('\n').trim()
  if (!notes) throw new Error(`The CHANGELOG.md entry for ${version} is empty.`)
  return notes
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8')
  const version = process.argv[2] ?? JSON.parse(read('../package.json')).version
  console.log(releaseNotes(read('../CHANGELOG.md'), version))
}
