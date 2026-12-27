# rudiment-ui {{version}}

> Accessible component library for React 18.2+ and 19, built on React Aria. TypeScript needs `@types/react` 18.2.6+ (18.3 recommended). Styled with BEM classes and `--rudi-*` CSS custom properties (design tokens). It does not use Tailwind classes. Eight themes are switched with `data-theme`.

This file is generated from the package's TypeScript source and JSDoc (`scripts/component-docs.mjs`), so it matches the installed version. `llms.txt` holds the conventions and an index. `llms-full.txt` adds every component's props, defaults taken from the implementation, compound parts and examples. `components.json` holds the same data as JSON and adds types and descriptions for the props inherited from React Aria. The `.d.ts` files carry the same JSDoc for editor hovers.

## Setup

```tsx
// Once, at the app entry (main.tsx, app/layout.tsx, …)
import 'rudiment-ui/styles'

import { RudiButton, RudiInput, RudiStack } from 'rudiment-ui'
```

- **Every component also has its own path and stylesheet**: `import { RudiButton } from 'rudiment-ui/button'` with `import 'rudiment-ui/styles/button'`. The path is the name without `Rudi`, in kebab case (`RudiDatePicker` → `date-picker`). Parts, functions and types come from their component's path: `RudiCardHeader` from `card`, `RudiOption` from `select` or `combo-box`, `RudiTableRow` from `table`, `RudiKanbanCard` from `kanban-board`, `rudiToast` from `toast`, `registerRudiIcons` from `icon`. The hooks are at `use-chart-theme` and `use-loading-button`.
  - In a Next.js Server Component, import from the component's path. With Turbopack, importing from `rudiment-ui` there sends the whole library to the browser.
  - For styles, load either `rudiment-ui/styles` or one `rudiment-ui/styles/<path>` for each path you import from. Load them in one place, before the app's own CSS. Their order among themselves doesn't matter. Follow what the app already does. If it loads separate stylesheets, add one with each new component, or that component renders unstyled.
  - Add `rudiment-ui/styles/tokens` when the app's own CSS uses `--rudi-*` tokens beside separate stylesheets.
- No provider is required. `RudiDialog` portals itself. Mount `RudiToastRegion` once if you use `rudiToast`. Wrap the app in `RudiRouterProvider` for client-side routing with links.
- Every export is marked `'use client'`, so you can import it directly from a Next.js App Router Server Component. Exception: write `RudiSelect` and `RudiComboBox` with their options in a `'use client'` file. Static `RudiOption` children written in a Server Component fail the build with `Unknown element <[object Object]> in collection`, and a Server Component can't pass a `children` function. The dotted form of a compound part (`RudiCard.Header`) works only inside a `'use client'` file. In a Server Component import the part by name (`RudiCardHeader`, `RudiAppShellMain`, …), which is the same component. In a Server Component, import `cn` from `rudiment-ui/cn`, not from `rudiment-ui`.
- The stylesheet has no CSS reset and no bare-element selectors, so it won't change your app's own styles.

## Conventions (read before writing code)

- **Every export is prefixed `Rudi`**: `RudiButton`, `RudiButtonProps`. The only exceptions are `rudiToast`, `cn`, `useChartTheme` and `useLoadingButton`.
- **Prefer `onPress` to `onClick`.** Interactive components use React Aria press events, which cover mouse, touch and keyboard. `RudiButton` and `RudiIconButton` also accept `onClick`, but React Aria keeps it only for compatibility.
- **`onChange` receives a value, not an event**: `RudiInput` passes a `string`, `RudiCheckbox` a `boolean`, `RudiCheckboxGroup` a `string[]`, `RudiNumberField` a `number | null`, `RudiSlider` a `number` or a `[number, number]` range, and `RudiDatePicker` an ISO `string | null`.
- **State props use React Aria names**: `isDisabled`, `isRequired`, `isReadOnly`, `isSelected`, `isOpen`, `selectedKey`, `onSelectionChange`. Don't use the HTML `disabled`/`checked` attributes.
- **`label` is a required string prop**, not children, on the form fields (`RudiInput`, `RudiTextarea`, `RudiSelect`, `RudiComboBox`, `RudiRadioGroup`, `RudiCheckboxGroup`, `RudiNumberField`, `RudiSlider`, the date pickers), on progress indicators and on charts. It is the accessible name. Validation text goes in `errorMessage`, which also sets the invalid state.
- **Icons are Iconify name strings**: `icon="mdi:close"` or `iconBefore="lucide:plus"`. Never import icon components. Icons the components use themselves are bundled. To bundle the app's own icons, install `@iconify-json/<prefix>`, run `npx rudiment-ui-icons` (writes `src/rudiment-icons.json`), and pass that file to `registerRudiIcons` at module scope (in Next.js, inside a `'use client'` file rendered by the root layout). Unregistered icons load from api.iconify.design at runtime.
- **`className` is merged** with the component's own classes (`clsx` + `tailwind-merge`), never replaced. To change how something looks, override tokens instead of piling on classes.
- **Compound components use dot parts**: `RudiCard.Header`, `RudiDialog.Footer`, `RudiAppShell.Sidebar`, `RudiCover.Centered`.
- **Collections use React Aria's pattern**: `items` plus a render function that returns `RudiOption`, `RudiMenuItem` or `RudiTableRow`, or static children for a fixed list (`<RudiOption key="s">Small</RudiOption>`, no `items`). `RudiSelect`, `RudiComboBox`, `RudiMenu` and `RudiTableBody` take either. `RudiSearchSelect` takes only static `RudiSearchSelectOption` children. Give each `RudiOption` a `key` (it takes no `id`), and each `RudiMenuItem`, `RudiTableRow` or `RudiSearchSelectOption` an `id`.
- **Layout and typography primitives** (`RudiBox`, `RudiStack`, `RudiCluster`, `RudiGrid`, `RudiSidebar`, `RudiCenter`, `RudiCover`, `RudiSwitcher`, `RudiText`, `RudiProse`) take an `as` prop and spread any DOM attribute. `RudiHeading` spreads DOM attributes too, but its `level` prop picks the tag. Their spacing props take a **`RudiSpace`** value: a named step of the responsive scale (`"inline"`, `"content"`, `"group"`, `"section"`, `"gutter"`), a fixed step (`0`, `1`, `2`, `3`, `4`, `6`, `8`, `12` → `--rudi-spacing-<n>`), or any CSS length. Prefer the named step that matches what the space separates. Apps set each step's value per breakpoint by overriding `--rudi-space-<step>` on `:root, [data-theme]`, so components never take breakpoint props. The spacing prop is named `space`; on `RudiBox` it is `padding` and on `RudiCenter` it is `gutters`. Most other components have closed prop interfaces. The reference notes each one that spreads DOM props.
- **Prefer the primitives over hand-written layout CSS**: use `RudiStack` for vertical rhythm, `RudiCluster` for wrapping inline groups, `RudiGrid` for responsive cards, `RudiSidebar` for a fixed side plus fluid content, `RudiSwitcher` for a row that becomes a column, and `RudiCenter` for a max-width column.

## Themes

Set `data-theme` on `<html>` or on any wrapper to theme a subtree. The default theme lives on `:root`, so leave the attribute off for it. There is no `"light"` value.

`dark`, `roomy`, `roomy-dark`, `soft`, `soft-dark`, `compressed`, `compressed-dark`, `auto`. `auto` follows the OS `prefers-color-scheme`.

## Tokens

Every visual value is a `--rudi-*` custom property in three tiers: primitive (`--rudi-color-neutral-900`), then semantic (`--rudi-color-brand-primary`), then component (`--rudi-component-button-primary-bg`).

To restyle one component, override its `--rudi-component-<name>-*` tokens, listed under each component in `llms-full.txt` and returned by the MCP `get_tokens` tool. Set them on the component's `className` or on a wrapper. Overlays render in `<body>`, outside any wrapper, so set theirs on the overlay itself: `className` on `RudiDialog`, `RudiDrawer` and `RudiPopover` (the panel) and on `RudiToastRegion` (it holds every toast), and `popoverClassName` for the list of a Select, ComboBox, SearchSelect, Menu or date picker. The dialog and drawer backdrops sit outside the panel, so set `--rudi-component-dialog-overlay-*`, `--rudi-component-drawer-overlay-bg` and `--rudi-component-drawer-duration` on `:root, [data-theme]`. Load every override after `rudiment-ui/styles`.

Override the semantic tier only to rebrand everything, on `:root` in a stylesheet loaded after `rudiment-ui/styles`. That wins in any theme set on `<html>`, because `[data-theme]` has the same specificity and loads earlier. It doesn't reach an element below `<html>` with its own `data-theme`, so use `:root, [data-theme]` to cover those, and add a `[data-theme="…"]` block only for a theme that needs its own values. If you change `--rudi-color-brand-primary`, also set `--rudi-color-text-on-brand`, because the dark themes switch it to a dark color.

Common semantic tokens:
- `--rudi-color-brand-primary` (with `-hover` and `-active`)
- `--rudi-color-background-{surface,surface-raised,surface-sunken,overlay}`
- `--rudi-color-text-{default,subtle,disabled}`
- `--rudi-color-border-{default,focus,error}`
- `--rudi-color-feedback-{error,success,warning}`, and `--rudi-color-feedback-info-text` for information
- `--rudi-spacing-{0,1,2,3,4,6,8,12}`
- `--rudi-radius-{none,sm,md,lg,full}`
- `--rudi-font-size-{xs…4xl}`

## Reading the prop reference (llms-full.txt)

- Each component's table lists the props it declares itself. **Required** props are marked, and a default comes from the implementation.
- "Inherited from React Aria" lists the extra props the component forwards, such as `onPress`, `isDisabled` and `aria-label`. React Aria documents their meaning, and `components.json` has their types.
- "`ref` forwards to …" names the DOM element a `ref` reaches.
