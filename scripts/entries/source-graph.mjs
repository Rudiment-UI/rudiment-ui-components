// Reads the library's source to answer three questions for the per-component build:
//   - which import path does each public export belong to? (`collectEntries`)
//   - which modules and stylesheets does a path need? (`moduleGraph`)
//   - which class names can meet on one element? (`collectSharedElements`)
//
// Everything comes from `src/index.ts` and what it imports, so a new component gets its path and
// its stylesheet without being listed anywhere.
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import ts from 'typescript'

export const SRC = 'src'
const INDEX = `${SRC}/index.ts`

const kebab = (name) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()

/**
 * A path is named after the module's folder: `components/Button/Button` is `button`. These are the
 * modules whose folder doesn't name them: a second component in a shared folder, or a folder whose
 * main component has a longer name.
 */
const PATH_NAMES = {
  'components/DatePicker/DateRangePicker': 'date-range-picker',
  'components/Checkbox/CheckboxGroup': 'checkbox-group',
  'components/Kanban/KanbanBoard': 'kanban-board',
  'components/Kanban/KanbanColumn': 'kanban-board',
  'components/Kanban/KanbanCard': 'kanban-board',
}

/** Exports that a path needs from another path's folder, and the React Aria types its props take. */
const ALSO_EXPORTS = {
  'combo-box': ['RudiOption', 'RudiOptionProps', 'Key'],
  menu: ['Key', 'Selection'],
  'search-select': ['Key'],
  select: ['Key'],
  table: ['Key', 'Selection', 'SortDescriptor'],
  tabs: ['Key'],
}

/** Paths that already exist on their own (`rudiment-ui/cn`). */
const HAND_WRITTEN = new Set(['utils/cn'])

function pathNameOf(specifier, exportName) {
  // Re-exported from a dependency, such as React Aria's Separator: named after the export.
  if (!specifier.startsWith('./')) return kebab(exportName.replace(/^Rudi/, ''))
  const module = specifier.slice(2)
  if (PATH_NAMES[module]) return PATH_NAMES[module]
  const [root, ...rest] = module.split('/')
  return kebab(root === 'hooks' ? rest[0] : rest.at(-2))
}

/**
 * The public import paths: `[{ path: 'button', exports: [{ name, from, local, isType }] }]`.
 * `from` is the specifier as `src/index.ts` writes it.
 */
export function collectEntries(indexText = readFileSync(INDEX, 'utf8')) {
  const sourceFile = ts.createSourceFile(INDEX, indexText, ts.ScriptTarget.Latest, true)
  const entries = new Map()
  const everything = new Map()
  const shared = []
  for (const statement of sourceFile.statements) {
    if (ts.isImportDeclaration(statement)) continue
    if (!ts.isExportDeclaration(statement) || !statement.exportClause || !ts.isNamedExports(statement.exportClause)) {
      throw new Error(`${INDEX}: only \`export { … } from '…'\` can be given an import path, found "${statement.getText()}".`)
    }
    const from = statement.moduleSpecifier.text
    // Kept for re-exports from a dependency, whose own types don't describe our use of them.
    const doc = from.startsWith('.') ? undefined : statement.getFullText().match(/\/\*\*[^]*?\*\//)?.[0]
    for (const element of statement.exportClause.elements) {
      const name = element.name.text
      const item = { name, local: (element.propertyName ?? element.name).text, from, isType: statement.isTypeOnly || element.isTypeOnly, doc }
      everything.set(name, item)
      if (HAND_WRITTEN.has(from.slice(2))) continue
      // Shared types, such as RudiSpace, come with every path whose modules use them.
      if (from.startsWith('./utils/')) {
        if (!item.isType) throw new Error(`${INDEX}: ${name} is a util with no import path. Add one for it.`)
        shared.push(item)
        continue
      }
      const key = pathNameOf(from, name)
      if (!entries.has(key)) entries.set(key, { path: key, exports: [] })
      entries.get(key).exports.push(item)
    }
  }
  // Types from a module that no path is named after, such as a chart tooltip's payload.
  for (const [key, { exports }] of entries) {
    if (!exports.every(({ isType }) => isType)) continue
    entries.delete(key)
    shared.push(...exports)
  }
  for (const [key, names] of Object.entries(ALSO_EXPORTS)) {
    for (const name of names) entries.get(key)?.exports.push(everything.get(name))
  }
  for (const entry of entries.values()) {
    entry.modules = moduleGraph(entry.exports.flatMap(({ from, isType }) => (isType || !from.startsWith('.') ? [] : [resolveModule(from, INDEX)])))
    for (const item of shared) {
      if (entry.modules.includes(resolveModule(item.from, INDEX))) entry.exports.push(item)
    }
  }
  return [...entries.values()]
}

/** The file a relative or `@/` specifier points at, or null for a package. */
export function resolveModule(specifier, importer) {
  const base = specifier.startsWith('@/')
    ? path.join(SRC, specifier.slice(2))
    : specifier.startsWith('.') && path.join(path.dirname(importer), specifier)
  if (!base) return null
  const file = ['', '.ts', '.tsx'].map((extension) => base + extension).find((f) => path.extname(f) && existsSync(f))
  if (!file) throw new Error(`${importer}: can't find "${specifier}".`)
  return file.replaceAll('\\', '/')
}

const parsed = new Map()
function parse(file) {
  if (!parsed.has(file)) {
    parsed.set(file, ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX))
  }
  return parsed.get(file)
}

/** The files a module imports at runtime, in order. */
function importsOf(file) {
  if (!/\.tsx?$/.test(file)) return []
  return parse(file).statements.flatMap((statement) => {
    const isTypeOnly = ts.isImportDeclaration(statement) ? statement.importClause?.isTypeOnly : statement.isTypeOnly
    if (!statement.moduleSpecifier || isTypeOnly) return []
    return resolveModule(statement.moduleSpecifier.text, file) ?? []
  })
}

/** Every module and stylesheet the files reach, in the order an ES module graph runs them. */
export function moduleGraph(files) {
  const seen = new Set()
  const order = []
  const visit = (file) => {
    if (seen.has(file)) return
    seen.add(file)
    importsOf(file).forEach(visit)
    order.push(file)
  }
  files.forEach(visit)
  return order
}

const isExternalClassName = (node) => ts.isIdentifier(node) && /^(?:\w+C|c)lassName$/.test(node.text)

/** Text in string and template literals under a node. A template's `${…}` is written as `*`. */
function literals(node, found = []) {
  if (ts.isStringLiteralLike(node)) found.push(node.text)
  else if (ts.isTemplateExpression(node)) {
    found.push(node.head.text + node.templateSpans.map((span) => `*${span.literal.text}`).join(''))
    node.templateSpans.forEach((span) => literals(span.expression, found))
  } else node.forEachChild((child) => void literals(child, found))
  return found
}
/** The `rudi-` class names in an expression, following variables such as `sizeClass` to their values. */
function classNamesIn(node) {
  const names = literals(node)
  const follow = (n) => {
    if (ts.isIdentifier(n)) {
      const declares = (d) => ts.isVariableDeclaration(d) && d.name.getText() === n.text && d.initializer
      contains(node.getSourceFile(), (d) => void (declares(d) && names.push(...literals(d.initializer))))
    }
    n.forEachChild(follow)
  }
  follow(node)
  return [...new Set(names.flatMap((text) => text.split(/\s+/)))].filter((name) => name.startsWith('rudi-'))
}

function contains(node, test) {
  return test(node) || !!node.forEachChild((child) => contains(child, test) || undefined)
}

/** The custom properties a module's code names. `--rudi-spacing-${n}` gives `--rudi-spacing-*`. */
export function tokensInModule(file) {
  if (!/\.tsx?$/.test(file)) return []
  return literals(parse(file)).flatMap((text) => text.match(/--rudi-[\w-]*\*?/g) ?? [])
}

/**
 * The class names that can meet on one element: `[[own, met], …]`, each a list of names where
 * `*` stands for any text.
 *
 * A component merges the `className` it's given into its root, so a class passed to a component
 * (`<RudiIcon className="rudi-button__icon">`) meets that component's own classes. `as` can render
 * a layout primitive as any component, so its classes can meet every component's.
 */
export function collectSharedElements(files) {
  const modules = files.filter((file) => file.endsWith('.tsx')).map((file) => {
    const imported = new Map()
    for (const statement of parse(file).statements) {
      if (!ts.isImportDeclaration(statement)) continue
      const target = resolveModule(statement.moduleSpecifier.text, file)
      const { name, namedBindings } = statement.importClause ?? {}
      if (!target) continue
      if (name) imported.set(name.text, target)
      if (namedBindings && ts.isNamedImports(namedBindings)) namedBindings.elements.forEach((e) => imported.set(e.name.text, target))
    }
    const module = { file, receives: new Set(), passesOn: new Set(), passed: [], together: [] }
    const visit = (node) => {
      const isClassExpression =
        (ts.isCallExpression(node) && node.expression.getText() === 'cn') || (ts.isJsxAttribute(node) && /className$/i.test(node.name.getText()))
      if (isClassExpression) {
        const names = classNamesIn(node)
        if (names.length > 1) module.together.push(names)
        const isMerged = contains(node, (n) => isExternalClassName(n) && !(ts.isJsxAttribute(n.parent) && n.parent.name === n))
        if (isMerged) names.forEach((name) => module.receives.add(name))
        if (ts.isJsxAttribute(node)) {
          const tag = node.parent.parent.tagName.getText()
          const isAnyComponent = contains(parse(file), (n) => ts.isBindingElement(n) && n.propertyName?.getText() === 'as' && n.name.getText() === tag)
          const target = isAnyComponent ? '*' : imported.get(tag)
          // `as="div"` is an element. Any other `as` could be a component.
          const setsAs = node.parent.properties.some(
            (p) => ts.isJsxSpreadAttribute(p) || (p.name.getText() === 'as' && !ts.isStringLiteral(p.initializer)),
          )
          if (target && names.length) module.passed.push({ names, target, setsAs })
          if (target && isMerged) module.passesOn.add(target)
        }
      }
      node.forEachChild(visit)
    }
    visit(parse(file))
    return module
  })

  const everyReceiver = [...new Set(modules.flatMap((module) => [...module.receives]))]
  const receivers = (target, setsAs, seen = new Set()) => {
    if (target === '*') return setsAs ? everyReceiver : []
    if (seen.has(target)) return []
    seen.add(target)
    const module = modules.find(({ file }) => file === target)
    if (!module) return []
    return [...module.receives, ...[...module.passesOn].flatMap((next) => receivers(next, setsAs, seen))]
  }
  return modules.flatMap((module) => [
    ...module.together.map((names) => [names, names]),
    ...module.passed.map(({ names, target, setsAs }) => [names, [...new Set(receivers(target, setsAs || target === '*'))]]),
  ])
}

/**
 * The import paths a file outside the library would use for the components it renders, and the
 * tokens it names itself. Used to load the right stylesheets for a story.
 */
export function usedBy(file, entries) {
  const names = new Set()
  const own = new Set()
  const isLibrary = (f) => /^src\/(components|layouts|typography|hooks)\//.test(f) && !/\.stories\.tsx$/.test(f)
  const byModule = Map.groupBy(
    entries.flatMap(({ path: name, exports }) => exports.filter((e) => !e.isType && e.from.startsWith('.')).map((e) => ({ ...e, path: name }))),
    ({ from }) => resolveModule(from, INDEX),
  )
  const visit = (current) => {
    if (own.has(current)) return
    own.add(current)
    if (!/\.tsx?$/.test(current)) return
    for (const statement of parse(current).statements) {
      const specifier = statement.moduleSpecifier?.text.replace(/\?raw$/, '')
      if (!specifier || !ts.isImportDeclaration(statement) || statement.importClause?.isTypeOnly) continue
      const target = resolveModule(specifier, current)
      if (!target) continue
      const imported = (statement.importClause?.namedBindings?.elements ?? []).map((e) => (e.propertyName ?? e.name).text)
      if (target === INDEX) {
        for (const { path: name, exports } of entries) if (exports.some((e) => !e.isType && imported.includes(e.name))) names.add(name)
      } else if (isLibrary(target)) byModule.get(target)?.slice(0, 1).forEach((e) => names.add(e.path))
      else visit(target)
    }
  }
  visit(file)
  return { paths: [...names], files: [...own] }
}
