// Type-checks every hand-written story source (`parameters.docs.source.code`), so a sample works when it's
// copied. A sample can leave out its imports from the library and React, which the docs site adds. It must
// declare every other name itself.
import { join, resolve } from 'node:path'
import ts from 'typescript'
import { expect, it } from 'vitest'

type Story = { parameters?: { docs?: { source?: { code?: string } } } }

const src = resolve(__dirname, '../../src')
const REACT = ['useCallback', 'useEffect', 'useId', 'useMemo', 'useRef', 'useState']

const modules = import.meta.glob<Record<string, unknown> & { default: { title: string } }>(
  ['../../src/{components,layouts,typography}/**/*.stories.tsx'],
  { eager: true },
)

const samples = Object.values(modules).flatMap((mod) =>
  Object.entries(mod).flatMap(([name, story]) => {
    const code = (story as Story)?.parameters?.docs?.source?.code
    // Leaves out samples in CSS, HTML or a shell.
    const isTsx = code && /^(<Rudi|<>|const |function |import |export |type |'use client'|\/\/)/.test(code)
    return isTsx ? [{ name: `${mod.default.title} ${name}`, code }] : []
  }),
)

const options: ts.CompilerOptions = {
  strict: true,
  noEmit: true,
  skipLibCheck: true,
  jsx: ts.JsxEmit.ReactJSX,
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  types: ['vite/client'],
  paths: { '@/*': [join(src, '*')], 'rudiment-ui': [join(src, 'index.ts')] },
}

function libraryExports(): string[] {
  const program = ts.createProgram([join(src, 'index.ts')], options)
  const checker = program.getTypeChecker()
  const index = checker.getSymbolAtLocation(program.getSourceFile(join(src, 'index.ts'))!)!
  return checker.getExportsOfModule(index).map((symbol) => symbol.name)
}

/** The sample as a module. JSX at the top level becomes what a component returns. */
function toModule(source: string, library: string[]): string {
  const imports = source.match(/^import .*$/gm) ?? []
  const code = source.replace(/^import .*$/gm, '')
  const jsx = /^</m.exec(code)
  const sample = jsx
    ? `export function Sample() {\n${code.slice(0, jsx.index)}\nreturn <>\n${code.slice(jsx.index)}\n</>\n}`
    : code
  if (!source.includes("from 'rudiment-ui'")) imports.push(`import { ${library.join(', ')} } from 'rudiment-ui'`)
  if (!source.includes("from 'react'")) imports.push(`import { ${REACT.join(', ')} } from 'react'`)
  return `${imports.join('\n')}\n${sample}`
}

it('type-checks every hand-written story source', { timeout: 120_000 }, () => {
  expect(samples.length).toBeGreaterThan(30)
  const library = libraryExports()
  const files = new Map(samples.map(({ name, code }, i) => [join(src, `sample-${i}.tsx`), { name, text: toModule(code, library) }]))

  const host = ts.createCompilerHost(options)
  const { fileExists, readFile, getSourceFile } = host
  host.fileExists = (file) => files.has(file) || fileExists(file)
  host.readFile = (file) => files.get(file)?.text ?? readFile(file)
  host.getSourceFile = (file, ...rest) => {
    const sample = files.get(file)
    return sample ? ts.createSourceFile(file, sample.text, ts.ScriptTarget.ES2022) : getSourceFile(file, ...rest)
  }
  const program = ts.createProgram([...files.keys()], options, host)
  const errors = [...files].flatMap(([file, { name }]) => {
    const source = program.getSourceFile(file)!
    return [...program.getSyntacticDiagnostics(source), ...program.getSemanticDiagnostics(source)].map(
      ({ messageText, start }) => {
        const line = source.text.slice(0, start).split('\n').length - 1
        return `${name}: ${ts.flattenDiagnosticMessageText(messageText, ' ')} (${source.text.split('\n')[line].trim()})`
      },
    )
  })
  expect(errors).toEqual([])
})
