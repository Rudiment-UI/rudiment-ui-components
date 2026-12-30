# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev              # Storybook on :6006 — the primary dev environment
npm run build:tokens     # Regenerate tokens/build/*.css from the token JSON (8 separate style-dictionary runs)
npm run build            # Vite library build, theme CSS merge, per-component paths and API reference → dist/ (run build:tokens first if tokens changed)
npm run build-storybook  # Static Storybook
npm run test             # All vitest projects: unit + browser + storybook
npm run size             # After build: size budgets (.size-limit.json) + scripts/check-tree-shaking.mjs
npm run build:icons      # Regenerate src/components/Icon/bundledIcons.ts after a component uses a new icon
```

Single test / focused runs:

```bash
npx vitest run --project unit src/components/Button/Button.test.tsx
npx vitest run --project unit -t "sets aria-busy"
npx vitest run --project browser            # *.browser.test.tsx: layout, focus and real input in headless Chromium
npx vitest run --project storybook          # Renders every story in headless Chromium with a11y checks
npx tsc --noEmit                            # Type check (no lint tooling is configured in this repo)
```

CI (`.github/workflows/ci.yml`, on pushes to main/develop and on PRs) runs `npm ci` (whose `prepare` builds tokens and the library), fails if `tokens/build` differs from what's committed, then runs tsc, the unit, browser and storybook vitest projects as separate steps, and `npm run size`. A second job, `react-18`, installs React 18 and runs the type checks and the same three projects. A third, `latest-react-aria`, installs the newest React Aria the version ranges allow, runs the type check and the same three projects, and reports `npm run size` without failing on it. A weekly schedule also runs this job, and no other. A fourth, `engines`, runs the browser tests in Chromium, Firefox and WebKit, and doesn't hold up a release. When the first three pass on `main`, CI releases a new version (see Releases below).

The `unit` project is jsdom + Testing Library + vitest-axe. The `browser` and `storybook` projects run in Playwright Chromium, which must be installed (`npx playwright install chromium`). The `browser` project runs `src/**/*.browser.test.tsx`, for behavior jsdom can't show: layout, scrolling, focus, forced colors, and real mouse, touch and keyboard input. It loads the library's own CSS without Tailwind, and its helpers are in `src/test-browser.tsx`. `npx vitest run --config vitest.engines.config.ts` runs the same files in Chromium, Firefox and WebKit, with input sent by Playwright. Skip what an engine can't do with `can` from the helpers, such as `it.skipIf(!can.swipe)`. The `storybook` project uses `@storybook/addon-vitest`; it smoke-renders every `*.stories.tsx` and runs the a11y addon against it, which is why stories carry no `play` functions.

### Browser checks

Use this before writing a one-off Playwright script:

```bash
node scripts/browser-check.mjs Button                           # first story, all 8 themes
node scripts/browser-check.mjs Drawer --open "Edit shipment"    # press Enter on a button, check the overlay
node scripts/browser-check.mjs components-forms-input--description-and-errors --themes default,dark --checks focus,reflow
```

It reports text contrast and focus indicators per theme, focus order, reflow at 320px, and Chromium's accessibility tree, failures first. It renders one story with the library's own CSS, not Storybook's preview, and starts and stops its own server. `--help` lists the options, such as `--press`, `--args`, `--tailwind` (for stories that use utility classes) and `--list`. After changing the harness, run `node --test scripts/browser-check/selftest.mjs`, which holds a known-bad case for every check.

It passing isn't a sign-off. It doesn't check:

- Hover, pressed or forced-colors states, motion, or 200% text.
- Text contrast in focused or selected states. Contrast is read once, as the page first shows.
- Placeholder or non-text contrast (icons, borders).
- Arrow-key movement, except through an open menu or a `RudiSelect` list. `RudiComboBox` and `RudiSearchSelect` options aren't walked, because focus stays on the input.
- Where focus starts in an overlay, whether it stays inside, or where it returns on close.
- What a screen reader says, console warnings (only errors fail), or anything after an interaction beyond `--open` and `--press`. Story `play` functions don't run.
- The published package. It tests the source and its CSS, not `dist/`.

It also passes, without a word, a button with `tabindex="-1"`, a `tree` or `application` with no name, and an `iframe` with no title. The arrow-key items of tabs, radio groups and tables aren't walked or listed. Reflow looks at controls only, at 320×640, and a control hidden under another one passes.

Exit code 0 doesn't mean everything was checked. Read the "NOT CHECKED" list: if a button or field "never had focus", check it by hand. The indicator ratio compares the focused and unfocused pixels, which is stricter than 1.4.11 where a border only changes color.

## Architecture

### Tokens are the styling layer

Three tiers of JSON compile to `--rudi-*` CSS custom properties via Style Dictionary:

1. `tokens/tokens.json` — primitives (raw hex, rem, ms values)
2. `tokens/semantic.json` — intent aliases referencing primitives (`color.brand.primary` → `{color.neutral.900}`)
3. `tokens/components.json` — per-component tokens referencing semantics (`component.button.primary-bg` → `{color.brand.primary}`)

`tokens/responsive.json` holds the breakpoints and the named spacing steps (`space.inline|content|group|section|gutter`, per-breakpoint values in `$extensions["rudi.responsive"]`). Its own config (`style-dictionary.config.responsive.mjs`) emits `tokens-responsive.css` on `:root, [data-theme]` plus one `@media` block per breakpoint, so the steps re-resolve against each density theme's spacing. Every other config sources the file for references but filters those categories out (`tokens/responsive-categories.mjs`). Layout spacing props take a `RudiSpace` (`src/utils/space.ts`): named step → `--rudi-space-*`, number → `--rudi-spacing-*`, other strings pass through.

Components read **only** tier 3/tier 2 custom properties. No hardcoded colors, spacing, or sizes in CSS or TSX.

`tokens/build/*.css` is **generated but committed** — after editing any token JSON, run `npm run build:tokens` and commit the regenerated CSS or the change won't ship.

### Themes are token-filtered overlays

Eight themes: default (`:root`, no attribute) plus `dark`, `roomy`, `roomy-dark`, `soft`, `soft-dark`, `compressed`, `compressed-dark`, each activated by `data-theme` on any ancestor element. Each theme has its own `tokens/style-dictionary.config.<theme>.mjs` whose `filter` decides which tokens get re-emitted under that selector; everything filtered out cascades from `:root`. Example: the `compressed` config emits spacing, radius, and the component, layout and typography tokens (primitive and semantic colors and fonts inherit), while `dark` emits semantic + component colors but excludes theme-invariant primitives. `auto` is not a separate theme: the dark config also emits `tokens-auto-dark.css` under `[data-theme="auto"]`, which `src/styles.css` and `src/app.css` import inside `(prefers-color-scheme: dark)`. Adding a theme means adding a config, a `tokens/themes/<name>/` directory, an `@import` in both `src/styles.css` and `src/app.css`, a `build:tokens` entry in package.json, and a toolbar item in `.storybook/preview.tsx`.

Because `:root` and `[data-theme=...]` have equal specificity and theme blocks come later in the stylesheet, a consumer's `:root` override loses inside a themed subtree — overrides must be repeated per theme.

Every theme repeats the component, layout and typography tokens, because a custom property resolves its `var()` where it's declared. Most of those repeats are the same text in every theme, so `npm run build` runs `scripts/merge-theme-css.mjs` after Vite: in `dist/index.css`, each declaration that `:root` and all the themes share moves to one rule that lists all their selectors. Specificity doesn't change, and `[data-theme="auto"]` is left out. The script edits only `dist/index.css`, not `tokens/build`, and Storybook loads the unmerged token files through `src/app.css`. It fails the build if it finds no shared tokens, or anything but custom properties in a theme rule, which means the shape of the built CSS changed.

### CSS delivery: BEM, not Tailwind

Each component imports its own stylesheet (`import './button.css'`) so the CSS reaches the bundle through the component graph. `src/index.ts` imports `src/styles.css`, which imports only the token files — **deliberately not Tailwind**, so the published package ships no preflight reset and no bare-element selectors that could clobber a consumer's styles. `src/app.css` (Tailwind + tokens) is loaded by Storybook only.

Class names are BEM: `rudi-button`, `rudi-button--primary`, `rudi-button__icon`. `className` is merged, never replaced, via `cn()` (`clsx` + `tailwind-merge`) from `src/utils/cn.ts`.

### Library build

`vite.config.ts` externalizes every bare specifier (only relative and `@/` imports stay bundled), so consumers resolve their own React Aria copy — duplicates break React Aria's context. Output is one ES module per source file (`preserveModules`), each with a `'use client'` banner, so the package drops into a Next.js App Router Server Component and bundlers drop whole files a consumer doesn't import. A single file defeated tree-shaking in Vite/Rollup/esbuild because top-level `forwardRef`/`Object.assign`/`createContext` calls look like side effects; `npm run size` (`.size-limit.json` budgets + `scripts/check-tree-shaking.mjs`) guards it after a build. A Server Component can't dot into a compound part (`RudiCard.Header`), so each part is also exported by name (`RudiCardHeader`). `vite-plugin-dts` emits types from `src`, excluding tests, stories, and `src/stories/**`.

### Per-component paths and stylesheets

Every value export of `src/index.ts` also has a path of its own (`rudiment-ui/button`) with a stylesheet (`rudiment-ui/styles/button`). `scripts/build-entries.mjs` writes them to `dist/entries/`, and `package.json` exports that folder with the patterns `./*` and `./styles/*`. Nothing lists the paths by hand. A component's folder decides its path, and `scripts/entries/source-graph.mjs` holds the few exceptions, such as `date-range-picker`.

Separate stylesheets can load in any order, so no rule may win by coming later. `scripts/entries/cascade.mjs` finds each pair of rules from different stylesheets that have the same specificity, set the same property, and can match the same element. It makes the earlier rule step aside with `:not(:where(…))`, which adds no specificity, or repeats the later declaration after it. It reads which classes can share an element from the TSX: `className` passed to another component, and `as`. The component stylesheets themselves stay ordinary CSS. Three limits apply to them:

- No nested rules, and no at-rules other than `@media`, `@container`, `@supports` and `@keyframes`. The build fails on the rest.
- Every `@keyframes` name is unique across the library.
- A token name that TSX builds at runtime must start with a literal `--rudi-…-` prefix, such as `` `--rudi-spacing-${step}` ``, so the build knows which tokens to include.

The token rules in separate stylesheets use `:where()`, so an app's `:root` override wins whichever loads last. The build fails if the component stylesheets don't add up to `dist/index.css`. `scripts/entries/*.test.mjs` cover the paths and the cascade. `src/component-styles.browser.test.tsx` renders every story and compares its computed styles under the full stylesheet with those under the separate ones, in shuffled order.

### Agent-facing API reference

`npm run build` ends with `scripts/component-docs.mjs`, which walks every export of `src/index.ts` with the TypeScript checker and writes `dist/llms.txt` (`scripts/llms-intro.md` + a component index), `dist/llms-full.txt` (plus every prop table) and `dist/components.json`. All three ship in the package and are exported under the same names (`rudiment-ui/llms.txt`, …). **JSDoc on the Props interfaces is the single source.** Defaults are read from the props destructuring, compound parts from `Object.assign`, and inherited React Aria props are listed by name. The documentation site serves copies at its root. `.storybook/public/_redirects` sends the old Storybook URLs there, so the Storybook build must not emit files with those names (Netlify serves an existing file before a redirect). `mcp/server.mjs` (bin `rudiment-ui-mcp`) is a zero-dependency stdio MCP server that serves the same manifest with the shared renderer `mcp/render.mjs`. `mcp/server.test.mjs` drives it over stdio, and `mcp/README.md` covers client setup. `scripts/component-docs.test.mjs` (in the `unit` project) fails when an export, part, own prop, or exported type field has no description, or when a `@default` tag doesn't match the destructured default. Edit `scripts/llms-intro.md` when a library-wide convention changes.

## Component conventions

- **Every export is `Rudi`-prefixed**: `RudiButton`, `RudiButtonProps`, `RudiStack`. Keep README examples and prop tables on the prefixed names too.
- Interactive components wrap React Aria hooks (`useButton`, `useRadio`, …) and take `onPress`, not `onClick`. `onChange` handlers receive a **value**, not an event.
- `label` is a required prop (not children) on `Input`, `Select`, `RadioGroup`, `CheckboxGroup`, `ProgressBar`, and the charts.
- Icons are Iconify name strings (`icon="mdi:close"`), never imported components. Every icon a component renders itself is bundled: `scripts/build-icons.mjs` scans library source and writes the generated, committed `src/components/Icon/bundledIcons.ts`, which `Icon.tsx` registers at module load. After using a new icon, add its `@iconify-json/<prefix>` devDependency if needed and run `npm run build:icons`. `bundledIcons.test.tsx` fails while the file is stale. Apps bundle their own icons with the `rudiment-ui-icons` CLI (`cli/icons.mjs`, zero dependencies, shares the scanner).
- `React.forwardRef` + `useObjectRef` where a DOM ref is meaningful.
- Layout primitives (`src/layouts/`) and typography (`src/typography/`) are polymorphic (`as` prop) and spread DOM props; they pass tunable values down as CSS custom properties on `style` (e.g. `--box-padding`). Regular components have closed prop interfaces and do not spread.
- Compound components use `Object.assign` (`RudiCard.Header`, `RudiCard.Footer`). Document each part with JSDoc on its property in the `Object.assign` literal.
- **JSDoc is required** on every exported component (summary + `@example`), every prop it declares (description + `@default` matching the destructuring), and every exported supporting type. Rules: CONTRIBUTING.md → "Documenting the Public API".

### Adding a component

`src/components/Name/` containing `Name.tsx`, `name.css`, `Name.stories.tsx`, `Name.test.tsx`; then export the component **and** its Props type from `src/index.ts`. Multi-part components (Menu, Select, Kanban, Charts) put each part in its own file with one shared stylesheet and one combined test/story file.

Stories: `title: 'Components/<Category>/Name'` with Category one of Elements, Forms, Data (charts: `Data/Charts`), Feedback, Navigation, Overlays, App Layout (or `Layouts/Name` / `Typography/Name`), listed under its category in `src/docs/ComponentsOverview.mdx`, `tags: ['autodocs']` (add `'new'` for a component added in the latest minor release that added any, and drop it when the next one ships; `'beta'` for an API that may still change; both render as sidebar badges from `.storybook/manager.ts`), a `parameters.docs.description.component` blurb, and `table.category` of `Appearance` / `Content` / `Layout` / `State` / `Events` (that order is enforced in `.storybook/preview.tsx`). Prop descriptions come from JSDoc via Storybook's `react-docgen`. Give an argType a `description` only when docgen can't see the prop, which means inherited React Aria props and story-only args. A preview decorator auto-syncs controlled args (`value`, `isSelected`, `selectedKey`) with `onChange`, so controlled props in `meta.args` stay interactive.

Each story is a section of the component's page on the docs site (CONTRIBUTING.md → "Writing Component Docs"). Name it after the reader's task ("Variants", "With icons", "Loading state"), not a prop value, and give it 1–2 sentences of `parameters.docs.description.story` on when and why. `.storybook/docs/storyDocs.test.ts` enforces this on every page. Show related options side by side in one story, and move a do/don't from `src/docs/guidelines/<Name>.mdx` into the description of the example it applies to.

Tests: render, `axe` accessibility assertion, keyboard/pointer interaction, and state coverage (disabled/loading/error).

## Figma library

The Figma file at https://www.figma.com/design/V93jRQlhWfmp4UzH4ylguX mirrors the code: the token tiers as variables (a Primitives collection, plus a Theme collection with one mode per theme and `var(--rudi-*)` code syntax), text and effect styles, the components it covers (one page each, Elements through App Layout), the layout primitives (a Layouts section, one page each; the Cover primitive's page is `Cover (layout)` because `Cover` is the file cover, and their children are `Layout / Slot` placeholders from the Box page), and the brand logo (`Logo` page, rebuilt from `.storybook/brand/brand.ts`).

**Every change must keep Figma in sync, in the same task.** Before finishing, update the file for whatever the change touched:

- Token JSON → the matching variables and their per-theme mode values; a new theme → a new mode.
- `tokens/responsive.json` → the Breakpoint collection (modes Base/sm/md/lg/xl): the `space/*` steps, aliased to Theme `spacing/*`, plus `shell/compact` and `shell/docked`, which mirror the `RudiAppShell` media query. Breakpoint behavior is shown in a "Responsive" section on the AppShell, Center, Cluster, Grid, Sidebar and Switcher pages.
- A component that has a Figma page → its properties, variants, states, nested parts, bindings and description.
- A new component → a Figma page and component set for it, following the existing pages.
- The mark or brand colors in `brand.ts` → `Logo/Mark` and `Logo/Lockup`.

**Releases ship the file.** `src/docs/Figma.mdx` (Getting Started/Figma) links to `.storybook/public/figma/rudiment-ui-<version>.fig`, and `.storybook/docs/figmaFile.test.ts` fails unless that folder holds exactly one `.fig`, named for the `package.json` version. On a version bump, update the Cover's version stamp (`DESIGN SYSTEM · v…`), then have the user export the file (File → Save local copy; the Figma API can't) and replace the old `.fig`. Re-export the Cover frame to `.storybook/public/figma/cover.webp` too: the Figma page shows it, version stamp included.

**Every version is tagged and released on GitHub.** The `release` job in `.github/workflows/ci.yml` runs when `main` passes with an unreleased `package.json` version: it tags the commit `v<version>` and publishes a release with the npm tarball and the `.fig` attached, using the CHANGELOG entry as notes (`scripts/release-notes.mjs`). Pushing a version bump to `main` therefore releases it. Don't tag by hand. After a version bump lands, confirm the release exists with both assets. npm publishing is manual, from the released tarball (CONTRIBUTING.md → "Releasing").

Bugs where code and Figma disagree count too: fix the side that's wrong. Screenshot every Figma component you change. If a change has no Figma counterpart (tests, docs, build tooling), say so in the summary. There is no Code Connect: the team's plan doesn't include it.

## Documentation site

`../rudiment-docs` (separate repo, Next.js) is taking over from Storybook as the documentation site. This library is its source of truth.

**Every change must be reflected in the docs site.** It builds its reference from this repo's JSDoc, stories, guidelines, MDX, tokens and CHANGELOG, read at the release tag that matches its installed `rudiment-ui` version. So the work has two parts:

- **In the same task as the change:** document it fully here (JSDoc, a story, the guideline, the CHANGELOG entry), because that is what the site publishes. Then search `../rudiment-docs/content/site` and `../rudiment-docs/src` for hand-written text or code the change affects. Fix anything already wrong for the current release. In the summary, list what has to wait for the next release, including new MDX pages, which need an entry in `scripts/sync/config.mjs`.
- **After a release is tagged and on npm:** update the site by following `../rudiment-docs/README.md` → "Updating to a new library release". A release isn't finished until the site documents it.

`npm --prefix ../rudiment-docs run check:sync` reports whether the site matches the published release and what's waiting for the next one. Run it before you finish a library change.

Don't hand-edit `../rudiment-docs/content/generated/`. If a change has no docs impact (tests, build tooling), say so in the summary.

## Docs

- `src/stories/patterns/` — the Storybook **Patterns** recipes. Each recipe is one consumer-style file importing from `../../index`, and its story shows the whole file as the source (`?raw`, with the import rewritten to `'rudiment-ui'` by `recipeStory.tsx`). Recipes use only the public API; when one has to reach outside it, log the gap in `DEPARTURES.md`. `src/stories/**` is excluded from the type declarations and the library build. `patterns.test.tsx` covers their behavior. A recipe with its own stylesheet (the responsive spacing recipes) passes it to `recipeParameters` so the docs page shows the CSS too; those stylesheets scope their rules to a class so they don't leak into other stories. Viewport presets live in `.storybook/viewports.ts`, named by spacing breakpoint.

- `src/docs/*.mdx`, `src/docs/installation/`, `src/docs/ai/`, `src/docs/choosing/` — source for the documentation site, which reads them at the release tag. **Storybook does not load them**; its only MDX page is `.storybook/Welcome.mdx`. `.storybook/docs/mdxCompile.test.ts` compiles every file, and `docLinks.test.ts` fails on any `?path=` link to a page that doesn't exist. Keep the `?path=` links and the `<Meta>` and `<Canvas>` syntax: the site's sync converts them. A page's `?path=` id comes from its `<Meta>` title. An old or linked page id also needs an entry in the redirect list in `.storybook/manager-head.html`, which `docsRedirect.test.ts` checks.
- Storybook (https://storybook.rudimentui.com) is the workbench and hosts the examples the docs site embeds, so story ids and `autodocs` tags must not disappear. Component, layout, typography, and pattern docs pages (template: `.storybook/docs/AutodocsPage.tsx`) show the summary, a docs site link, the first story, and its controls. The sidebar order lives in `storySort` in `.storybook/preview.tsx`: Welcome, Components (by category), Layouts, Typography, and Patterns.
- Component-level do/don't guidance lives in `src/docs/guidelines/<Name>.mdx` (body only, no heading). The docs site shows each file on its component's page. When you add a component, add its file. Components that share a section are mapped in `.storybook/docs/guidelineKeys.ts`, and `guidelineKeys.test.ts` fails if a component story has no file.
- Vitrea is the app that stress-tests the library (separate repo, live demo at https://vitrea-rudiment.netlify.app).
- `DEPARTURES.md` — a gap analysis cataloguing every place real screens had to reach outside the components (inline styles, raw HTML, missing primitives), from the former Storybook example pages and from Vitrea. Read it before designing new component APIs; it is the current backlog signal.

Update `CHANGELOG.md` (Keep a Changelog format) for user-facing changes.
