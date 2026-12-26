// Fails when importing one component from the built package drags in dependencies
// that belong to other components. Bundles `import { X } from <package entry>` the way
// a consumer's bundler would (peer dependencies external, everything else included)
// and checks which packages end up in the output.
//
//   node scripts/check-tree-shaking.mjs           # checks the package's "module" entry
//   node scripts/check-tree-shaking.mjs path.js   # checks another build of the entry
//
// Run after `npm run build`. Sizes are tracked separately by size-limit (`.size-limit.json`);
// this guards *what* ends up in the bundle, with a message that names the leak.
// It also checks that each component's own path (`rudiment-ui/button`) reaches only its own files.
import { build } from 'esbuild'
import { globSync, readFileSync } from 'node:fs'
import { dirname, relative, resolve } from 'node:path'
import { collectEntries } from './entries/source-graph.mjs'

const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
const entry = resolve(process.argv[2] ?? pkg.module)
const peers = Object.keys(pkg.peerDependencies ?? {})

// Each dependency that only some components need, mapped to a test for the package names
// esbuild reports. Anything else in `dependencies` is shared enough not to police.
const heavy = {
  recharts: (p) => p === 'recharts' || p.startsWith('d3-') || p === 'victory-vendor',
  '@dnd-kit': (p) => p.startsWith('@dnd-kit/'),
  'date pickers': (p) => p === '@internationalized/date' || p.endsWith('/datepicker') || p.endsWith('/calendar'),
  'tables': (p) => p === '@react-aria/table' || p === '@react-stately/table' || p === '@react-aria/grid',
}

const checks = [
  { imports: ['RudiStack', 'RudiText', 'RudiHeading'], forbid: Object.keys(heavy) },
  { imports: ['RudiButton'], forbid: Object.keys(heavy) },
  { imports: ['RudiIcon'], forbid: Object.keys(heavy) },
  { imports: ['RudiLineChart'], forbid: ['@dnd-kit', 'date pickers', 'tables'] },
  { imports: ['RudiKanbanBoard'], forbid: ['recharts', 'date pickers', 'tables'] },
]

const packageOf = (path) => path.match(/node_modules\/((?:@[^/]+\/)?[^/]+)/)?.[1] ?? null

let failed = 0
for (const { imports, forbid } of checks) {
  const result = await build({
    stdin: {
      contents: `import { ${imports.join(', ')} } from ${JSON.stringify(entry)}\nconsole.log(${imports.join(', ')})`,
      resolveDir: process.cwd(),
    },
    bundle: true,
    write: false,
    metafile: true,
    minify: true,
    format: 'esm',
    outdir: 'out',
    logLevel: 'silent',
    loader: { '.css': 'empty' },
    // Match `react` and its subpaths (`react/jsx-runtime`, `react-dom/client`).
    external: peers.flatMap((p) => [p, `${p}/*`]),
  })
  const [output] = Object.values(result.metafile.outputs)
  const bytes = new Map()
  for (const [path, { bytesInOutput }] of Object.entries(output.inputs)) {
    const name = packageOf(path)
    if (name && bytesInOutput > 0) bytes.set(name, (bytes.get(name) ?? 0) + bytesInOutput)
  }
  const leaks = forbid.flatMap((group) => {
    const hits = [...bytes].filter(([name]) => heavy[group](name))
    return hits.length ? [`${group} (${hits.map(([n, b]) => `${n} ${(b / 1024).toFixed(1)} kB`).join(', ')})`] : []
  })
  const label = `import { ${imports.join(', ')} }`
  if (leaks.length) {
    failed++
    console.error(`✖ ${label} pulls in:\n    ${leaks.join('\n    ')}`)
  } else {
    console.log(`✔ ${label}`)
  }
}

if (failed) {
  console.error(
    `\n${failed} of ${checks.length} imports include code for components they didn't import.` +
      '\nA top-level call the bundler cannot prove pure (forwardRef, Object.assign, createContext)' +
      ' keeps its module alive; check the build output shape in vite.config.ts.',
  )
  process.exit(1)
}

// A path must not reach a file its component doesn't import. A Next.js Server Component sends every
// file the path reaches to the browser, used or not, so nothing is tree-shaken here.
const dist = dirname(entry)
const strays = []
for (const { path, modules } of collectEntries()) {
  const { metafile } = await build({
    entryPoints: [resolve(dist, 'entries', `${path}.js`)],
    bundle: true,
    write: false,
    metafile: true,
    treeShaking: false,
    format: 'esm',
    outdir: 'out',
    logLevel: 'silent',
    packages: 'external',
  })
  const own = new Set(modules.map((file) => file.replace(/^src\//, '').replace(/\.tsx?$/, '.js')))
  const reached = Object.keys(metafile.inputs).map((file) => relative(dist, resolve(file)).replaceAll('\\', '/'))
  const extra = reached.filter((file) => file !== `entries/${path}.js` && !own.has(file))
  if (extra.length) strays.push(`rudiment-ui/${path}: ${extra.join(', ')}`)
}
if (strays.length) {
  console.error(`✖ Paths that reach files of other components:\n    ${strays.join('\n    ')}`)
  process.exit(1)
}
console.log('✔ One path per component')

// Every file is a client module except `cn`, published as `rudiment-ui/cn` for Server Components.
// The entry needs the directive too: without it, Next.js sends every component to every page.
const problems = globSync('**/*.js', { cwd: dirname(entry) }).flatMap((file) => {
  const isClient = /^["']use client["']/.test(readFileSync(resolve(dirname(entry), file), 'utf8'))
  const isServerSafe = file.replaceAll('\\', '/') === 'utils/cn.js'
  if (isClient !== isServerSafe) return []
  return [`${file} ${isClient ? "must not start with 'use client'" : "is missing 'use client'"}`]
})
if (problems.length) {
  console.error(`✖ Server Component boundaries:\n    ${problems.join('\n    ')}`)
  process.exit(1)
}
console.log('✔ Server Component boundaries')
