#!/usr/bin/env node
// Checks one story in headless Chromium: text contrast and focus indicators in every theme, focus
// order, reflow at 320px, and the accessibility tree. `--help` lists the options.
// Test it with `node --test scripts/browser-check/selftest.mjs`.
import { parseArgs } from 'node:util'
import { CHECKS, CheckError, check, findStory, THEMES } from './browser-check/run.mjs'
import { format } from './browser-check/report.mjs'

const HELP = `node scripts/browser-check.mjs <target> [options]

target   Drawer | Drawer/Placement | components-overlays-drawer--placement | path/to/X.stories.tsx
         A component alone checks its first story.

--open <name>    Press Enter on the button with this accessible name or visible text before checking.
                 It must open a dialog, menu, list or tooltip, or expand something. A Playwright
                 selector works too, such as 'role=menuitem[name="Share"]'. Repeat it to nest.
--press "<keys>" Keys to press after opening, such as "ArrowDown ArrowDown".
--themes <list>  Comma separated. Default: all of ${THEMES.join(', ')}.
--checks <list>  Default: ${CHECKS.join(',')}.
--args <json>    Story args, such as '{"isDisabled":true}'.
--bg <name>      Page background: --rudi-color-background-<name>. Default: surface-base.
--width <px>     Viewport width for everything but reflow. Default: 1280.
--wait <ms>      Extra wait before checking, for content that loads late.
--stops <n>      Most tab stops to visit. Default: 60.
--tailwind       Load Storybook's stylesheet (Tailwind and its reset) instead of the library's own.
--list           Print the target's stories and stop.

Exit code: 0 passed, 1 failures, 2 couldn't run.`

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      open: { type: 'string', multiple: true },
      press: { type: 'string' },
      themes: { type: 'string' },
      checks: { type: 'string' },
      args: { type: 'string' },
      bg: { type: 'string' },
      width: { type: 'string' },
      wait: { type: 'string' },
      stops: { type: 'string' },
      tailwind: { type: 'boolean' },
      list: { type: 'boolean' },
      help: { type: 'boolean' },
    },
  })
  if (values.help || positionals.length !== 1) {
    console.log(HELP)
    return values.help ? 0 : 2
  }
  const [target] = positionals
  if (values.list) {
    const { file, names } = findStory(target)
    console.log(`${file}\n${names.join('\n')}`)
    return 0
  }
  const list = (value, allowed, what) => {
    const items = value.split(',').map((item) => (item === 'light' ? 'default' : item))
    const wrong = items.filter((item) => !allowed.includes(item))
    // A misspelled theme would render the default one and pass.
    if (wrong.length) throw new CheckError(`Unknown ${what}: ${wrong.join(', ')}. Use: ${allowed.join(', ')}`)
    return items
  }
  const number = (name) => {
    const value = Number(values[name])
    if (!Number.isInteger(value) || value <= 0) throw new CheckError(`--${name} takes a positive whole number`)
    return value
  }
  if (values.args) {
    try {
      JSON.parse(values.args)
    } catch {
      throw new CheckError(`--args isn't JSON: ${values.args}`)
    }
  }
  const options = { target }
  if (values.open) options.open = values.open
  if (values.press) options.press = values.press.split(/\s+/).filter(Boolean)
  if (values.themes) options.themes = list(values.themes, THEMES, 'theme')
  if (values.checks) options.checks = list(values.checks, CHECKS, 'check')
  if (values.args) options.args = values.args
  if (values.bg) options.bg = values.bg
  if (values.tailwind) options.tailwind = true
  for (const name of ['width', 'wait', 'stops']) if (values[name]) options[name] = number(name)

  const started = Date.now()
  const result = await check(options)
  console.log(format(result, (Date.now() - started) / 1000))
  return result.findings.some((finding) => finding.level === 'fail') ? 1 : 0
}

try {
  process.exitCode = await main()
} catch (error) {
  console.error(error instanceof CheckError || error.code?.startsWith('ERR_PARSE_ARGS') ? error.message : error.stack)
  process.exitCode = 2
}
