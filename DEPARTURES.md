# Rudiment UI gaps found by the five test apps

Compiled 2026-12-06 from the READMEs of these repos, plus the `docs/custom-ui.md` file each README links to for its full list:

- [money](https://github.com/somecallmejosh/rudiment-ui-money)
- [moodi](https://github.com/somecallmejosh/rudiment-ui-moodi)
- [exchange](https://github.com/somecallmejosh/rudiment-ui-exchange)
- [kanban](https://github.com/somecallmejosh/rudiment-ui-kanban)
- [notes](https://github.com/somecallmejosh/rudiment-ui-notes)

The apps were built on `0.13.0`. Each gap was checked against the current source (`0.14.0`). `0.15.0` closes every P1, P2 and P3 gap: the **Decision** column names the API. The Skip gaps are still open. Claims that turned out to be wrong, or that the library already covers, are in [Not gaps](#not-gaps).

## How to use this list

**Decision** shows ✅ and the API that closed the gap, or is blank while it is open.

- **Apps**: which apps hit the gap. "+ backlog" means `DEPARTURES.md` already lists it.
- **Size**: a rough estimate that includes tests, docs and Figma. S is a prop or small fix, M is several components or a new variant, L is a new component or a redesign.
- **Suggested**: a proposed priority, based on how many apps hit the gap, whether it is a bug, and how hard the workaround is.
  - **P1**: a bug, or a common gap
  - **P2**: worth building
  - **P3**: build it if more apps need it
  - **Skip**: specific to one design

## Bugs

| ID | Gap | Apps | Size | Suggested | Decision |
|---|---|---|---|---|---|
| B1 | **`RudiKanbanBoard` causes a hydration mismatch.** dnd-kit numbers its `aria-describedby` ids from a global counter, so server and client HTML differ. The app renders a static copy of the board first. Reproduced: two server renders gave `DndDescribedBy-0` and `-1`. Likely fix: pass `id={useId()}` to `DndContext`, which gave a stable id in a test. | kanban | S | P1 | ✅ fixed |
| B2 | **`RudiIcon` causes a hydration mismatch for icons with internal ids** (masks, gradients, such as `circle-flags`). Iconify generates random ids on each render. Reproduced. Likely fix: pass a `useId()` value as Iconify's `id` prop, which it uses in place of the random prefix. | exchange | S | P1 | ✅ fixed |
| B3 | **`RudiIcon` doesn't inherit the text color.** Its JSDoc says it defaults to `currentColor`, but the CSS uses `--rudi-component-icon-color` (the body text color). Icons in colored containers come out the wrong color. Changing the default is a visible change, so check every component that relies on it. | money, exchange + backlog | S | P1 | ✅ fixed: the token is `currentColor` |
| B4 | **`cn` can't be called from a Server Component.** Every built file gets a `'use client'` banner, including this plain helper. It fails at render time, and `next build` doesn't catch it on dynamic pages. Fix: leave the banner off `cn`, and give it a server-safe entry if the main one can't support that. | money | S | P1 | ✅ `rudiment-ui/cn` |
| B5 | **`cn` drops custom `text-*` utilities.** tailwind-merge treats `text-preset-1` and `text-ink` as the same kind of class and removes the first. Reproduced. At minimum, document it; a configurable merge is the larger option. | moodi | S (docs) | P2 | ✅ Tailwind CSS guide |

## Form fields

| ID | Gap | Apps | Size | Suggested | Decision |
|---|---|---|---|---|---|
| F1 | **No hidden-label option.** `label` is always visible on every field except `RudiNumberField`, which already has `labelHidden`. Add the same prop to `RudiInput`, `RudiTextarea`, `RudiSelect`, `RudiComboBox`, the date pickers and the radio and checkbox groups. `RudiProgressBar` needs it too (D4). | notes, kanban, money, exchange | M | P1 | ✅ `labelHidden` |
| F2 | **No start or end slot in `RudiInput`.** Needed for search icons, a `$` prefix and a password reveal button. | notes, money | M | P1 | ✅ `start`, `end` |
| F3 | **No password reveal.** Both apps built the same show/hide button. Could be a prop, a small component, or a documented recipe once F2 exists. | notes, money | S after F2 | P2 | ✅ `isRevealable` |
| F4 | **`RudiSelect` can't disable options.** There is no `disabledKeys` in its types. It works at runtime if forced through, but disabled options have no disabled style. `RudiComboBox` has the style but not the typed prop. | money | S | P1 | ✅ `disabledKeys` |
| F5 | **`RudiNumberField` reports its value only on blur.** A live preview while typing isn't possible, so the app used `RudiInput` and parsed the number itself. Reproduced; this is React Aria's behavior. Option: an extra callback that reports the parsed value as the user types. | money | M | P2 | ✅ `onValueInput` |
| F6 | **No borderless or large field.** Needed for a 40px amount field and for editing a note in place. | exchange, notes + backlog (size) | M | P2 | ✅ `variant="plain"`, `size` |
| F7 | **No character counter** for `maxLength` on `RudiTextarea`. `RudiInput` should match. | moodi | S | P2 | ✅ `showCount` |
| F8 | **No searchable picker with sections.** The design is a button that opens a panel with a search field and grouped options. `RudiComboBox` is a text field with a flat list, and `RudiSelect` has no search or sections. Sections alone would be a smaller first step. | exchange | L | P2 | ✅ `RudiSearchSelect` |
| F9 | **No file picker or drop zone.** | moodi | L | P2 | ✅ `RudiFileUpload` |
| F10 | **No inline label layout**, such as "Sort by [Latest ▾]". | money | S | P3 | ✅ `labelPosition="start"` |
| F11 | **Group `description` sits below the options.** The design puts it under the heading. | moodi | S | P3 | ✅ `descriptionPosition="top"` |
| F12 | **Labels come in one size.** The app styled a group label as a step heading. | moodi | S | P3 | ✅ `labelSize` on the groups |
| F13 | **No slot at the end of the label row**, such as a "Forgot?" link beside "Password". | notes | S | P3 | ✅ `labelEnd` |
| F14 | **Field errors always sit below the field.** The design puts them inside, on the right. | kanban | M | Skip | |

## Choice controls and buttons

| ID | Gap | Apps | Size | Suggested | Decision |
|---|---|---|---|---|---|
| C1 | **No tile or card style for `RudiRadio`.** Both apps added CSS for bordered, selectable rows. | notes, moodi | M | P1 | ✅ `RudiRadioGroup variant="card"` |
| C2 | **No segmented control or toggle-button group.** The app restyled a `RudiRadioGroup` for its 1D to 5Y range. | exchange | M | P1 | ✅ `RudiSegmentedControl` |
| C3 | **No chip style for `RudiCheckbox`.** `RudiTag` can be pressed but has no selected state. | moodi | M | P2 | ✅ `variant="chip"` |
| C4 | **No pressed style for `RudiButton` or `RudiIconButton`.** `aria-pressed` already reaches the DOM on `RudiButton`, so this is mostly styling and a documented prop. | exchange | S | P2 | ✅ `isSelected` |
| C5 | **No filled neutral button.** `secondary` is outlined. Tokens can fill it, but then the app loses the outlined button, and the design uses both. | notes | S | P2 | ✅ `variant="neutral"` |
| C6 | **No outline in the text color** for buttons. The `secondary-border` token covers this if every secondary button should change. | exchange | S | Skip | |

## App shell and navigation

| ID | Gap | Apps | Size | Suggested | Decision |
|---|---|---|---|---|---|
| A1 | **The desktop sidebar can't collapse.** Money needs an icon rail and kanban needs to hide it completely. `RudiNavItem` would need an icon-only mode for the rail. | money, kanban | L | P1 | ✅ `sidebarMode`, `CollapseButton` |
| A2 | **The small-screen behavior is fixed.** The sidebar always becomes a drawer, at a fixed breakpoint. Apps need to choose the breakpoint, or drop the drawer for another kind of navigation. `0.14.0` moved the breakpoint from 900px to 1024px, which widens the gap for kanban, where the sidebar stays docked from 768px. | notes, money, kanban | M | P1 | ✅ `breakpoint`, `compactNav` |
| A3 | **No bottom navigation bar** for mobile and tablet. Depends on A2. | notes, money | M | P1 | ✅ `RudiBottomNav` |
| A4 | **No list of links component.** Notes built rows with dividers and a current item, twice. Exchange also hand-built its dense list rows. | notes, exchange | M | P2 | ✅ `RudiLinkList` |
| A5 | **`RudiPagination` has icon-only Previous and Next.** The design shows "Prev" and "Next". The built-in labels are also hard-coded in English. | money | S | P2 | ✅ `showControlLabels` and label props |
| A6 | **No multi-pane layout** (sidebar, list, detail, actions). May be better as a Patterns recipe than a component. | notes | M | P3 | ✅ Multi-Pane App recipe |
| A7 | **No floating action button.** | notes | S | P3 | ✅ `RudiFloatingActionButton` |
| A8 | **Tabs don't turn into a select on small screens.** The app swaps `RudiTabs` for `RudiSelect` below 640px. Good recipe material. | exchange | S (recipe) | P3 | ✅ Responsive Tabs recipe |

## Overlays and feedback

| ID | Gap | Apps | Size | Suggested | Decision |
|---|---|---|---|---|---|
| O1 | **No general popover.** Exchange needed one for its picker, moodi for a rich card on hover and focus, and kanban for a panel under the header (it repositioned a `RudiDialog`). `RudiTooltip` is for short text only. The hover version needs its own accessibility design, so it could come second. | exchange, moodi, kanban | L | P1 | ✅ `RudiPopover` (opens on press; no hover card) |
| O2 | **`rudiToast` can't hold a link or action**, such as "View archived notes" or "Undo". | notes + backlog | S | P1 | ✅ `action` |
| O3 | **`RudiMenu` has no non-interactive header**, such as a name and email. The app styled a disabled item, which screen readers announce as an unavailable action. | moodi | S | P2 | ✅ `header` |
| O4 | **`RudiDialog`'s header is fixed.** There is no place for an icon above the title or an action beside the close button. | notes, kanban | M | P2 | ✅ `icon`, `headerActions` |
| O5 | **`RudiEmptyState` has no compact inline form.** The design uses a one-line message on a gray fill. | notes | S | P3 | ✅ `variant="inline"` |
| O6 | **`--rudi-component-dialog-bg` can't be a gradient**, because it sets `background-color`. Setting `background-image` through `className` works. | moodi | S | Skip | |

## Charts and data display

| ID | Gap | Apps | Size | Suggested | Decision |
|---|---|---|---|---|---|
| D1 | **No per-item colors in charts.** `RudiDonutChart` slices and `RudiBarChart` bars use theme colors in order. Add an optional `color` per slice, and a way to color each bar. | money, moodi | M | P1 | ✅ `color`, `colors`, `getBarColor` |
| D2 | **`RudiDonutChart` has no center label.** The ring thickness is also fixed at 30px. | money | S | P2 | ✅ `centerContent`, `thickness` |
| D3 | **No area fill, custom axis labels or custom tooltip.** Exchange needs an area chart with chosen y-axis ticks. Moodi needs category names on the y-axis. Custom tooltips and tick formatting help every chart. | exchange, moodi | M | P2 | ✅ `showArea`, `yTicks`, `formatYTick`, `formatXTick`, `renderTooltip` |
| D4 | **`RudiProgressBar` always shows its label and offers only status colors.** Needs `labelHidden` (with F1) and a custom fill color. | money | S | P1 | ✅ `labelHidden`, `color` |
| D5 | **No stacked progress bar**, showing two or more values in one track. | money | M | P2 | ✅ `RudiStackedBar` |
| D6 | **No unlabeled step progress.** The design shows four segments. `RudiStepper` always shows labels. Could be a compact `RudiStepper` style. | moodi + backlog | S | P2 | ✅ `RudiStepper variant="segments"` |
| D7 | **`RudiStatCard` is always outlined.** Both designs use filled panels, and one is dark. | money, moodi | S | P2 | ✅ `variant="filled"`, `"inverse"` |
| D8 | **`useChartTheme` reads tokens from `<html>` only.** Token overrides or a `data-theme` on a wrapper don't reach charts. Related to the backlog item on theming part of a page. | money | M | P3 | ✅ charts read the theme around them |
| D9 | **No custom bar shapes**, such as pill bars topped with an emoji. | moodi | M | Skip | |
| D10 | **No stat with a colored rule beside it** for chart legends. | money | S | Skip | |
| D11 | **No ticker or marquee.** | exchange | M | Skip | |

## Kanban

Only one app uses the board, but all three gaps are basic board features.

| ID | Gap | Apps | Size | Suggested | Decision |
|---|---|---|---|---|---|
| K1 | **`RudiKanbanCard` has no `onPress`.** The app put a full-size button inside each card. | kanban | S | P1 | ✅ `onPress` |
| K2 | **No custom column header.** The app drew colored dots and "(4)" counts with CSS on internal class names. | kanban | S | P2 | ✅ `renderColumnHeader` |
| K3 | **No slot after the last column**, such as "+ New Column". | kanban | S | P2 | ✅ `columnsEnd` |
| K4 | **The drag grip always shows.** The design has none. Hiding it needs a keyboard-accessible replacement. | kanban | M | P3 | ✅ `handleVisibility="focus"` |

## Documentation

| ID | Gap | Apps | Size | Suggested | Decision |
|---|---|---|---|---|---|
| X1 | **No guide to using Rudiment with Tailwind.** It should cover importing Rudiment's CSS into a cascade layer so utilities can override it. Notes hit a layering bug, and B5 belongs on the same page. | notes, moodi | S | P1 | ✅ Tailwind CSS guide |
| X2 | **Compound parts don't work in Server Components** (`RudiCard.Header`). The Next.js page and `llms.txt` already explain this. The code fix is to also export each part by name, such as `RudiCardHeader`. | notes, money | M | P2 | ✅ named part exports |

## Not gaps

| Claim | App | What the source shows |
|---|---|---|
| `RudiBrand` expects an image asset | kanban | `mark` takes any React node, including an inline SVG. Exchange uses it that way. |
| `RudiBrand` can't use the design's font | notes | There are tokens for the name's size, weight and color. There is none for its font family, but `className` can set it. |
| A list's `onAction` never fires when `selectionMode` is set | exchange | The README calls this a Rudiment problem, but the picker uses React Aria's `ListBox` directly. Rudiment has no such component. |
| `RudiCard` forces padding and header, body and footer parts | moodi, exchange | The parts are optional, and `padding="none"` removes the padding. |
| Sidebar actions need the nav item look without being links | kanban | `RudiNavItem` without `href` renders a button. |
| Flat table and sidebar button styles | money | The app did these with tokens and `RudiButton`. Its own notes list no gap. |


# Library Departures — Where Rudiment UI Broke Down in Real Screens

> **Status (0.8.0).** The Storybook example pages (biotech, ecommerce, crm,
> project-management) that Parts 1–5 audit have been removed. Vitrea, the app in Part 6, replaces
> them as the library's stress test and is featured on the Storybook page **Getting Started →
> Vitrea**. Parts 1–5 are kept as history: file paths under `src/stories/examples/` in them no
> longer exist. Log new gaps found in Vitrea in Part 6, and gaps found writing
> the Storybook Patterns recipes in Part 7.

The example apps that lived under `src/stories/examples/` (biotech, ecommerce, crm, project-management)
existed to stress-test the library: to find the points where a developer had to reach **outside**
the components, **extend** them, or **work around** their APIs to build a real screen.

This document catalogs every such departure found across all four example domains. It is a
gap analysis, not a bug list — each entry is a signal about what the library is missing or
where an existing component's API falls short.

> **Method.** Each domain's `*.stories.tsx` and `shared.tsx` files were audited for: raw HTML
> used where a component should exist, raw HTML for patterns the library has no primitive for,
> inline `style={{}}` overrides, `className` overrides, hardcoded colors, custom components in
> `shared.tsx`, and external dependencies pulled in to make library components work.

---

## Headline findings

1. ~~**Inline `style` is the only escape hatch anyone uses.** Across ~476 inline `style={{}}`
   attributes there are **zero `className` overrides** on Rudi components. The typography and
   layout primitives don't expose enough props, and the only way out that developers reached
   for was inline style — the components offer no ergonomic class-merge/variant hook.~~ ✅ Resolved.
   Every component that renders an element takes `className`, merged with its own classes by
   `cn()` ([src/utils/cn.ts:6](src/utils/cn.ts#L6)). Only `RudiMenuTrigger`, `RudiSubmenuTrigger`
   and `RudiRouterProvider`, which render no element of their own, don't.
2. ~~**The typography primitives are the single biggest pain point.** `RudiText` has no `weight`,
   `color`/`tone`, or `align` prop; `RudiHeading` has no margin control, color, or display size.
   Every domain re-declares `medium`/`semibold` style objects and sprays `style={{ margin: 0 }}`
   on nearly every heading. This one gap accounts for the largest share of all inline styling.~~
   ✅ Mostly resolved in 0.3.0: both take `weight`, `tone`, `align` and `noMargin` (CHANGELOG 0.3.0,
   [Text.tsx:38-45](src/typography/Text/Text.tsx#L38-L45),
   [Heading.tsx:15-22](src/typography/Heading/Heading.tsx#L15-L22)). **Still open:** no display
   size. `RudiHeading` `size` stops at 1 (`--rudi-typography-heading-1-size`, `2xl`), so hero
   headings still need an inline `fontSize`.
3. ~~**There is no data table.** All four domains hand-build tables — from raw `<table>` (pm) or
   CSS-grid `<div>` rows (crm, biotech, ecommerce). This is the most-requested missing component.~~
   ✅ Resolved: `RudiTable` (CHANGELOG 0.4.0).
4. ~~**There is no application chrome.** No header/navbar, footer, app-shell, sidebar-nav, top-bar,
   page-header, or section-header.~~ ✅ Mostly resolved in 0.4.0: `RudiAppShell`, `RudiTopBar`,
   `RudiPageHeader` and `RudiSectionHeader` are exported (CHANGELOG 0.4.0). **Still open:**
   `RudiFooter` exists in `src/components/Footer/` but isn't exported from `src/index.ts`.
   Every domain re-implemented these from scratch in `shared.tsx`
   (`BioHeader`/`BioFooter`, `StoreHeader`/`StoreFooter`, `CrmShell`, `PmShell`).
5. ~~**Composed components leak their internals.** `RudiSelect` requires importing `Item` from
   `react-stately`; `RudiMenu` requires `Separator`/`Text` from `react-aria-components` and
   exposes internal BEM class names (`rudi-menu__item-icon`, `rudi-menu__separator`) as de-facto
   public API.~~ ✅ Resolved — `RudiOption` + `RudiMenuSeparator` are re-exported and `RudiMenuItem`
   takes `icon` / `label` / `description` / `shortcut` props, so consumers no longer import a
   third-party primitive or type an internal BEM class.

---

## Priority matrix

Priority is driven by how many of the four domains hit the same wall.

| Gap | Type | Domains affected | Priority |
|---|---|---|---|
| ~~`RudiText` missing `weight` / `color`(tone) / `align`~~ ✅ 0.3.0 | API gap | biotech, ecommerce, crm, pm (4/4) | ~~Critical~~ Done |
| ~~`RudiHeading` missing `margin`/`noMargin`, `color`~~ ✅ 0.3.0; display size still missing | API gap | 4/4 | Partial |
| ~~Data table / DataGrid~~ ✅ `RudiTable` | Missing component | 4/4 | ~~Critical~~ Done |
| ~~App chrome: header + app-shell/sidebar/top-bar~~ ✅ `RudiAppShell`, `RudiTopBar` (0.4.0); `RudiFooter` not exported | Missing component | 4/4 | Partial |
| ~~No `className`/variant escape hatch on components~~ ✅ `className` merged by `cn()` | Systemic API gap | 4/4 | ~~High~~ Done |
| ~~`RudiSelect` requires external `react-stately` `Item`~~ ✅ `RudiOption` re-exported | Leaky API | 4/4 | ~~High~~ Done |
| ~~Brand / logo lockup~~ ✅ `RudiBrand` | Missing component | 4/4 | ~~High~~ Done |
| ~~Page-header & section-header composites~~ ✅ `RudiPageHeader`, `RudiSectionHeader` (0.4.0) | Missing component | 4/4 | ~~High~~ Done |
| `RudiBox` missing radius / surface-bg props (no default border to undo now) | API gap | crm, pm, biotech, ecommerce (4/4) | Partial |
| ~~Divider / Separator~~ ✅ `RudiDivider` | Missing component | biotech, pm, ecommerce (3/4) | ~~High~~ Done |
| ~~Status / category dot indicator~~ ✅ `RudiDot` | Missing component | crm, pm, biotech (3/4) | ~~Medium~~ Done |
| ~~`RudiMenu` missing separator/label parts; leaks BEM classes~~ ✅ `RudiMenuSeparator`, `RudiMenuItem` props (0.3.0) | Leaky API | crm, pm (2/4) | ~~Medium~~ Done |
| ~~Image / media (aspect-ratio, object-fit, overlay)~~ ✅ `RudiImage` | Missing component | biotech, ecommerce (2/4) | ~~Medium~~ Done |
| `RudiGrid` children missing `colSpan` | API gap | crm, pm (2/4) | **Medium** |
| ~~`RudiProgressBar` missing per-value/threshold fill color~~ ✅ `thresholds` prop | API gap | pm, crm (2/4) | ~~Medium~~ Done |
| ~~Link component (`RudiLink`)~~ ✅ `RudiLink` (0.3.0) | Missing component | ecommerce, biotech (2/4) | ~~Medium~~ Done |
| ~~Chart data requires `as unknown as …` cast~~ ✅ (`string \| number \| null` values); legend still can't do reference series | API gap | crm, pm (2/4) | Partial |
| ~~Textarea / multiline input~~ ✅ `RudiTextarea` | Missing component | biotech (1/4) | ~~Medium~~ Done |
| ~~Stepper / timeline (discrete labeled steps)~~ ✅ `RudiStepper` | Missing component | ecommerce, biotech (2/4) | ~~Medium~~ Done |
| Search / command-palette trigger | Missing component | crm, pm (2/4) | **Medium** |
| `RudiCard` can't do media overlay (dividers and edge-bleed now work) | API gap | ecommerce, biotech (2/4) | Partial |
| ~~Breadcrumbs, pagination, rating, quantity stepper~~ ✅ `RudiBreadcrumb`/`RudiPagination`/`RudiRating`/`RudiNumberField`; gallery and swatch remain | Missing components | ecommerce (1/4) | Partial |
| Gradient text, glass surface, glow/hero band | Missing (brand) | biotech (1/4) | **Low** |

---

## Part 1 — Missing components (no primitive exists)

### Cross-domain (multiple examples hit this)

#### Data table / DataGrid — ✅ `RudiTable` shipped — **4/4 domains**
No tabular primitive exists, so every data grid is hand-built:
- pm — raw `<table><thead><tbody>` with module-level `cellHeader`/`cell` style objects:
  [Stories.stories.tsx:210-263](project-management/Stories.stories.tsx#L210-L263)
- crm — CSS-grid `<div>` rows with a shared `gridTemplateColumns` string + manual dividers:
  [Customers.stories.tsx:177-226](crm/Customers.stories.tsx#L177-L226),
  [FinanceDashboard.stories.tsx:167-200](crm/FinanceDashboard.stories.tsx#L167-L200),
  [SalesDashboard.stories.tsx:172-233](crm/SalesDashboard.stories.tsx#L172-L233)
- biotech — grid pipeline table, `gridTemplateColumns: '1.4fr 0.9fr 1.4fr 1fr 0.9fr'`:
  [Products.stories.tsx:199-246](biotech/Products.stories.tsx#L199-L246)
- ecommerce — spec/description rows faked with `RudiCluster justify="space-between"`:
  [ProductPage.stories.tsx:248-257](ecommerce/ProductPage.stories.tsx#L248-L257)

Implies `RudiTable` / `RudiDataGrid` with columns, header cells, alignment, row selection,
zebra/hover, and built-in horizontal scroll.

#### Application chrome: header, footer, app-shell, sidebar-nav, top-bar — ✅ mostly shipped — **4/4 domains**
✅ `RudiAppShell` (sidebar nav, drawer) and `RudiTopBar` are exported (CHANGELOG 0.4.0). **Still
open:** `RudiFooter` is built (`src/components/Footer/`) but not exported from `src/index.ts`.

The entire page frame is re-implemented per domain from raw `<aside>`/`<header>`/`<main>`:
- biotech — `BioHeader` (sticky + announcement bar) and `BioFooter`:
  [shared.tsx:582-655](biotech/shared.tsx#L582-L655), [shared.tsx:657-754](biotech/shared.tsx#L657-L754)
- ecommerce — `StoreHeader` (sticky nav, cart badge) and `StoreFooter`:
  [shared.tsx:302-370](ecommerce/shared.tsx#L302-L370), [shared.tsx:372-457](ecommerce/shared.tsx#L372-L457)
- crm — `CrmShell` + `Sidebar` + `Topbar`, backed by a raw injected `<style>{SHELL_CSS}</style>`:
  [shared.tsx:646](crm/shared.tsx#L646), [shared.tsx:373-433](crm/shared.tsx#L373-L433)
- pm — `PmShell` + raw `<aside>` sidebar + sticky `<header>` top bar:
  [shared.tsx:452-515](project-management/shared.tsx#L452-L515), [shared.tsx:616-634](project-management/shared.tsx#L616-L634)

Note: the `RudiSidebar` layout primitive **exists but was bypassed** in both crm and pm — it's a
two-column content layout, not an app-shell nav rail. Signal that the app-shell need is unmet.

Implies `RudiAppShell`, `RudiHeader`/`RudiNavbar`, `RudiFooter`, nav-rail, and top-app-bar.

#### Brand / logo lockup — ✅ `RudiBrand` shipped — **4/4 domains**
Every domain builds an icon-tile + wordmark by hand: `HelexaLogo`
([biotech/shared.tsx:547-580](biotech/shared.tsx#L547-L580)), `StoreLogo`
([ecommerce/shared.tsx:172-181](ecommerce/shared.tsx#L172-L181)), `WorkspaceMark`
([crm/shared.tsx:435-458](crm/shared.tsx#L435-L458), [pm/shared.tsx:425-447](project-management/shared.tsx#L425-L447)).

#### Page-header & section-header composites — ✅ `RudiPageHeader` and `RudiSectionHeader` shipped (CHANGELOG 0.4.0) — **4/4 domains**
Title + subtitle + right-aligned actions, and overline + heading + "see all" — re-authored everywhere:
`PageHeader`/`SectionHeading` in crm ([shared.tsx:587](crm/shared.tsx#L587), [shared.tsx:614](crm/shared.tsx#L614))
and pm ([shared.tsx:589](project-management/shared.tsx#L589)), `SectionHead` in biotech
([shared.tsx:452-502](biotech/shared.tsx#L452-L502)), `SectionHeading` local to pm Dashboard
([Dashboard.stories.tsx:60](project-management/Dashboard.stories.tsx#L60)).

#### Divider / Separator — ✅ `RudiDivider` shipped — **3/4 domains**
No primitive; rules are raw `<div style={{height:'1px'}}>` or per-element `borderBlockStart`:
[biotech/Investors.stories.tsx:126](biotech/Investors.stories.tsx#L126),
[biotech/About.stories.tsx:181](biotech/About.stories.tsx#L181),
and pervasive `borderBlockStart`/`borderBlockEnd` row dividers across pm and ecommerce.

#### Status / category dot indicator — ✅ `RudiDot` shipped (helpers now delegate) — **3/4 domains**
A colored `<span>` dot, re-built as `StatusDot` (crm [shared.tsx:320-334](crm/shared.tsx#L320-L334)),
`EpicDot` (pm [shared.tsx:340-353](project-management/shared.tsx#L340-L353)), and inline in biotech.

#### Image / media component — ✅ `RudiImage` shipped (`StoreImage` delegates) — **2/4 domains**
No responsive aspect-ratio frame; raw `<img>` needs manual `aspectRatio` + `objectFit:cover` +
`borderRadius` + loading backdrop each time. `StoreImage`
([ecommerce/shared.tsx:188-219](ecommerce/shared.tsx#L188-L219)) and `Duotone`
([biotech/shared.tsx:402-449](biotech/shared.tsx#L402-L449)). biotech even bypasses `RudiAvatar`
for a raw circular `<img>` testimonial photo ([TrustedBy.stories.tsx:150-161](biotech/TrustedBy.stories.tsx#L150-L161)).

#### Link component (`RudiLink`) — ✅ shipped (storefront links migrated) — **2/4 domains**
No link primitive; links are `RudiText as="a"` with hand-added `textDecoration:'none'`
([ecommerce/shared.tsx:354-362](ecommerce/shared.tsx#L354-L362)) or raw un-styled `<a>`
([biotech/Legal.stories.tsx:164](biotech/Legal.stories.tsx#L164), [ecommerce/Landing.stories.tsx:121](ecommerce/Landing.stories.tsx#L121)).

#### Search / command-palette trigger — **2/4 domains**
The "Search… ⌘K" control is a **fake input** — a `<div>` styled as a pill with an icon + caption +
`RudiKeyboard` — because it's a button that opens a palette, not a text field:
[crm/shared.tsx:539-554](crm/shared.tsx#L539-L554), [pm/shared.tsx:541-556](project-management/shared.tsx#L541-L556).

#### Stepper / timeline (discrete labeled steps) — ✅ `RudiStepper` shipped — **2/4 domains**
`RudiProgressBar`/`RudiCircularProgress` are continuous only. Discrete stages are hand-built:
ecommerce delivery timeline ([OrderConfirmation.stories.tsx:53-102](ecommerce/OrderConfirmation.stories.tsx#L53-L102)),
biotech clinical-`PhaseBar` ([shared.tsx:508-541](biotech/shared.tsx#L508-L541)).

### Ecommerce-specific (single-domain, but real gaps)
- ✅ **Breadcrumbs** — `RudiBreadcrumb` shipped. ~~hand-built from `RudiText as="a"` + chevron icon~~
- ✅ **Pagination** — `RudiPagination` shipped (truncated ranges, prev/next). ~~prev/next `RudiIconButton` + numbered `RudiButton`s + literal `…`~~
- ✅ **Star rating** — `RudiRating` shipped; `Stars` now delegates to it. ~~5 `RudiIcon` stars with half-star logic~~
- **Image gallery / thumbnail strip** — raw `<button>` + `<img>` thumbnails:
  [ProductPage.stories.tsx:97-129](ecommerce/ProductPage.stories.tsx#L97-L129)
- **Color swatch picker** — raw `<button>` circles, hardcoded swatch hexes:
  [ProductPage.stories.tsx:172-189](ecommerce/ProductPage.stories.tsx#L172-L189)
- ✅ **Quantity stepper / number input** — `RudiNumberField` shipped (CHANGELOG 0.4.0), with
  increment and decrement buttons ([NumberField.tsx:111](src/components/NumberField/NumberField.tsx#L111)).
  ~~two `RudiIconButton`s + `RudiText` in a bordered cluster:
  [ProductPage.stories.tsx:202-227](ecommerce/ProductPage.stories.tsx#L202-L227)~~
- ✅ **Radio/selectable cards** — `RudiRadioGroup variant="card"` shipped (CHANGELOG 0.15.0), with
  rich children such as an icon, a title and supporting text. ~~raw `<button aria-pressed>` with
  hand-drawn radio dot, because `RudiRadioGroup` can't render rich label/detail/price rows:
  [Checkout.stories.tsx:100-161](ecommerce/Checkout.stories.tsx#L100-L161)~~

### Biotech-specific (brand-styling gaps)
- ✅ **Textarea / multiline input** — `RudiTextarea` shipped; the contact form now uses it.
  ~~`RudiInput` is single-line only; a raw `<textarea>` was needed~~
- **Gradient text** — `GradientText` via `WebkitBackgroundClip:text`:
  [shared.tsx:78-99](biotech/shared.tsx#L78-L99)
- **Glass / frosted surface** — reusable `glass` style object spread onto elements; no surface
  variant on `RudiCard`/`RudiBox`: [shared.tsx:69-75](biotech/shared.tsx#L69-L75)
- **Hero / branded dark section band** — `GlowSection` (dark canvas + radial glow + dot grid):
  [shared.tsx:371-399](biotech/shared.tsx#L371-L399)
- **Icon tile / chip** (icon in a padded rounded background) — the same raw `<span>` re-implemented
  ~7 times across biotech pages. Partly covered: `RudiAvatar` takes `icon` and `tint` for entity
  tiles (CHANGELOG 0.7.0). **Still open:** it has no shape prop, so a square tile beside round
  avatars needs a scoped override of `--rudi-component-avatar-radius`
  ([Avatar.tsx:10-29](src/components/Avatar/Avatar.tsx#L10-L29)).

---

## Part 2 — API gaps (component exists, but had to be styled around)

Every override below went through **inline `style`** — no `className` was used anywhere.

### ~~`RudiText` — no `weight`, `color`/`tone`, or `align` prop~~ ✅ Resolved in 0.3.0 — **4/4 domains**
Fixed: `weight`, `tone`, `align` and `noMargin` props (CHANGELOG 0.3.0,
[Text.tsx:38-45](src/typography/Text/Text.tsx#L38-L45)). The history below is kept for context.

The most pervasive gap. Each domain re-declares `medium`/`semibold` font-weight objects and applies
them via `style=` dozens of times; subtle color and right-alignment likewise go inline.
- weight: [crm/Customers.stories.tsx:32-33](crm/Customers.stories.tsx#L32-L33),
  [pm/Board.stories.tsx:30](project-management/Board.stories.tsx#L30),
  [ecommerce/shared.tsx:280](ecommerce/shared.tsx#L280), biotech ~15×
- color/tone: [crm/Employees.stories.tsx:130](crm/Employees.stories.tsx#L130),
  [pm/Board.stories.tsx:141](project-management/Board.stories.tsx#L141)
- align: [crm/FinanceDashboard.stories.tsx:75](crm/FinanceDashboard.stories.tsx#L75),
  [crm/SalesDashboard.stories.tsx:188](crm/SalesDashboard.stories.tsx#L188)

### `RudiHeading` — ~~no margin reset, color,~~ or display size — partly resolved — **4/4 domains**
✅ `noMargin` and `tone` (`tone="inverted"` is `#ffffff` in the default theme, which covers the white hero heading) shipped in 0.3.0
(CHANGELOG 0.3.0, [Heading.tsx:15-22](src/typography/Heading/Heading.tsx#L15-L22)). **Still open:**
no display size. `size` stops at 1, which maps to `--rudi-typography-heading-1-size` (`2xl`), and
there's no prop for a fluid `clamp()` size, `lineHeight` or `letterSpacing`.

`style={{ margin: 0 }}` appears on nearly every heading to kill default margin
([crm/shared.tsx:599](crm/shared.tsx#L599), [pm/Dashboard.stories.tsx:63](project-management/Dashboard.stories.tsx#L63),
[ecommerce/Checkout.stories.tsx:90](ecommerce/Checkout.stories.tsx#L90)); hero headings need inline
`color:'#fff'`, `fontSize: clamp(...)`, `lineHeight`, `letterSpacing`
([biotech/Landing.stories.tsx:62-66](biotech/Landing.stories.tsx#L62-L66),
[ecommerce/Landing.stories.tsx:82](ecommerce/Landing.stories.tsx#L82)).

### `RudiBox` — no radius / surface-bg ~~/ full-bleed~~ props — partly resolved — **4/4 domains**
✅ Box has no border or radius unless you set `bordered`, so chrome no longer has to undo them
([box.css:2-10](src/layouts/Box/box.css#L2-L10)). **Still open:** the radius comes only with
`bordered`, and there's no surface background prop, only `invert`
([Box.tsx:7-36](src/layouts/Box/Box.tsx#L7-L36)).

Used as a section surface, `Panel` must add `borderRadius` + `backgroundColor: var(--rudi-color-background-surface)`
inline ([pm/shared.tsx:646-649](project-management/shared.tsx#L646-L649),
[crm/shared.tsx:630](crm/shared.tsx#L630)). Used as header/footer chrome, Box must be *neutralized*
with `borderRadius:0` + `borderInline:'none'` to undo its own defaults
([ecommerce/shared.tsx:304-315](ecommerce/shared.tsx#L304-L315), [biotech/shared.tsx:584-598](biotech/shared.tsx#L584-L598)).

### ~~`RudiSelect` — leaks external `react-stately` `Item`~~ ✅ Resolved — **4/4 domains**
~~To render options you must `import { Item } from 'react-stately'` — the library doesn't provide a
native `RudiItem`/`RudiOption`.~~ Fixed: `RudiOption` re-exports `Item`
([src/components/Select/Option.ts](../../components/Select/Option.ts)); render props now return
`<RudiOption key={item.id}>{item.label}</RudiOption>` and no story imports `react-stately`.

### ~~`RudiMenu` — no separator/label parts; leaks internal BEM classes~~ ✅ Resolved — **crm, pm**
~~Composed with `Separator` and `Text as AriaText` imported directly from `react-aria-components`, and
`RudiIcon` given the internal class `className="rudi-menu__item-icon"` plus `className="rudi-menu__separator"`
on the raw separator. Internal class names have become de-facto public API.~~ Fixed:
`RudiMenuSeparator` ([src/components/Menu/MenuSeparator.tsx](../../components/Menu/MenuSeparator.tsx))
wraps the separator, and `RudiMenuItem` gained `icon` / `label` / `description` / `shortcut` props
([src/components/Menu/MenuItem.tsx](../../components/Menu/MenuItem.tsx)) that compose the icon, label
slot, and shortcut internally. Menus now read
`<RudiMenuItem id="sign-out" icon="lucide:log-out" label="Sign out" isDestructive />`.

### `RudiGrid` — children have no `colSpan` — **crm, pm**
Spanning two columns needs `style={{ gridColumn: 'span 2' }}`:
[crm/Dashboard.stories.tsx:89](crm/Dashboard.stories.tsx#L89),
[pm/Burndown.stories.tsx:119](project-management/Burndown.stories.tsx#L119).

### ~~`RudiProgressBar` — no per-value / threshold fill color~~ ✅ Resolved — **pm, crm**
~~Bypassed for a hand-rolled two-`<div>` meter to get threshold-based fill color.~~ Fixed:
`RudiProgressBar` takes a declarative `thresholds={[{ at, variant }]}` prop — the highest `at`
the current percentage meets wins. The pm workload meter now uses it
([pm/Dashboard.stories.tsx](project-management/Dashboard.stories.tsx)).

### Charts — ~~data must be force-cast~~ ✅; legend still inadequate — **crm, pm**
~~Typed data arrays require `as unknown as Array<Record<string, string | number>>` on every chart.~~
Fixed: `RudiLineChart`/`RudiBarChart` type `data` values as `string | number | null`, so the example
`const`-typed series (including `null` gaps in the burndown) assign directly — every cast was removed
([crm/Dashboard.stories.tsx:93](crm/Dashboard.stories.tsx#L93), pm). **Still open:** the burndown
needs `showLegend={false}` + a custom dashed-line `ChartLegend` because the built-in legend can't render
a reference series ([pm/Burndown.stories.tsx:32-50](project-management/Burndown.stories.tsx#L32-L50)).

### `RudiCard` — no media overlay ~~/ internal dividers / edge-bleed~~ — partly resolved — **ecommerce, biotech**
✅ The card clips its content to its radius (`overflow: hidden`,
[card.css:5](src/components/Card/card.css#L5)), so an edge-bleed image needs no wrapper, and
`RudiCard.Header` and `RudiCard.Footer` draw dividers ([card.css:41](src/components/Card/card.css#L41),
[card.css:50](src/components/Card/card.css#L50)). **Still open:** no slot for a badge or button
over the media.

Can't express a product tile's media + absolute badge/wishlist overlay
([ecommerce/shared.tsx:255-296](ecommerce/shared.tsx#L255-L296)); to bleed an image to the card edge
you set `padding="none"` then wrap the image in a `<div>` with `overflow:hidden` +
`borderStartStartRadius:'inherit'` ([biotech/Landing.stories.tsx:140-143](biotech/Landing.stories.tsx#L140-L143)).

### Smaller API gaps
- **Subtree theming doesn't reach overlays.** Mostly resolved. Overlays that portal to `<body>`
  leave a `data-theme` set on a wrapper (not `<html>`) behind, so they fall back to the default
  theme. Found in the IVFCryo app smoke test: a light dialog over a dark page. Workaround: put
  `data-theme` on `<html>`. ✅ The `RudiSelect` and `RudiComboBox` lists copy the wrapper's
  `data-theme` and typeface (CHANGELOG 0.16.0, [overlayTheme.ts:8](src/utils/overlayTheme.ts#L8)).
  The `RudiSearchSelect`, `RudiMenu` (submenus included), `RudiDatePicker` and
  `RudiDateRangePicker` popovers do too (CHANGELOG Unreleased,
  [ThemedPopover.tsx](src/utils/ThemedPopover.tsx)). `RudiTooltip` renders beside its trigger, not
  in a portal ([Tooltip.tsx](src/components/Tooltip/Tooltip.tsx)), so it keeps the theme.
  **Still open:** `RudiDialog`, `RudiDrawer` and `RudiPopover` portal without it.
- ~~**`RudiText` / `RudiHeading` `as` prop doesn't type element attributes.** `as="a"` rejects
  `href`, and `as="label"` rejects `htmlFor` (33 type errors across the example stories).~~ ✅ Resolved
  in 0.6.1: `RudiTextProps` extends `Omit<React.AllHTMLAttributes<HTMLElement>, 'as'>`, so `href`
  and `htmlFor` type-check (CHANGELOG 0.6.1, [Text.tsx:25](src/typography/Text/Text.tsx#L25)).
  `RudiHeading` has no `as`: `level` picks the element. The types are looser than derived ones:
  any HTML attribute type-checks on any element, such as `href` with `as="p"`.
- ~~**`RudiRadioGroup` — no exported option component.**~~ ✅ Resolved — `RudiRadio` is exported. Found while building the IVFCryo app: the group rendered nothing a consumer could select, and the only radio item was a story-local helper.
- **`RudiButton` — no `fullWidth`/block prop.** Wrapped in `<div style={{flex:1,display:'grid'}}>` to stretch:
  [ecommerce/ProductPage.stories.tsx:229](ecommerce/ProductPage.stories.tsx#L229)
- **`RudiInput` / `RudiSelect` — no width/size prop.** Wrapped in `<div style={{minWidth:…}}>`:
  [ecommerce/CategoryPage.stories.tsx:134](ecommerce/CategoryPage.stories.tsx#L134),
  [biotech/shared.tsx:719](biotech/shared.tsx#L719)
- ~~**`RudiBadge` — stretches in flex/stack context**, needs a bare `<div>` wrapper to stay inline-sized:
  [biotech/Landing.stories.tsx:59-61](biotech/Landing.stories.tsx#L59-L61)~~
  ✅ Resolved in 0.4.0: the badge keeps its own width in stretching parents (CHANGELOG 0.4.0,
  `width: fit-content` at [badge.css:5](src/components/Badge/badge.css#L5)).
- ~~**`RudiNavItem` — no `href`/anchor support**, so real navigation isn't expressible:
  [pm/shared.tsx:477-483](project-management/shared.tsx#L477-L483)~~ ✅ Resolved:
  `href` renders a link ([NavItem.tsx:19](src/components/NavItem/NavItem.tsx#L19)), routed
  client-side under `RudiRouterProvider` (CHANGELOG 0.4.0).
- **`RudiCluster`/`RudiStack` — props don't cover** `flexWrap`, `rowGap`, `minWidth`/`maxWidth`,
  per-side padding, `borderBlockStart`, `textAlign`, forcing inline escapes throughout.

---

## Part 3 — Inline styling hotspots (systemic)

~476 inline `style={{}}` blocks total (biotech 220, ecommerce 115, pm 83, crm 58), grouped by cause:

| Cause | What it patches | Where it concentrates |
|---|---|---|
| Font-weight shims (`medium`/`semibold`) | `RudiText` has no `weight` prop | all four domains, dozens each |
| Heading margin resets (`margin: 0`) | `RudiHeading` has no margin control | all four, near-universal |
| Text color / tone / align | `RudiText` has no color/tone/align props | all four |
| Custom borders & dividers (`borderBlockStart/End`) | no Divider component | biotech, pm, ecommerce |
| Row/panel radius & surface bg | `RudiBox` lacks radius/surface props | crm, pm |
| Raw CSS grid tables | no data table | all four |
| Absolute/overlay positioning | no overlay/media components | ecommerce, biotech |
| Hand-drawn circular medallions/dots | no icon-circle/stepper/dot | ecommerce, crm, pm |
| Grid column spanning (`gridColumn: span 2`) | `RudiGrid` lacks `colSpan` | crm, pm |
| Glass/glow/gradient surfaces | no branded surface variants | biotech |
| `minInlineSize: 0` truncation guards | layout escape hatch | crm, pm |

### Hardcoded colors (token bypass)
- **crm & pm are token-clean** — essentially zero hardcoded colors; all `var(--rudi-*)`.
- **ecommerce** — only on-image text (`#fff`, `rgba(255,255,255,…)`), gradient scrims, and product
  swatch hexes lack semantic tokens.
- **biotech** — deliberately commits to a fixed brand palette (`INK`, `TEAL`, `INDIGO`, `VIOLET`,
  `BRAND_GRADIENT` at [shared.tsx:38-45](biotech/shared.tsx#L38-L45)) plus ~53 `rgba()` values,
  *because the library offers no branded hero/section/chrome primitive to carry that palette*.

---

## Part 4 — Custom components built in `shared.tsx`

Each row is a component the library forced the examples to author themselves.

| Component | Domain | Purpose | Library gap |
|---|---|---|---|
| `BioHeader` / `BioFooter` | biotech | Sticky dark header + full footer | ✅ `RudiTopBar` (0.4.0); `RudiFooter` not exported |
| `StoreHeader` / `StoreFooter` | ecommerce | Sticky nav + multi-column footer | ✅ `RudiTopBar` (0.4.0); `RudiFooter` not exported |
| ~~`CrmShell` / `Sidebar` / `Topbar`~~ | crm | Responsive app shell + nav rail + top bar (+ injected `SHELL_CSS`) | ✅ `RudiAppShell`, `RudiTopBar` (0.4.0) |
| ~~`PmShell` / `Sidebar` / `Topbar`~~ | pm | Same app shell as crm | ✅ `RudiAppShell`, `RudiTopBar` (0.4.0) |
| ~~`HelexaLogo` / `StoreLogo` / `WorkspaceMark`~~ | all | Brand icon-tile + wordmark | ✅ `RudiBrand` (0.4.0) |
| ~~`SectionHead` / `PageHeader` / `SectionHeading`~~ | all | Page & section title composites | ✅ `RudiPageHeader`, `RudiSectionHeader` (0.4.0) |
| `GlowSection` | biotech | Dark hero band w/ radial glow + dot grid | No hero/section band |
| `GradientText` | biotech | Gradient-clipped text | No gradient text |
| `Duotone` / ~~`StoreImage`~~ | biotech, ecommerce | Framed responsive image w/ object-fit | ✅ `StoreImage` now wraps `RudiImage` |
| ~~`Stars`~~ | ecommerce | Star rating w/ half-stars | ✅ delegates to `RudiRating` |
| `ProductCard` | ecommerce | Media + overlay + price + CTA tile | `RudiCard` can't do media overlay |
| ~~`DeliveryTimeline`~~ | ecommerce | Discrete step timeline | ✅ delegates to `RudiStepper` |
| ~~`PhaseBar`~~ | biotech | Segmented clinical-phase indicator | ✅ `RudiStepper variant="segments"` (0.15.0) |
| ~~`StatusDot` / `EpicDot`~~ | crm, pm, biotech | Colored status dot | ✅ delegate to `RudiDot` |
| `Points` | pm | Fixed-width numeric counter pill | No counter/pill |
| `IssueKey` | pm | Monospace key chip | No code/key chip |
| `HealthBadge` / `PriorityBadge` / `TypeIcon` | crm, pm | Domain → Badge/Icon mappers | Convenience wrappers (minor) |
| `AvatarFor` / `AssigneeAvatar` | crm, pm | id → `RudiAvatar` lookup | Data-binding convenience |
| `Panel` | crm, pm | Outlined surface over `RudiBox` | `RudiBox` lacks radius/surface; `RudiCard` didn't fit |
| `ChartLegend` | pm | Solid/dashed line-swatch legend | Chart legend can't do reference series |
| `SettingRow` / `DetailRow` / `InfoLine` / `BacklogRow` | pm | List/detail/settings rows | ✅ `RudiDescriptionList` (0.6.0) for detail rows, `RudiLinkList` (0.15.0) for link rows; no row for a setting with a control |
| `FilterGroup` / `FilterRail` / `OrderSummary` | ecommerce | Filter panel + order summary | No filter/summary primitives |

---

## Part 5 — External dependencies leaked into example code — ✅ Resolved

The library depended on `react-aria-components` / `react-stately` but didn't re-export the parts
consumers needed, so example code imported them directly:

- ~~**`react-stately` `Item`** — required to populate every `RudiSelect` (all four domains).~~
  ✅ `RudiOption` re-exports `Item`; every `RudiSelect` render prop now returns `<RudiOption>`.
- ~~**`react-aria-components` `Separator` + `Text`** — required to compose `RudiMenu` items and
  separators (crm, pm).~~ ✅ `RudiMenuSeparator` wraps `Separator`, and `RudiMenuItem` now takes
  `icon` / `label` / `description` / `shortcut` props (composing the `Text` label/description slots
  internally).

No `src/stories` file imports a third-party primitive or hand-applies a `rudi-menu__*` class to
use a Rudi component anymore.

---

## Part 6 — A real app: the IVFCryo rebuild (0.4.0)

The examples above are demo pages. In November 2026 the logged-in IVFCryo shipping app (Rails)
was rebuilt on Rudiment UI: 14 screens covering shipments, booking, admin resources, pricing, a
dashboard, an ops board and notification templates. That surfaced a different class of problem,
which only shows up once real data, real forms and real keyboard use meet the components.

**Shipped for it (new components and parts):** `RudiTable`, `RudiTabs`, `RudiEmptyState`,
`RudiComboBox`, `RudiToastRegion` + `rudiToast`, `RudiDatePicker` / `RudiDateRangePicker`,
`RudiNumberField`, `RudiForm` (error summary), `RudiRadio`, `RudiBrand`, `RudiRouterProvider`,
`RudiDialog.Footer`, chart reference lines, `RudiSwitch` `aria-label`, `RudiNumberField`
`labelHidden`, kanban card labels.

**Bugs only real screens found:**
- **Broken outright:** `RudiCheckboxGroup` never passed its value to its checkboxes.
- **Keyboard:**
  - Text fields inside `RudiTable` cells lost their arrow keys and typing to grid navigation and type-ahead.
  - `RudiForm` stole focus while the user typed.
- **Contrast:**
  - Form-control borders measured 1.3:1 (WCAG 1.4.11 asks for 3:1).
  - Chart legend text took series colors (amber ≈ 2:1).
  - Dark-theme stat-card trends were near-white.
- **Screen readers:**
  - Group errors weren't linked to their groups.
  - Every kanban drag was announced twice, by raw id.
- **Layout at 375px:**
  - `RudiForm`'s auto grid column let a tab list widen the page.
  - `RudiDot`'s hidden label escaped scroll containers.
  - Kanban columns grew to their longest unwrapped line.
- **Visual states:**
  - Disabled buttons didn't look disabled.
  - Field hints kept the browser's paragraph margin.
  - Badges stretched full width in stacks.
  - Table hover matched the stripe color.
- **Control heights (fixed in 0.5.0):**
  - Fields were 35px while a medium button was 39px (26px compact, 47px roomy), so no theme lined them up.
  - A field in a grid row grew taller when a neighbour had help text, because the field's own grid stretched its control. In the contact form, comboboxes reached 49px.

**Lesson:** demo pages exercise how a component looks, not how it behaves under typing, scrolling,
narrow screens or assistive tech. Every one of the bugs above passed the existing unit, axe and
story tests.

**Shipped for the Vitrea redesign (0.6.0):** `RudiDescriptionList` (replaces the hand-rolled `<dl>` / detail rows), `RudiSparkline` (the live probe-temperature trend on a shipment's summary card), `RudiPageHeader` `eyebrow` / `meta`, `RudiAlert` `action`, and a `RudiStack` fix: a nested stack's `space` leaked into its spacing from the previous sibling, so spacing is now a `gap`. Still open: `RudiCard` has no `as`, so a card grid can't be a `<ul>` of card `<li>`s without wrapping each card in `RudiBox as="li"`.

- ~~**`RudiAvatar` — no icon or color.**~~ ✅ Resolved (0.7.0) — avatars showed only an image or neutral initials, so colored entity tiles in page titles and tinted initials for clinics and people needed a local component. Found when Vitrea gave each entity type its own hue. Fixed with `icon` and `tint` (a CSS color or `'auto'`, hashed from `name` over the dataviz series).
- ~~**`RudiEmptyState` — no illustration slot.**~~ ✅ Resolved (0.7.0) — only an Iconify `icon` could sit above the title, so spot illustrations meant building the empty state by hand. Found in the same Vitrea pass. Fixed with `illustration`, a decorative image sized per `size`.
- ~~**No display font token.**~~ ✅ Resolved (0.6.2) — headings inherited the body family, so giving titles and big numbers a different typeface meant targeting `.rudi-heading` from app CSS. Found when Vitrea moved to a Figtree display face. Fixed with `--rudi-font-family-display`.
- ~~**`RudiStepper` — check icon invisible on a filled node.**~~ ✅ Resolved (0.6.1) — node icons used the icon token (`text-default`) instead of the node's color, so the complete-step check was dark on the brand circle. Found on the Vitrea shipment page's chain-of-custody stepper. Related, ✅ resolved in 0.15.0: ~~`RudiIcon`'s `color` JSDoc says it defaults to `currentColor`, but `icon.css` paints `--rudi-component-icon-color` (`text-default`), so any icon inside a colored container has the same problem.~~ `--rudi-component-icon-color` is now `currentColor` (CHANGELOG 0.15.0).
- ~~**Soft and Compressed — textarea outline darker than every other border.**~~ ✅ Resolved (0.10.1) — both themes drop the outline from text fields and selects, but `RudiTextarea` kept `border-control`, the dark 3:1 field outline, while the date picker and number field use the `border-default` hairline. The textarea was the only heavy outline on a form. Found on Vitrea's booking form. Fixed by giving the textarea `border-default` in both themes, to match the other outlined fields.
- ~~**Fields and secondary buttons — no hover tokens.**~~ ✅ Resolved (0.12.0) — text fields had no hover state at all, and secondary buttons could only change their fill on hover, so a design system whose fields take a light fill and darker outline on hover, and whose secondary buttons darken their border, had no token to set. Found when Vitrea adopted a Figma design system. Fixed with `hover-bg` / `hover-border` tokens on the input, textarea, select trigger, combo box, date picker field and number field, and `secondary-hover-border` on `RudiButton` and `RudiIconButton`. Each defaults to the resting token, so nothing changes until a theme sets them.
- ~~**`RudiStepper` — no error status.**~~ ✅ Resolved (0.13.0) — a step could only be complete, current or upcoming, so Vitrea's chain-of-custody timeline could say a pickup was overdue only in the step's description text. Steps now take `status: 'error'`: error-colored node, alert icon, error label color, and `aria-current="step"`. Logged in the app as U32.
- ~~**`RudiRadioGroup` — empty controlled value unreachable by keyboard.**~~ ✅ Resolved (0.13.0) — `value` was typed `string`, so a form with nothing chosen passed `''`, which React Aria reads as a selection: every radio got `tabindex="-1"` and Tab skipped the group. Found when Vitrea's booking error summary linked to the Shipper group and had nothing to focus. `''` now means no selection, and `null` is accepted.

**Still open:**
- ~~**Text input:** no caret access to insert a placeholder at the cursor in `RudiInput` / `RudiTextarea`.~~ ✅ Resolved, no API needed: the `ref` reaches the `<input>` or `<textarea>` ([Input.tsx:130](src/components/Input/Input.tsx#L130), [Textarea.tsx:98](src/components/Textarea/Textarea.tsx#L98)), so an app reads `selectionStart` and `selectionEnd` from it and splices the placeholder into its controlled value.
- **Content:** no line-break-preserving `RudiText`. ~~No caption slot on `RudiStatCard`.~~ ✅ Resolved: `children` renders below the value ([StatCard.tsx:30-31](src/components/StatCard/StatCard.tsx#L30-L31), [StatCard.tsx:89-91](src/components/StatCard/StatCard.tsx#L89-L91)).
- **Missing component:** no address autocomplete.
- **Theming:** subtree theming still doesn't reach `RudiDialog`, `RudiDrawer` or `RudiPopover`. The select, menu and date picker popovers carry it; see [Smaller API gaps](#smaller-api-gaps).

---

## Part 7 — Storybook Patterns recipes (0.8.0)

The **Patterns** section in Storybook (`src/stories/patterns/`) has five recipes written only against the public API: a validated form, a filterable table, data states, a confirm dialog and a settings page. Writing them surfaced these gaps:

- **No loading indicator.** There's no spinner or skeleton component (`RudiButton`'s spinner is internal), so the Data States recipe's loading state is a line of text in a `role="status"` element.
- ~~**`RudiForm` summary entries can't link to their fields.**~~ ✅ Resolved (0.12.0) — `errors` was `string[]`, so the summary couldn't link each message to its field the way the GOV.UK error summary does, and users had to find the field themselves. Vitrea hit the same problem ("Choose a service." with no way to reach the field). Fixed with `RudiFormError` (`{ message, fieldId }`) entries that link to and focus the field, and an `id` prop on every field component. The Validated Form recipe now uses it.
- **`RudiCard` takes no ARIA or DOM props.** Data States wraps the card in a raw `<div aria-busy>` because `RudiCard` has a closed prop interface. This is the same root cause as the missing `as` noted in Part 6.
- **`RudiDialog` can't choose where focus goes on close.** When the action removes the trigger (deleting a row), focus falls to `<body>`. The Confirm Dialog recipe moves focus to the list heading in an effect after the close commits, because the heading is inert while the modal is open and a `setTimeout` can run before React commits. A `returnFocusTo` (or `onClosed`) prop would make this one line.
- ~~**`rudiToast` has no action button.** Toasts can't offer **Undo**, which is the usual alternative to a confirm dialog for reversible actions.~~ ✅ Resolved (0.15.0) — `rudiToast` takes an `action` option, a button or a link, and a toast with an action stays until closed (CHANGELOG 0.15.0).
- ~~**`RudiOption` docs say "key (or id)", but `id` doesn't type-check.** It's react-stately's `Item`, which takes only `key`.~~ ✅ Resolved (Unreleased) — the JSDoc now says to give it a `key` and that it takes no `id`.

## Part 8 — Craft review of Vitrea (0.11.0)

A craft review of Vitrea found three library defects, fixed together:

- ~~**`RudiSwitch` thumb shadow was a hard-coded untinted black and its slide took 300ms.**~~ ✅ Now `--rudi-component-switch-thumb-shadow` (themeable, stronger in dark themes), animating over `--rudi-motion-duration-base`. There is still no shared shadow ramp: each component declares its own shadow token (card, menu popover, kanban, switch).
- ~~**Z-index mixed tokens with literals.**~~ ✅ Popovers, dialog/drawer overlays and panels and tooltips use `--rudi-z-popover|overlay|modal|tooltip` (50/50/51/60). The older per-component tokens (top bar 10, app shell 20/30, toast region 70) are unchanged and not yet folded into the scale.
- ~~**Chart font-size tokens were never applied.**~~ ✅ `charts.css` applies them to Recharts' own classes under `.rudi-chart`. Recharts text can only be sized through its class names, so a Recharts upgrade that renames them would silently regress; `charts.css.test.ts` guards the CSS side only because jsdom does no layout.
- ~~**`RudiButton`/`RudiIconButton` accepted `href` and silently ignored it.**~~ ✅ The link props are omitted from the prop types, so it is a compile error. There is still no button-styled link: navigation that should look like a button has no component (`RudiLink` is text-styled).
- ~~**No skip link.**~~ ✅ `RudiSkipLink`, built into `RudiAppShell`. Pages that don't use the shell have to render it themselves.
- ~~**Charts exposed only `role="img"`.**~~ ✅ Hidden data table beside the graphic. Recharts' own keyboard navigation (`accessibilityLayer`) is switched off, so keyboard users now get the table rather than arrow-key tooltips. There is no shared visually-hidden utility: the clip rule is repeated in each stylesheet (dot, brand, checkbox, radio group, skip link, charts).
- ~~**Button and IconButton target size, placeholder contrast, Soft field borders.**~~ ✅ See the changelog. `RudiDatePicker` and `RudiNumberField` borders now use `--rudi-color-border-control` in every theme. Compressed and Compressed Dark made the input, select, checkbox, radio and `RudiTable` selection checkbox borders transparent, and Compressed gave the textarea a 1.26:1 hairline. Both fail 1.4.11. (The Compressed Dark textarea was already 3.78:1.) These borders now use the same control and error borders as the other themes (fixed in 0.16.0, CHANGELOG 0.16.0).

## Recommended remediation order

1. ~~**Add typography props** — `weight`, `color`/`tone`, `align`, `noMargin` on `RudiText`/`RudiHeading`.
   Cheapest fix, removes the largest share of inline styling immediately.~~ ✅ Done — `weight`,
   `tone`, `align`, `noMargin` added to both components (semantic-token-backed BEM modifier classes).
2. ~~**Ship `RudiTable`** — every domain needs it.~~ ✅ Done in 0.4.0.
3. ~~**Ship app-chrome primitives** — `RudiAppShell`, header/nav/top-bar, footer, page/section header.~~ ✅ Done — `RudiAppShell` (`.Sidebar`/`.Content`/`.Main`/`.MenuButton` with a responsive drawer), `RudiTopBar` (start/center/end + announcement), `RudiFooter` (`.Columns`/`.Column`/`.BottomBar`), `RudiPageHeader`, and `RudiSectionHeader` added (semantic-token-backed BEM). Exported in 0.4.0 (except `RudiFooter`), after the IVFCryo app needed them. All four example domains migrated onto them — crm's injected `SHELL_CSS` and the per-domain `CrmShell`/`PmShell`/`BioHeader`/`StoreHeader`/`BioFooter`/`StoreFooter` chrome are gone.
4. ~~**Close the leaky composed APIs** — re-export `RudiOption` and `RudiMenuSeparator`/label slot;
   stop requiring `react-stately`/`react-aria-components` imports; stop exposing internal BEM classes.~~ ✅ Done — `RudiOption` (re-exported `Item`) and `RudiMenuSeparator` added, and `RudiMenuItem` gained first-class `icon` / `label` / `description` / `shortcut` props. Every example domain, the Select story, and the canonical Menu story were migrated: no `src/stories` file imports `react-stately`/`react-aria-components` or hand-applies a `rudi-menu__*` class anymore.
5. **Add surface/radius props to `RudiBox`** (or a `RudiSurface`/`RudiPanel`) and `colSpan` to `RudiGrid`.
6. ~~**Fill the mid-tier gaps** — Divider, Image, Link, status Dot, Rating, Stepper/Timeline, Textarea,
   Breadcrumb, Pagination, threshold color on `RudiProgressBar`, and remove the chart data cast.~~
   ✅ Done — nine new components shipped (`RudiDivider`, `RudiImage`, `RudiLink`, `RudiDot`,
   `RudiRating`, `RudiStepper` with a vertical timeline mode, `RudiTextarea`, `RudiBreadcrumb`,
   `RudiPagination`), each with semantic-token-backed BEM, tests, axe checks, and stories.
   `RudiProgressBar` gained a declarative `thresholds` prop (percentage-driven fill color), and
   `RudiLineChart`/`RudiBarChart` now type `data` values as `string | number | null`, so strongly-typed
   series (including `null` gaps) pass with **no cast**. Examples migrated: `StatusDot`/`EpicDot` →
   `RudiDot`, `Stars` → `RudiRating`, `StoreImage` → `RudiImage`, `DeliveryTimeline` → `RudiStepper`,
   the biotech contact `TextArea` → `RudiTextarea`, storefront nav/footer anchors → `RudiLink`, the pm
   workload meter → `RudiProgressBar thresholds`, and every `as unknown as …` chart cast removed.
