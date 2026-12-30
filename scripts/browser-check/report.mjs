// The compact report: failures first, and never more than LIMIT characters.
import { label } from './page.mjs'

const LIMIT = 18_000
const PER_SECTION = 25

export function format({ options, findings, order, arrows, tree, scrollers }, seconds) {
  const themesOf = ({ themes }) => {
    if (!themes.length) return ''
    if (options.themes.length > 1 && themes.length === options.themes.length) return ' [all themes]'
    return ` [${themes.join(', ')}]`
  }
  const section = (title, level) => {
    const list = findings.filter((finding) => finding.level === level)
    if (!list.length) return []
    const lines = list.slice(0, PER_SECTION).map((f) => `- ${f.area}: ${f.message}${themesOf(f)}`)
    if (list.length > PER_SECTION) lines.push(`- and ${list.length - PER_SECTION} more. Narrow it with --checks or --themes.`)
    return ['', `${title} (${list.length})`, ...lines]
  }
  const failures = findings.filter((finding) => finding.level === 'fail')
  const unchecked = findings.filter((finding) => finding.level === 'unknown').length
  const verdict = failures.length ? `FAIL: ${failures.length} failure(s) in ${[...new Set(failures.map((f) => f.area))].join(', ')}` : 'PASS'
  const lines = [
    `browser-check ${options.file} ${options.story}${options.open.map((step) => `, opened "${step}"`).join('')}${options.press.length ? `, pressed ${options.press.join(' ')}` : ''}`,
    `${verdict}${unchecked ? `, ${unchecked} not checked` : ''}. Ran ${options.checks.join(', ')}; ${options.themes.length} theme(s); ${seconds.toFixed(1)}s`,
  ]
  if (options.usesTailwind && !options.tailwind) {
    lines.push('Note: this stories file uses utility classes, which did nothing here. Add --tailwind if the layout looks wrong.')
  }
  if (options.names.length > 1) {
    lines.push(`Other stories: ${options.names.filter((name) => name !== options.story).join(', ')}`.slice(0, 400))
  }
  lines.push(...section('FAILURES', 'fail'), ...section('WARNINGS', 'warn'), ...section('NOT CHECKED', 'unknown'))

  if (options.checks.includes('focus')) {
    const walked = arrows ? 'walked with ArrowDown' : "arrow keys inside a composite aren't walked"
    lines.push('', `FOCUS ORDER (each indicator's weakest theme; ${walked})`)
    if (!order.length) lines.push('Nothing takes focus.')
    order.forEach((stop, i) => {
      const ratio = stop.indicator?.ratio
      lines.push(`${i + 1}. ${label(stop)}${ratio ? `  indicator ${ratio.toFixed(1)}:1` : ''}`)
    })
  }
  if (scrollers.size) lines.push('', 'Tables and the like that scroll sideways at 320px, which 1.4.10 allows:', ...[...scrollers].slice(0, 10).map((line) => `- ${line}`))

  let report = lines.join('\n')
  if (report.length > LIMIT) report = `${report.slice(0, LIMIT)}\n... cut at ${LIMIT} characters.`
  if (options.checks.includes('tree') && tree.length) {
    const header = `\n\nACCESSIBILITY TREE (Chromium, ${options.themes[0]})`
    let room = LIMIT - report.length - header.length
    const kept = []
    for (const line of tree) {
      room -= line.length + 1
      if (room < 0) break
      kept.push(line)
    }
    report += `${header}\n${kept.join('\n')}`
    if (kept.length < tree.length) report += `\n... ${tree.length - kept.length} more lines. Run with --checks tree for more.`
  }
  return report
}
