# Rudiment UI

![Rudiment UI: Build from the rudiments. React Aria components styled by design tokens, with three token tiers, eight themes, and a Figma library that mirrors the code. Beside the text is the Rudiment mark, a lowercase "r" with a red dot that has two eyes.](.storybook/public/figma/cover.webp)

> Rudiment is still in beta (not even beta, really) and should not be used in production. I'm happy to accept pull requests that help improve this tool.

An accessible component library for React 18 and 19, built on [React Aria](https://react-spectrum.adobe.com/react-aria/), and styled with BEM classes and `--rudi-*` design-token custom properties.

**Documentation:** [rudimentui.com](https://rudimentui.com). To try components and change their props, use the [Storybook](https://storybook.rudimentui.com).

Install it as a package, or clone it, swap the tokens, and ship your own design system.

## What's included

| Category              | Components                                                                                                                                                                               |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **UI Components**     | Button, Input, Checkbox, CheckboxGroup, Select, Dialog, Drawer, Switch, RadioGroup, Tooltip, Alert, IconButton, Badge, Tag, Avatar, Card, Icon, NavItem, ProgressBar, StatCard, CircularProgress |
| **Charts**            | BarChart, LineChart, DonutChart, Sparkline                                                                                                                                               |
| **Kanban**            | KanbanBoard, KanbanColumn, KanbanCard                                                                                                                                                    |
| **Typography**        | Heading, Text, Prose                                                                                                                                                                     |
| **Layout Primitives** | Box, Stack, Cluster, Grid, Sidebar, Center, Cover, Switcher                                                                                                                              |

Also included: a three-tier design token architecture, eight built-in themes (Default plus the Roomy, Soft, and Compressed modifier themes, each in light and dark variants), motion tokens, a data visualization palette, surface tokens, and a Vitest test suite with accessibility checks.

See it in a real app: [Vitrea](https://vitrea-rudiment.netlify.app), a demo cold-chain shipping app built entirely with Rudiment UI.

## Quick start

### As a dependency

```bash
npm install rudiment-ui
# or straight from source
npm install github:Rudiment-UI/rudiment-ui
```

`react` and `react-dom` 18.2 or later, or 19, are peer dependencies. Install them alongside it. If you use TypeScript, you also need `@types/react` 18.2.6 or later (18.3 recommended).

Import the stylesheet once at your app's entry point:

```tsx
import 'rudiment-ui/styles'
```

This ships the component styles plus all eight themes. It does **not** include Tailwind — components are styled with plain BEM classes and CSS custom properties, and the bundle contains no bare-element selectors, so it will not reset or clobber your app's own styles.

Every export is marked `"use client"`, so the package can be imported directly into a Next.js App Router Server Component without a re-export barrel.

To ship only the components you use, import each one from its own path. See [One path per component](#one-path-per-component).

### As a template (to build your own design system)

```bash
# Clone the template
git clone https://github.com/Rudiment-UI/rudiment-ui-components.git my-design-system
cd my-design-system

# Install dependencies
npm install

# Start Storybook (development)
npm run dev
```

Open [http://localhost:6006](http://localhost:6006) to browse components and documentation.

---

# Using Rudiment UI in your app

## Setup

```tsx
// app entry — main.tsx, _app.tsx, or app/layout.tsx
import 'rudiment-ui/styles'
```

That single import is the whole setup. There's no provider to mount. `RudiDialog` portals itself, and `useChartTheme` reads tokens from the element you pass it a ref to, or from `<html>` without one. The built-in charts pass their own root, so a `data-theme` or token override on a wrapper reaches them.

### One path per component

Every component, layout, typography component, and hook also has its own import path, with a stylesheet that holds only what it needs:

```tsx
import 'rudiment-ui/styles/button'
import { RudiButton } from 'rudiment-ui/button'
```

The path is the component's name without `Rudi`, in kebab case: `RudiDatePicker` is at `rudiment-ui/date-picker`. A component's parts, functions, and types come from the same path, so `RudiCardHeader` is at `rudiment-ui/card` and `rudiToast` is at `rudiment-ui/toast`. The hooks are at `rudiment-ui/use-chart-theme` and `rudiment-ui/use-loading-button`.

- **Load one stylesheet for each path you import from.** Every path has one. It includes the styles of the components it renders inside, so a dialog's close button needs nothing extra.
- **Put them all in one place, before your own CSS**, such as `main.tsx` or the root layout. Their order among themselves doesn't matter, and they can sit beside `rudiment-ui/styles`.
- **Add `rudiment-ui/styles/tokens` if your own CSS uses `--rudi-*` tokens.** A component's stylesheet has only the tokens that component needs.

In a Next.js Server Component, the path also keeps the rest of the library's JavaScript off the page. The [Performance guide](https://rudimentui.netlify.app/docs/performance) has the sizes.

`rudiment-ui` and `rudiment-ui/styles` still have everything. Use them when your app uses most of the library.

## API reference for AI agents and tooling

The package ships a reference generated from the TypeScript source, so it always matches the version you installed:

| File | Contents |
| ---- | -------- |
| `node_modules/rudiment-ui/dist/llms.txt` | Read this first: conventions, setup, themes and a one-line index of every component (about 10 KB) |
| `node_modules/rudiment-ui/dist/llms-full.txt` | Every component's props, defaults, examples, compound parts, inherited React Aria props and `ref` target, in Markdown |
| `node_modules/rudiment-ui/dist/components.json` | The same data as JSON, including types and descriptions for inherited props |
| `node_modules/rudiment-ui/dist/**/*.d.ts` | Type declarations with JSDoc on every component and prop, so editor hovers show the same descriptions |

They are also exported as `rudiment-ui/llms.txt`, `rudiment-ui/llms-full.txt` and `rudiment-ui/components.json`.

### Connect your coding agent

Set this up once per project. After that, an ordinary feature request is enough: your agent looks up Rudiment UI before it changes the interface, builds with your project's theme, and reports what the library can't express.

1. Connect the [MCP server](#mcp-server), if your agent supports MCP.
2. Paste this rule into `AGENTS.md`. For Claude Code, add the line `@AGENTS.md` to `CLAUDE.md`, or paste the rule there.
3. Fill in the theme lines, commit the file, and restart the agent.

```md
## UI: Rudiment UI

These rules apply to every change to what people see or use in this app, even
when the request doesn't mention Rudiment UI.

**Before you write UI code**

- Components come from `rudiment-ui`. Look up each one you plan to use. Don't
  rely on memory for names, props, or tokens.
- With the `rudiment-ui` MCP server, call `get_conventions` once per session,
  `search` to find a component, and `get_component` for its props.
- Without it, read `node_modules/rudiment-ui/dist/llms.txt`, then find
  `### RudiName` in `llms-full.txt` beside it.
- Reuse this app's own components first, then Rudiment UI's. Don't rebuild what
  they already have or add another UI library.

**This project's theme**

- Theme: [name, and the file that sets `data-theme`]
- Token overrides: [file, or "none"]
- Take colors, spacing, radii, and type from `--rudi-*` tokens, not fixed values.
- Don't edit the theme or its override file unless the request asks for it. Put
  other styles beside the component they belong to.

**What Rudiment UI can't express**

- If no component, prop, or token does what the request needs, build the
  smallest accessible alternative from native HTML and `--rudi-*` tokens. Don't
  hide the gap.
- End your reply with "Rudiment gaps": what was needed, what you looked up, and
  what you built instead, with its file. If there were none, write
  "Rudiment gaps: none".
```

Your agent can do step 3 for you:

```text
Fill in the theme lines of the Rudiment UI rule in AGENTS.md from this project.
```

### MCP server

The package also ships an [MCP](https://modelcontextprotocol.io) server, so agents can query the API instead of reading files. It runs locally from your `node_modules` and needs no network or extra install. It has five tools: `get_conventions`, `list_components`, `get_component`, `get_tokens` and `search`.

```bash
# Claude Code, from your project root (add --scope project to share it via .mcp.json)
claude mcp add rudiment-ui -- npx --no rudiment-ui-mcp
```

```jsonc
// .mcp.json / .cursor/mcp.json
{ "mcpServers": { "rudiment-ui": { "command": "npx", "args": ["--no", "rudiment-ui-mcp"] } } }
```

See [`mcp/README.md`](mcp/README.md) for VS Code, Codex and Claude Desktop setup, the tool reference and troubleshooting.

## Themes

Eight themes ship in the stylesheet. Set `data-theme` on a root element to switch:

| Theme           | Attribute                      |
| --------------- | ------------------------------ |
| Default (light) | _no attribute_                 |
| Dark            | `data-theme="dark"`            |
| Roomy           | `data-theme="roomy"`           |
| Roomy Dark      | `data-theme="roomy-dark"`      |
| Soft            | `data-theme="soft"`            |
| Soft Dark       | `data-theme="soft-dark"`       |
| Compressed      | `data-theme="compressed"`      |
| Compressed Dark | `data-theme="compressed-dark"` |

The default theme lives on `:root`, so **omit the attribute for it** — there is no `data-theme="light"`. Remove the attribute to return to default.

```tsx
type Theme =
  | 'default'
  | 'dark'
  | 'roomy'
  | 'roomy-dark'
  | 'soft'
  | 'soft-dark'
  | 'compressed'
  | 'compressed-dark'

function applyTheme(theme: Theme) {
  if (theme === 'default') {
    document.documentElement.removeAttribute('data-theme')
  } else {
    document.documentElement.setAttribute('data-theme', theme)
  }
}
```

Themes are scoped by attribute rather than element, so you can theme a subtree — a dark sidebar inside a light page — by putting `data-theme` on any wrapper.

For OS-driven dark mode, set `data-theme="auto"`: it applies the dark tokens when the system prefers dark and the default tokens otherwise, in pure CSS.

Charts follow theme changes automatically: `useChartTheme` re-resolves its colors when `data-theme` changes on the chart's element or an ancestor, or the OS color scheme flips.

## Tokens

Every visual value is a CSS custom property prefixed `--rudi-`, arranged in three tiers that resolve through `var()` chains. An override flows to the tiers below it only on an element that declares them, which is `:root` or an element with `data-theme`. On any other wrapper, a semantic override doesn't reach the components inside it.

```css
--rudi-color-neutral-900: #171717; /* 1. primitive  */
--rudi-color-brand-primary: var(--rudi-color-neutral-900); /* 2. semantic   */
--rudi-component-button-primary-bg: var(
  --rudi-color-brand-primary
); /* 3. component  */
```

To restyle one component, override its component tokens (`--rudi-component-<name>-*`). To rebrand everything, override the semantic tokens (`--rudi-color-*`) on `:root`, in your own stylesheet loaded after `rudiment-ui/styles`:

```css
:root {
  --rudi-color-brand-primary: #7c3aed;
  --rudi-color-brand-primary-hover: #6d28d9;
  --rudi-color-brand-primary-active: #5b21b6;
  --rudi-color-text-on-brand: #ffffff;
}
```

When you change `--rudi-color-brand-primary`, set `--rudi-color-text-on-brand` too. The dark themes switch it to a dark color, which puts dark text on your brand color.

**Overrides and themes.** `:root` and `[data-theme="…"]` have equal specificity, so a `:root` override loaded after the library wins in any theme set on `<html>`. It doesn't reach inside an element below `<html>` that has its own `data-theme`, because that theme declares its tokens on the element itself. Use `:root, [data-theme]` to cover those elements too, and add a block for any theme that needs its own values:

```css
:root,
[data-theme] {
  --rudi-color-brand-primary: #7c3aed;
}
[data-theme='dark'] {
  --rudi-color-brand-primary: #a78bfa;
}
```

The tokens worth reaching for most often:

| Purpose      | Tokens                                                                                                                             |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| **Brand**    | `--rudi-color-brand-primary`, `-hover`, `-active`                                                                                  |
| **Surfaces** | `--rudi-color-background-surface`, `-raised`, `-sunken`, `-overlay`, `--rudi-color-background-disabled`, `-inverted`               |
| **Text**     | `--rudi-color-text-default`, `-subtle`, `-disabled`, `-on-brand`, `-on-inverted`                                                   |
| **Borders**  | `--rudi-color-border-default`, `-focus`, `-error`                                                                                  |
| **Feedback** | `--rudi-color-feedback-{error,success,warning,info}` each with `-surface`, `-border`, `-text`                                      |
| **Charts**   | `--rudi-color-dataviz-series-1` … `-8`                                                                                             |
| **Spacing**  | `--rudi-spacing-{0,1,2,3,4,6,8,12}` (`0.25rem` steps — note 5, 7, 9–11 don't exist)                                                |
| **Radius**   | `--rudi-radius-{none,sm,md,lg,full}`                                                                                               |
| **Type**     | `--rudi-font-family-{sans,mono}`, `--rudi-font-size-{xs…4xl}`, `--rudi-font-weight-{regular,medium,semibold,bold}`                 |
| **Motion**   | `--rudi-motion-duration-{fast,base,slow}`, `--rudi-motion-easing-standard`                                                         |
| **Layout**   | `--rudi-layout-sidebar-width`, `--rudi-layout-grid-min-cell`, `--rudi-layout-center-max-width`, `--rudi-layout-switcher-threshold` |

Component tokens (`--rudi-component-*`), such as `--rudi-component-button-primary-bg`, `--rudi-component-card-bg` and `--rudi-component-input-bg`, change one component and leave the rest alone. The **Customizing** section of each component's page on the [docs site](https://rudimentui.com/components) lists its tokens.

## Components

```tsx
import { RudiButton, RudiInput, RudiStack } from 'rudiment-ui'

function LoginForm() {
  return (
    <RudiStack space="content">
      <RudiInput label="Email" type="email" />
      <RudiInput label="Password" type="password" />
      <RudiButton variant="primary">Sign in</RudiButton>
    </RudiStack>
  )
}
```

### Conventions worth knowing up front

- **Prefer `onPress` to `onClick`.** `RudiButton`, `RudiIconButton`, `RudiTag`, and `RudiNavItem` are built on React Aria and take `onPress`. React Aria handles pointer, touch, and keyboard activation in one event. `RudiButton` and `RudiIconButton` also accept `onClick`, but React Aria keeps it only for compatibility with other libraries.
- **`onChange` gives you a value, not an event.** `RudiInput` calls `onChange(value: string)`, `RudiCheckbox` calls `onChange(isSelected: boolean)`, `RudiCheckboxGroup` calls `onChange(value: string[])`.
- **Labels are required props, not children.** `RudiInput`, `RudiSelect`, `RudiRadioGroup`, `RudiCheckboxGroup`, `RudiProgressBar`, and the charts all take `label` as a string — it wires up the accessible name for you.
- **Icons are Iconify names.** Any prop typed as an icon takes a `"collection:name"` string, e.g. `icon="mdi:close"`. No icon imports needed. Run `npx rudiment-ui-icons` and pass its output to `registerRudiIcons` to bundle your icons instead of loading them from the Iconify API.
- **`className` is merged, not replaced** — every component runs it through `clsx` + `tailwind-merge`. `cn` is exported if you want the same helper.
- **Layout primitives are polymorphic and spread props**; components are not. `RudiStack`, `RudiBox`, `RudiText` etc. accept `as` plus any DOM attribute. `RudiButton`, `RudiCard`, `RudiAlert` have closed prop interfaces.

### Component reference

The tables below summarise the most-used props. The complete reference, generated from the source, is [`dist/llms-full.txt`](#api-reference-for-ai-agents-and-tooling). It also covers components not listed here: `RudiTextarea`, `RudiLink`, `RudiImage`, `RudiDivider`, `RudiDot`, `RudiRating`, `RudiStepper`, `RudiBreadcrumb`, `RudiPagination`, `RudiLinkList`, `RudiPopover`, `RudiSegmentedControl`, `RudiSearchSelect`, `RudiFileUpload`, `RudiStackedBar`, `RudiFloatingActionButton`, `RudiDescriptionList`, `RudiSparkline` and the Menu, Tabs and Table parts.

**Actions**

| Component    | Props                                                                                                                                                                                        |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `RudiButton`     | `variant?: 'primary' \| 'secondary' \| 'neutral' \| 'destructive' \| 'ghost'` (`'primary'`), `size?: 'sm' \| 'md' \| 'lg'` (`'md'`), `isLoading?`, `iconBefore?`, `iconAfter?`, `onPress?`, `isDisabled?`, `isSelected?` (toggle button) |
| `RudiIconButton` | `aria-label` **(required)**, `variant?` (`'secondary'`), `size?: 'sm' \| 'md' \| 'lg'` (`'md'`), `isLoading?`, `isSelected?`, `onPress?`; `children` is a single element |
| `RudiNavItem`    | `label` **(required)**, `icon?`, `isActive?`, `href?` (renders `<a>`, else `<button>`), `onPress?`, `badge?`, `isDisabled?`                                                                  |

**Forms**

| Component       | Props                                                                                                                                                                                                                                                                                      |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `RudiInput`         | `label` **(required)**, `type?: 'text' \| 'email' \| 'password' \| 'url' \| 'tel' \| 'search' \| 'number'` (`'text'`), `placeholder?`, `description?`, `errorMessage?` (sets invalid state), `isRequired?`, `isDisabled?`, `value?`, `defaultValue?`, `onChange?: (value: string) => void`, `onBlur?`, `name?`, `autoComplete?`, `inputMode?`, `maxLength?`, `isReadOnly?`, `autoFocus?`, `labelHidden?`, `labelPosition?: 'top' \| 'start'`, `labelEnd?`, `start?`, `end?`, `isRevealable?` (password), `showCount?`, `variant?: 'outlined' \| 'plain'`, `size?: 'md' \| 'lg' \| 'xl'` |
| `RudiNumberField`   | `label` **(required)**, `value?` / `defaultValue?: number \| null`, `onChange?: (value: number \| null) => void`, `minValue?`, `maxValue?`, `step?`, `formatOptions?: Intl.NumberFormatOptions`, `placeholder?`, `description?`, `errorMessage?`, `isRequired?`, `isDisabled?`, `isReadOnly?`, `name?`, `hideStepper?` |
| `RudiSlider`        | `label` **(required)**, `value?` / `defaultValue?: number \| [number, number]` (a pair makes a range), `onChange?`, `onChangeEnd?` (once, with the final value), `minValue?` (`0`), `maxValue?` (`100`), `step?` (`1`), `formatOptions?: Intl.NumberFormatOptions`, `formatValue?: (value: number) => string`, `thumbLabels?: [string, string]` (`['Minimum', 'Maximum']`), `name?: string \| [string, string]`, `labelHidden?`, `description?`, `errorMessage?`, `isDisabled?` |
| `RudiDatePicker`    | `label` **(required)**, `value?` / `defaultValue?: string \| null`, `onChange?: (value: string \| null) => void`, `granularity?: 'day' \| 'minute'` (`'day'`), `minValue?`, `maxValue?`, `isDateUnavailable?: (date: string) => boolean`, `hourCycle?: 12 \| 24`, `description?`, `errorMessage?`, `isRequired?`, `isDisabled?`, `isReadOnly?`, `name?` |
| `RudiDateRangePicker` | `label` **(required)**, `value?` / `defaultValue?: { start: string; end: string } \| null`, `onChange?`, `minValue?`, `maxValue?`, `isDateUnavailable?`, `description?`, `errorMessage?`, `isRequired?`, `isDisabled?`, `isReadOnly?`, `startName?`, `endName?` |
| `RudiCheckbox`      | `children` (label), `isSelected?`, `defaultSelected?`, `isIndeterminate?`, `onChange?: (isSelected: boolean) => void`, `isDisabled?`, `value?`, `variant?: 'default' \| 'chip'` |
| `RudiCheckboxGroup` | `label` **(required)**, `description?`, `value?: string[]`, `defaultValue?`, `onChange?: (value: string[]) => void`, `errorMessage?`, `isDisabled?`, `variant?: 'default' \| 'chip'`, `labelHidden?`, `labelSize?`, `descriptionPosition?` |
| `RudiSwitch`        | `children` (label), `isSelected?`, `defaultSelected?`, `onChange?: (isSelected: boolean) => void`, `isDisabled?`                                                                                                                                                                           |
| `RudiSelect`        | `label`, `items`, `children: (item) => ReactNode`, `selectedKey?`, `defaultSelectedKey?`, `onSelectionChange?: (key) => void`, `placeholder?`, `description?`, `errorMessage?`, `isRequired?`, `isDisabled?`, `disabledKeys?`, `labelHidden?`, `labelPosition?`, `labelEnd?` |
| `RudiComboBox`      | `label`, `items`, `children: (item) => RudiOption`, `selectedKey?`, `defaultSelectedKey?`, `onSelectionChange?: (key) => void`, `inputValue?`, `onInputChange?`, `menuTrigger?`, `allowsCustomValue?`, `emptyMessage?`, `placeholder?`, `description?`, `errorMessage?`, `isRequired?`, `isDisabled?`, `name?` |
| `RudiRadio`         | `value`, `children`, `isDisabled?` — must be rendered inside `RudiRadioGroup`                                                                                                                                                                                                                        |
| `RudiRadioGroup`    | `label`, `orientation?: 'horizontal' \| 'vertical'`, `value?`, `defaultValue?`, `onChange?: (value: string) => void`, `errorMessage?`, `isDisabled?`, `variant?: 'default' \| 'card'`, `labelHidden?`, `labelSize?`, `descriptionPosition?` |

`RudiSelect` renders its options from an `items` collection plus a render function that returns a `RudiOption` for each item:

```tsx
import { RudiSelect, RudiOption } from 'rudiment-ui'

const roles = [
  { id: 'viewer', label: 'Viewer' },
  { id: 'editor', label: 'Editor' },
  { id: 'admin', label: 'Admin' },
]

<RudiSelect label="Role" items={roles} placeholder="Choose a role" onSelectionChange={setRole}>
  {(item) => <RudiOption key={item.id}>{item.label}</RudiOption>}
</RudiSelect>
```

**Feedback & display**

| Component          | Props                                                                                                                                                                          |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `RudiAlert`            | `variant: 'info' \| 'success' \| 'warning' \| 'error'` **(required)**, `title?`, `icon?`, `isPolite?` (`role="status"` instead of `"alert"`), `dismissible?`, `onDismiss?`     |
| `RudiBadge`            | `variant?: 'default' \| 'success' \| 'warning' \| 'error' \| 'info'` (`'default'`), `size?: 'sm' \| 'md'` (`'md'`), `dot?` (hides children)                                    |
| `RudiTag`              | `variant?` (as Badge), `dismissible?`, `onDismiss?`, `onPress?` (switches root to `<button>`), `isDisabled?`                                                                   |
| `RudiAccordion`        | `headingLevel?: 1`–`6` (`3`), `expansionMode?: 'multiple' \| 'single'` (`'multiple'`), `expandedKeys?` / `defaultExpandedKeys?: string[]`, `onExpandedChange?: (keys: string[]) => void`, `RudiAccordion.Item` children |
| `RudiAccordionItem`    | `id` **(required)**, `title` **(required)**, `isDisabled?`. Same component as `RudiAccordion.Item` |
| `RudiAvatar`           | `src?`, `alt?`, `name?` (derives initials), `size?: 'sm' \| 'md' \| 'lg'` (`'md'`), `status?: 'success' \| 'warning' \| 'error' \| 'info'`                                     |
| `RudiIcon`             | `icon` **(required)**, `size?: 'sm' \| 'md' \| 'lg' \| number` (`'md'`), `color?`, `label?` (sets `role="img"`; without it the icon is `aria-hidden`)                          |
| `RudiProgressBar`      | `value` + `label` **(required)**, `minValue?` (`0`), `maxValue?` (`100`), `showValueLabel?`, `variant?: 'default' \| 'success' \| 'warning' \| 'error'`, `size?: 'sm' \| 'md'`, `labelHidden?`, `color?` |
| `RudiCircularProgress` | same as ProgressBar plus `size?: 'sm' \| 'md' \| 'lg'` and `children?` for custom center content                                                                               |
| `RudiStatCard`         | `label`, `value: string \| number`, `delta?: string`, `trend?: 'up' \| 'down' \| 'neutral'` (`'neutral'`), `children?`, `variant?: 'outlined' \| 'filled' \| 'inverse'` |

`RudiAlert` and `RudiTag` handle dismissal with internal state — once dismissed they render `null` and can't be reopened via props. Control visibility yourself if you need it back.

**Containers & overlays**

| Component                                                        | Props                                                                                                                |
| ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `RudiCard`                                                           | `variant?: 'default' \| 'outlined' \| 'elevated'` (`'default'`), `padding?: 'none' \| 'sm' \| 'md' \| 'lg'` (`'md'`) |
| `RudiDialog`                                                         | `isOpen`, `onClose`, `title` **(all required)**, `isDismissable?` (`true`, adds a close button), `size?: 'sm' \| 'md' \| 'lg'` (`'md'`), `icon?`, `headerActions?`; part `RudiDialog.Footer` for actions |
| `RudiDrawer`                                                         | Same as `RudiDialog`, plus `placement?: 'start' \| 'end'` (`'end'`); a full-height panel that slides in from that edge; part `RudiDrawer.Footer` for actions |
| `RudiTooltipTrigger` / `RudiTooltip`                                     | `delay?` (`500`ms), `closeDelay?` (`0`ms); children must be exactly `[trigger, tooltip]`                             |
| `RudiMenuTrigger` / `RudiMenu` / `RudiMenuItem` / `RudiMenuSection` / `RudiKeyboard` | React Aria menu primitives; `RudiMenuItem` adds `isDestructive?`                                                         |

`RudiCard` is compound — use the dot subcomponents:

```tsx
<RudiCard variant="elevated" padding="lg">
  <RudiCard.Header>Monthly revenue</RudiCard.Header>
  <RudiCard.Body>…</RudiCard.Body>
  <RudiCard.Footer>…</RudiCard.Footer>
</RudiCard>
```

`RudiDialog` and `RudiDrawer` are fully controlled. Neither has internal open state:

```tsx
const [isOpen, setIsOpen] = useState(false)

<RudiButton onPress={() => setIsOpen(true)}>Delete account</RudiButton>
<RudiDialog isOpen={isOpen} onClose={() => setIsOpen(false)} title="Are you sure?" size="sm">
  <RudiButton variant="destructive" onPress={confirmDelete}>Delete</RudiButton>
</RudiDialog>
```

`RudiTooltipTrigger` takes exactly two children, in order:

```tsx
<RudiTooltipTrigger>
  <RudiIconButton aria-label="Delete">
    <RudiIcon icon="mdi:trash-can" />
  </RudiIconButton>
  <RudiTooltip>Delete this item</RudiTooltip>
</RudiTooltipTrigger>
```

**App chrome**

| Component           | Key props |
| ------------------- | --------- |
| `RudiForm`          | `onSubmit?: (data: FormData, event) => void`, `errors?: string[]` (shows and focuses a summary), `errorTitle?` |
| `RudiAppShell`      | `breakpoint?` (`sm` \| `md` \| `lg` \| `xl`), `compactNav?` (`drawer` \| `hidden`), `sidebarMode?` (`full` \| `rail` \| `hidden`), `defaultSidebarMode?`, `onSidebarModeChange?`, `isSidebarOpen?`, `onSidebarOpenChange?`, `defaultSidebarOpen?`; parts `.Sidebar` (`width?`, `aria-label?`, `closeLabel?`), `.SidebarSlot` (`showIn` **(required)**), `.Content`, `.Main` (`maxWidth?`, `padding?`), `.MenuButton`, `.CollapseButton` (`collapseTo?`, `collapseLabel?`, `expandLabel?`) |
| `RudiBottomNav`     | `label` **(required)**, `RudiNavItem` children |
| `RudiTopBar`        | `start?`, `end?`, `children` (center), `announcement?`, `sticky?` (`true`), `as?` (`'header'`) |
| `RudiPageHeader`    | `title` **(required)**, `subtitle?`, `actions?`, `headingLevel?` (`1`) |
| `RudiBrand`         | `name` **(required)**, `mark?`, `hideName?`, `href?`, `size?: 'sm' \| 'md' \| 'lg'` (`'md'`) |
| `RudiSectionHeader` | `title` **(required)**, `description?`, `action?`, `headingLevel?` (`2`) |
| `RudiTabs`          | `selectedKey?`, `defaultSelectedKey?`, `onSelectionChange?`, `orientation?: 'horizontal' \| 'vertical'` (`'horizontal'`), `disabledKeys?`, `keyboardActivation?` |
| `RudiTabList`       | `aria-label` **(required)**, `variant?: 'underline' \| 'pill'` (`'underline'`) |
| `RudiTab`           | `id` **(required)**, `children` (label), `icon?`, `badge?`, `href?`, `isDisabled?` |
| `RudiTabPanel`      | `id` **(required, matches its tab)**, `shouldForceMount?` |
| `RudiToastRegion`   | `placement?: 'top-end' \| 'bottom-end' \| 'bottom-center'`, `aria-label?`; queue with `rudiToast.success(title, { description?, timeout?, onClose? })` (and `info`, `warning`, `error`), `.add({...})`, `.close(key)` |
| `RudiEmptyState`    | `title` **(required)**, `icon?`, `description?`, `action?`, `headingLevel?: 2–6` (`3`), `size?: 'sm' \| 'md'` (`'md'`), `variant?` (`'inline'` is a one-row version) |
| `RudiTable` (+ `Header`, `Column`, `Body`, `Row`, `Cell` parts) | `aria-label` **(required)**, `density?: 'compact' \| 'regular'`, `striped?`, `stickyHeader?`, `maxHeight?`, `sortDescriptor?`, `onSortChange?`, `onRowAction?`, `selectionMode?`; columns take `align?`, `allowsSorting?`, `isRowHeader?`, `width?`, `minWidth?`; rows take `href?`; body takes `renderEmptyState?` |

```tsx
<RudiAppShell>
  <RudiAppShell.Sidebar aria-label="Main navigation">
    <RudiNavItem label="Shipments" icon="lucide:package" href="/shipments" isActive />
  </RudiAppShell.Sidebar>
  <RudiAppShell.Content>
    <RudiTopBar start={<RudiAppShell.MenuButton />} end={<RudiAvatar name="Ada Admin" />} />
    <RudiAppShell.Main>
      <RudiPageHeader title="Shipments" actions={<RudiButton>New shipment</RudiButton>} />
    </RudiAppShell.Main>
  </RudiAppShell.Content>
</RudiAppShell>
```

**Routing.** In a single-page app, wrap the tree in `RudiRouterProvider` so Rudi links navigate client-side:

```tsx
import { useHref, useNavigate } from 'react-router'
import { RudiRouterProvider } from 'rudiment-ui'

function Providers({ children }) {
  const navigate = useNavigate()
  return <RudiRouterProvider navigate={navigate} useHref={useHref}>{children}</RudiRouterProvider>
}
```

## Layout primitives

Eight primitives handle spacing and composition. **Every spacing prop takes a named step** (`"inline"`, `"content"`, `"group"`, `"section"`, `"gutter"`), which follows the density theme and can change at breakpoints, a step of the fixed scale (`4` for `var(--rudi-spacing-4)`), or any CSS length (`"1.25rem"`). The prop is `space` everywhere (never `gap`); `RudiBox` uses `padding`. All accept `as`, `className`, and any DOM attribute.

| Component  | Props                                                                                                                                                                          | Default                                            |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------- |
| `RudiBox`      | `padding?`, `bordered?`, `invert?`                                                                                                                                             | padding `1rem`                                     |
| `RudiStack`    | `space?`, `recursive?`, `splitAfter?: number`                                                                                                                                  | space `1.5rem`                                     |
| `RudiCluster`  | `space?`, `justify?: 'flex-start' \| 'flex-end' \| 'center' \| 'space-between' \| 'space-around'`, `align?: 'flex-start' \| 'flex-end' \| 'center' \| 'baseline' \| 'stretch'` | space `1rem`, justify `flex-start`, align `center` |
| `RudiGrid`     | `minCellWidth?`, `space?`                                                                                                                                                      | min cell `15rem`, space `1.5rem`                   |
| `RudiSidebar`  | `side?: 'left' \| 'right'`, `sideWidth?`, `contentMin?`, `space?`, `noStretch?`                                                                                                | side `left`, width `20rem`, content min `50%`      |
| `RudiCenter`   | `maxWidth?`, `gutters?`, `intrinsic?`                                                                                                                                          | max width `60rem`, gutters `1rem`                  |
| `RudiCover`    | `minHeight?`, `space?`                                                                                                                                                         | min height `100vh`                                 |
| `RudiSwitcher` | `threshold?`, `space?`                                                                                                                                                         | threshold `30rem`, space `1.5rem`                  |

```tsx
<RudiSidebar side="left" sideWidth="16rem" space="section">
  <nav>…</nav>
  <RudiStack space="group">
    <RudiHeading level={1}>Dashboard</RudiHeading>
    <RudiGrid minCellWidth="18rem" space="group">
      <RudiStatCard label="Revenue" value="$48.2k" delta="+12.5%" trend="up" />
      <RudiStatCard label="Users" value="1,284" delta="+3.1%" trend="up" />
    </RudiGrid>
  </RudiStack>
</RudiSidebar>
```

`RudiStack` deserves a note: `recursive` applies the spacing to all nested descendants rather than direct children, and `splitAfter={n}` pushes everything after the nth child to the bottom — useful for pinning a footer inside a sidebar.

## Typography

| Component | Props                                                                                          |
| --------- | ---------------------------------------------------------------------------------------------- |
| `RudiHeading` | `level: 1–6` **(required, sets the tag)**, `size?: 1–6` (visual size, defaults to `level`)     |
| `RudiText`    | `variant?: 'body' \| 'body-sm' \| 'caption' \| 'overline' \| 'code'` (`'body'`), `as?` (`'p'`) |
| `RudiProse`   | `size?: 'sm' \| 'base' \| 'lg'` (`'base'`), `as?` (`'div'`)                                    |

`level` and `size` are separate so you can keep a correct document outline while styling freely — `<Heading level={2} size={4}>` renders an `<h2>` that looks like an h4. `RudiProse` styles a block of unstyled HTML (CMS content, rendered Markdown).

## Charts

All three wrap Recharts, size themselves to their container, and require a `label` for the accessible name. Series colors come from the dataviz tokens and follow the active theme automatically.

| Component    | Props                                                                                                                                                                                |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `RudiBarChart`   | `data`, `dataKeys: string[]`, `indexKey`, `label`, `layout?: 'vertical' \| 'horizontal'` (`'vertical'`), `stacked?`, `showLegend?` (`true`), `showGrid?` (`true`), `height?` (`300`), `colors?`, `getBarColor?`, `yTicks?`, `formatYTick?`, `formatXTick?`, `renderTooltip?` |
| `RudiLineChart`  | `data`, `dataKeys`, `indexKey`, `label`, `curved?` (`true`), `showDots?` (`true`), `showGrid?`, `showLegend?`, `height?`, `showArea?`, `colors?`, `yTicks?`, `formatYTick?`, `formatXTick?`, `renderTooltip?` |
| `RudiDonutChart` | `data: { name, value, color? }[]`, `label`, `innerRadius?` (`60`), `showLabels?` (`false`), `showLegend?`, `height?`, `thickness?` (`30`), `centerContent?`, `renderTooltip?` |

```tsx
<RudiBarChart
  label="Revenue by month"
  data={[
    { month: 'Jan', revenue: 4200, costs: 2400 },
    { month: 'Feb', revenue: 5100, costs: 2600 },
  ]}
  dataKeys={['revenue', 'costs']}
  indexKey="month"
  stacked
/>
```

Note that `RudiBarChart`'s `layout` describes the bars, not the Recharts axis: the default `"vertical"` gives you vertical bars, and `"horizontal"` gives horizontal ones.

## Kanban

`RudiKanbanBoard` is fully controlled — it never mutates `columns`. Apply the move yourself in `onCardMove`:

```tsx
import { RudiKanbanBoard, RudiKanbanCard, type RudiKanbanCardMoveEvent } from 'rudiment-ui'
;<RudiKanbanBoard
  columns={columns} // { id, title, items: { id, ... }[] }[]
  renderCard={(item) => <RudiKanbanCard id={item.id}>{item.title}</RudiKanbanCard>}
  onCardMove={(e: RudiKanbanCardMoveEvent) => {
    // e: { cardId, fromColumnId, toColumnId, fromIndex, toIndex }
    setColumns((prev) => applyMove(prev, e))
  }}
/>
```

`renderCard` must return a `<KanbanCard id={item.id}>` — that's what supplies the drag wiring and handle. `onCardMove` doesn't fire when a card is dropped back in its original position.

## Hooks

**`useChartTheme()`** returns the resolved chart palette for the active theme — `{ colors, axisColor, gridColor, labelColor, legendColor, tooltipBg, tooltipText, tooltipBorder, chartBg }`. Use it to style custom Recharts compositions so they match the built-in charts. It's SSR-safe and re-resolves on theme change.

**`useLoadingButton(ariaProps, isLoading, ref)`** returns `{ buttonProps }` for a custom button. While loading, the button ignores presses, keeps keyboard focus, and sets `aria-busy` and `aria-disabled`. Style it with `[aria-disabled='true']`, because it isn't `disabled`.

## Customizing the tokens at source

If you cloned the template rather than installing the package:

1. Edit primitive values in `tokens/tokens.json` (colors, spacing, typography)
2. Update semantic mappings in `tokens/semantic.json` (brand colors, theme values)
3. Adjust component-level tokens in `tokens/components.json` (per-component overrides)
4. Rebuild tokens: `npm run build:tokens`
5. Preview changes in Storybook: `npm run dev`

## Available scripts

| Command                   | Description                                  |
| ------------------------- | -------------------------------------------- |
| `npm run dev`             | Start Storybook dev server on port 6006      |
| `npm run build`           | Build the library and generate the agent reference (`dist/llms*.txt`, `dist/components.json`) |
| `npm run build:docs`      | Regenerate only the agent reference          |
| `npm run build-storybook` | Build a static Storybook site                |
| `npm run build:tokens`    | Generate CSS from design token JSON files    |
| `npm run test`            | Run the test suite                           |
| `npm run test:coverage`   | Run tests with coverage report               |
| `npm run test:watch`      | Run tests in watch mode                      |

## Project structure

```
src/
├── components/     # Interactive UI components (Button, Input, Dialog, Charts, Kanban, etc.)
├── typography/     # Text components (Heading, Text, Prose)
├── layouts/        # Layout primitives (Stack, Grid, Sidebar, etc.)
├── hooks/          # Custom React hooks (useLoadingButton, useChartTheme)
├── utils/          # Utility functions (cn)
├── docs/           # MDX source for the documentation site
└── stories/        # Example page compositions

tokens/
├── tokens.json              # Tier 1: Primitive design tokens (raw values)
├── semantic.json            # Tier 2: Semantic tokens (purpose-driven aliases)
├── components.json          # Tier 3: Component tokens (per-component overrides)
├── style-dictionary.config.mjs  # Token build configuration
└── build/tokens.css         # Generated CSS custom properties
```

## Architecture

- **React Aria** handles accessibility (ARIA attributes, keyboard navigation, focus management)
- **BEM classes + CSS custom properties** style every component; each component imports its own stylesheet, and the published CSS contains no Tailwind and no reset (Tailwind is used only inside Storybook)
- **Style Dictionary 4** transforms design tokens into CSS custom properties
- **Storybook 10** provides the development environment and hosts the examples the documentation site embeds
- **Vitest** with vitest-axe runs automated accessibility checks on every component

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines on adding new components, updating tokens, and the pull request process.

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for release history.

## License

[MIT](LICENSE)
