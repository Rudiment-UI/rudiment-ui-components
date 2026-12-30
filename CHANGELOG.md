# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.20.1] - 2026-12-29

### Fixed

- A toast no longer blocks clicks on the rest of the page while it appears or leaves, including when it dismisses itself. The library no longer uses the View Transitions API for toasts, because a view transition captures the whole document. A new toast still slides in, unless the user prefers reduced motion. For now, a closed toast disappears at once, and the remaining toasts move into place without sliding. If your CSS targets `view-transition-class: rudi-toast`, remove those rules, because they no longer match anything.
- Closing one of several toasts from the keyboard no longer drops focus to the page. Focus moves to another toast, and timers resume once focus leaves the toasts. With a mouse or touch, focus returns to where it was before. This broke in 0.20.0.
- Pressing a button twice to close a `RudiDrawer`, such as **Save**, no longer runs its action twice. While the drawer slides out, it ignores further clicks, Enter and Space. As before, focus returns to the trigger once the drawer has gone.
- For people who prefer reduced motion (`prefers-reduced-motion`), the `RudiSwitch` thumb, `RudiProgressBar` and `RudiCircularProgress` now change without animating. In `RudiKanbanBoard`, cards no longer slide into place, the dragged copy has no transition or drop animation, and keyboard drags scroll instantly. A loading `RudiButton` shows a spinner that fades instead of turning.
- The `pulse` halo on `RudiDot` now pulses twice and stops, instead of repeating for as long as the dot is shown. It pulses again each time the dot mounts. If you use it to show that something is still live, keep a text label that says so.
- A press on an icon is no longer lost when the component re-renders as the press begins. To fix this, the `svg` inside `RudiIcon` no longer takes pointer events, so a press's target is the `.rudi-icon` element around it. If a test clicks the `svg`, click `.rudi-icon` or the control around it instead.

## [0.20.0] - 2026-12-27

### Added

- An import path for every component, layout, typography component, and hook: `import { RudiButton } from 'rudiment-ui/button'`. The path is the name without `Rudi`, in kebab case, and it includes the component's parts, functions, and types. In a Next.js Server Component built with Turbopack, a page with one Button now downloads 166 kB of JavaScript instead of 429 kB, framework included.
- A stylesheet for every path: `rudiment-ui/styles/button`. It holds the component's styles, the styles of the components it renders inside, and only the tokens they use, in all eight themes. Button's is 3.8 kB gzipped. The full stylesheet is 44.9 kB. You can load several in any order, or beside `rudiment-ui/styles`, and nothing looks different.
- `rudiment-ui/styles/tokens`: the primitive and semantic tokens, for your own CSS in an app that loads separate stylesheets.
- `Key`, `Selection` and `SortDescriptor`, the types that `RudiSelect`, `RudiTabs` and `RudiTable` callbacks use. You no longer need to import them from React Aria.
- `externalLabel` on `RudiLink`: the hidden text that says an external link opens in a new tab. It defaults to `'opens in a new tab'`.

`rudiment-ui` and `rudiment-ui/styles` keep working as before. The npm package grows from 372 kB to 544 kB to hold the new files. Your app downloads only the ones it imports.

### Fixed

- Types under TypeScript's `node16` and `nodenext` module resolution. Every component's props were silently `any`, because the type files imported each other without a file extension.
- Windows contrast themes (`forced-colors`): states and shapes drawn only with a fill, a shadow or a transparent border no longer disappear. This covers:
  - Selected, checked and mixed states in switches, checkboxes, radio buttons, toggle buttons, tabs, menus, selects, combo boxes, calendars and tables, with or without checkboxes, plus the current page in navigation items, link lists and pagination.
  - The focused date segment, today, and the option under the mouse or the arrow keys.
  - Progress bars, circular progress, stacked bars, steppers, dots, badges, avatars, dividers, and chart text, axes and lines.
  - The edges of cards, dialogs, drawers, tooltips, kanban columns, inverted boxes, inline empty states and image placeholders.
  - Invalid fields get a thicker border. Disabled controls use the system's disabled color at full strength.
- `RudiLinkListItem`: a disabled link no longer shows its title, description, and end content in the color of a working link in Windows contrast themes.
- `RudiRating` fills its full and half stars. They were meant to be solid, but showed as outlines that differed from the empty stars only by color.
- `RudiKanbanBoard` announces where the card is while you move it within a column, and where it lands. Before, it always announced the position the card started in. It also says "Picked up", with the starting position, which the next message used to cut off.
- `RudiButton` and `RudiIconButton` keep keyboard focus while `isLoading`, and ignore presses. They used to be disabled, so focus was lost and the next key press after loading did nothing. They now set `aria-disabled` and `aria-busy` instead of `disabled`, unless `isDisabled` is set too.
- `RudiDatePicker` and `RudiDateRangePicker`: each part of the date you can press is at least 24 by 24 px. The field keeps its height. A new token, `--rudi-component-date-picker-segment-min-target`, sets the size.
- An `external` `RudiLink` tells screen reader users that it opens in a new tab. Its name now ends with "(opens in a new tab)". If you name it with `aria-label`, that text becomes its description instead. Translate the text with the new `externalLabel` prop. Tests that find an external link by its exact name need the new name.
- `RudiComboBox`, `RudiSelect` and `RudiSearchSelect`: the list stays inside the page when the field reaches the page's edges. With `react-aria-components` 1.23, which new installs get, a `RudiComboBox` in that position closed as soon as it opened.
- `RudiTooltipTrigger`, and the tooltips of a collapsed `RudiNavItem`: in Firefox, the tooltip now opens on the first Tab after a click. It used to stay closed until the next time the trigger got focus.
- An open `RudiMenu` has a name in Chromium. It was meant to take its trigger's name, but Chromium drops that name while the menu is open.
- `RudiKanbanBoard`: Orca now speaks the "Picked up" message. The instructions on each card also say to turn on the screen reader's focus mode if the arrow keys read the page instead of moving the card.
- Orca reads a toast's text once instead of four times. The toast's outer element is now a `group` instead of an `alertdialog`. Its content is still an `alert`. Tests that find a toast by the `alertdialog` role need `group`.
- The hidden data table in `RudiLineChart`, `RudiBarChart` and `RudiDonutChart` no longer adds empty scroll to the page.
- `RudiCard` no longer cuts off focus rings at its edge. It stops clipping its content while the keyboard is inside, and keeps its size.
- `RudiInput` with `start`, `end` or a reveal button shows one focus ring instead of two.
- `RudiSegmentedControl` wraps onto more lines when its segments don't fit.
- `useChartTheme`: the `info` tone, which a `RudiLineChart` reference line can use, read a token that doesn't exist and was always the same blue. It now follows `--rudi-component-dot-info-color`.
- `llms.txt` and `llms-full.txt` listed three tokens that don't exist.
- Docs: the last step of the Next.js guide kept neither the stylesheets nor `Providers`. Story samples now declare every name they use.

## [0.19.0] - 2026-12-24

### Added

- `RudiAccordion` and `RudiAccordionItem`: sections that open and close, each with a button inside a real heading. `headingLevel` sets the level.
  - Any number of sections can be open. `expansionMode="single"` closes the open one when another opens, and keeps the header you pressed in view.
  - Use `defaultExpandedKeys`, or control the open sections with `expandedKeys` and `onExpandedChange`. All three use plain arrays of `id`s.
  - Closed content stays in the page, so fields keep their values and are submitted. A link on the same page to an `id` inside a closed section opens the section only in browsers that support `hidden="until-found"`. A link from another page, or opening the address directly, may leave it closed.
  - If the app closes a section that holds focus, focus moves to its header.
- `RudiSlider`: chooses a number, or a range when `value` or `defaultValue` is a `[low, high]` pair. It works by dragging, pressing the track, or using the keyboard.
  - The value always shows as text. `formatOptions` or `formatValue` formats it on screen and for assistive technology.
  - `thumbLabels` names the two thumbs of a range.
  - `onChangeEnd` runs once with the final value, when a drag or track press ends, a key is pressed, or assistive technology changes the value. A form reset calls `onChange`, not `onChangeEnd`.
  - In a right-to-left language, wrap the app in React Aria's `I18nProvider`. `dir` alone doesn't mirror the slider.
- 42 design tokens: `--rudi-component-accordion-*` and `--rudi-component-slider-*`.

### Changed

- A `RudiForm` error with a `fieldId` now opens every closed `RudiAccordion` section around the field, then moves focus to it.
- `rudiment-ui/styles` is 56% smaller with gzip, with the two new components included: 43.3 kB instead of 99.3 kB, and 423 kB instead of 973 kB before compression. With Brotli the download is slightly larger (27.9 kB instead of 27.1 kB), but the browser still has less than half as much CSS to parse. Tokens with the same value in every theme are now declared once, in a rule that lists every theme's selector, instead of once per theme. Every token keeps its name, value, and specificity, so themes, nested `data-theme`, and your overrides work as before.
- The size budget for all library JS rises from 81 kB to 84.5 kB gzipped, to fit the two new components. The budget for the stylesheet drops from 103 kB to 45 kB. The per-import budgets don't change, and an app that doesn't import the new components doesn't download their JavaScript.

## [0.18.0] - 2026-12-22

### Added

- Three docs pages for choosing between similar components, starting from native HTML: "Dialog, drawer or popover", "Select, combobox or radios" and "Tooltip or toggletip". Each gives a short answer, what the native element or attribute does, where it falls short, which Rudiment component closes the gap, and when to use none of them. They describe expected behavior from the HTML specification, the WAI-ARIA Authoring Practices, React Aria's source and Chromium's accessibility tree, and say that it hasn't been confirmed with a screen reader yet. The Introduction and the Dialog, Drawer, Popover, Select, ComboBox, SearchSelect, RadioGroup and Tooltip guidelines link to them. Their source is in `src/docs/choosing/`, and the docs site publishes them when it updates to this release.
- An [All of Rudiment](https://rudimentui.com/docs/all-of-rudiment) docs page: everything you need to use Rudiment UI in 15 rules, from the one stylesheet import to `onPress`, value `onChange`, the required `label`, where token overrides take effect, and `data-theme`. The Introduction links to it.
- `RudiSelect` and `RudiComboBox` accept a fixed list of `RudiOption` elements as children, with no `items`. This already worked at runtime, but TypeScript rejected it. `items` is now optional, and `children` takes static options or, as before, a function that renders each item, which needs `items`. Typing in a `RudiComboBox` filters static options too.

  ```tsx
  <RudiSelect label="Size" defaultSelectedKey="m">
    <RudiOption key="s">Small</RudiOption>
    <RudiOption key="m">Medium</RudiOption>
  </RudiSelect>
  ```

  - In a Next.js app, write the static options in a `'use client'` file. In a Server Component they fail the build with `Unknown element <[object Object]> in collection`.
  - Existing code that renders either component, or passes its props through a wrapper, still compiles. Code that reads the two props from `RudiSelectProps` or `RudiComboBoxProps` might not. `items` can now be `undefined`, so iterating over it without a check is an error in strict mode (TS2488). `children` might not be a function, so calling it without narrowing the type is an error (TS2349).

- `requiredLabel` on `RudiSearchSelect`, as on `RudiSelect`: the word added, visually hidden and in parentheses, to the name of a required field. It defaults to `'required'`. Translate it with the rest of the UI.
- `isRequired` on `RudiRadioGroup`: sets `aria-required` on the group and adds an asterisk to a visible label. It doesn't select an option, show an error, or block native form submission. A new token, `--rudi-component-radio-group-required-color`, colors the asterisk. It defaults to `--rudi-component-input-required-color`.
- A `RudiPopover` example, "Explaining a field with a toggletip": an icon button that opens one line of help. It's built from `RudiIconButton` and `RudiPopover`. There's no toggletip component.
- A project rule for coding agents, in the README and on the LLMs.txt docs page. Added once to `AGENTS.md` or `CLAUDE.md`, it tells an agent to look up Rudiment UI for every interface change, use the project's theme, and report what the library can't express. It replaces a shorter rule that only pointed to `llms.txt`.

### Changed

- The documentation moved from Storybook to [rudimentui.com](https://rudimentui.com), which builds it from this repository at each release. [Storybook](https://storybook.rudimentui.com) keeps the live examples, controls, themes and accessibility checks, and links to the matching page on the docs site.
  - Links to the old Storybook guide and overview pages redirect to the docs site. The Guidelines page redirects to the components index, because each component's guidelines are on its own page there. The Vitrea page redirects to Projects.
  - `llms.txt`, `llms-full.txt` and `components.json` at the Storybook address redirect to the same files on the docs site. The copies in the npm package don't move.
  - Component, layout, typography and pattern pages in Storybook keep their addresses. Each now shows a summary, a link to its docs site page and the first example, plus the props table on all but the pattern pages. The other examples are in the sidebar. The guidelines and component tokens are on the docs site.
  - The package's `homepage` is now the docs site instead of the GitHub README.
- The guidelines for `RudiRadioGroup`, `RudiSelect`, `RudiComboBox` and `RudiSearchSelect` now agree on which one to use for a number of options. Before, the Select guideline started at three options and the RadioGroup guideline allowed up to seven.

  | Options | Use |
  | --- | --- |
  | Two to five | `RudiRadioGroup`. In a toolbar or filter bar with no room to list them, `RudiSelect`. |
  | Six or seven | `RudiRadioGroup` when people need to compare the options and the form has room. `RudiSelect` when space is tight. |
  | More than seven | `RudiSelect` |
  | About 10 or more | `RudiComboBox` or `RudiSearchSelect`, so people can search the list. |

- The Popover guideline allows short help text in a `RudiPopover` when it's a toggletip: an icon button the user activates, which opens one line of explanation. Before, it ruled out short help text. To describe a control on hover and focus, still use `RudiTooltip`.

### Removed

- Storybook's full-text search, including its `/` shortcut and **Search** toolbar button. The sidebar search still finds components and stories by name.
- Storybook's Guidelines page, which collected every component's guidelines, and its Vitrea case study page. The [Vitrea demo](https://vitrea-rudiment.netlify.app) is still live.

### Fixed

- A required `RudiRadioGroup` exposed no required state to assistive technology, because the group had no `isRequired` prop. Its `labelHidden` docs also said a required group was still announced as required. With the new `isRequired`, the group gets `aria-required`, and the `labelHidden` docs now say that only the asterisk is hidden.
- The Theming page and the README described the `:root` override caveat too broadly. A `:root` override loaded after `rudiment-ui/styles` wins in every theme set on `<html>`. It loses only inside an element below `<html>` that sets its own `data-theme`, or when it loads before the library. Both pages now say so and show `:root, [data-theme]` for nested themes. `llms.txt` and the MCP server's token text say the same and point overlay tokens to `className` except for the dialog and drawer backdrops.
- The README no longer tells you to prefer semantic token overrides. It matches `llms.txt`: override component tokens to restyle one component and semantic `--rudi-color-*` tokens to rebrand everything. Its rebrand example now sets `--rudi-color-text-on-brand`, because the dark themes switch it to a dark color.
- The README said `useChartTheme` reads tokens only from `<html>`. It reads them from the element you pass it a ref to, which the built-in charts do.
- The Introduction, the README and `llms.txt` said "`onPress`, not `onClick`". `RudiButton` and `RudiIconButton` also accept `onClick`, which React Aria keeps for compatibility. All three now say to prefer `onPress`.
- The Performance page's stylesheet size is remeasured at 99.3 kB gzipped, and the whole-package import at 345.6 kB.
- The README listed four MCP server tools. It now lists all five, including `get_tokens`.
- The README's first component example uses the named spacing step `space="content"` instead of a fixed length.
- The README's layout section said spacing props take only CSS lengths, and its example used `"2rem"`, `"1.5rem"` and `"1rem"`. It now lists the named steps and the fixed scale, and the example uses `space="section"`, `"group"` and `"group"`.
- The `RudiButton` and `RudiIconButton` descriptions said "`onPress`, not `onClick`". They now say to prefer `onPress` and that `onClick` also works, as React Aria's compatibility alias. `llms-full.txt` and `components.json` carry the new wording.
- `RudiSelect` now tells screen readers when a field with a visible label is required or invalid. Before, the asterisk was hidden from assistive tech and nothing else carried the required state.
  - A required select with a visible label gets visually hidden "(required)" text in its label (worded by `requiredLabel`, which used to apply only with `labelHidden`). The trigger is a button, which can't carry `aria-required`. The accessible name now ends in "(required)": `<RudiSelect label="Shirt size" isRequired>` is named "Select an option Shirt size (required)", not "Select an option Shirt size", and the open list is named "Shirt size (required)". Tests that query a required select by its exact name, or by a regex anchored to the end such as `{ name: /Shirt size$/ }`, need updating. Substring queries and regexes without an end anchor, such as `{ name: /Shirt size/ }`, still match. Selects with `labelHidden` already had the suffix and don't change. Because of this name change, the fix ships in a minor version, not a patch.
  - The trigger sets `aria-invalid="true"` while `errorMessage` is shown, as `RudiComboBox` does. The error text is still its description.
- `RudiSearchSelect` now tells screen readers when a field is required or invalid. Before, the asterisk was hidden from assistive tech, nothing else carried the required state, and the trigger reported `aria-invalid="false"` while an error showed.
  - A required field gets visually hidden "(required)" text in its label, visible or hidden, worded by the new `requiredLabel`. The accessible name now ends in "(required)": `<RudiSearchSelect label="Country" isRequired>` is named "Select an option Country (required)", not "Select an option Country", with either label style. Tests that query a required field by its exact name, or by a regex anchored to the end such as `{ name: /Country$/ }`, need updating. Substring queries and regexes without an end anchor, such as `{ name: /Country/ }`, still match. Like the `RudiSelect` change, this ships in a minor version, not a patch.
  - The trigger sets `aria-invalid="true"` while `errorMessage` is shown, and leaves the attribute off otherwise. The error text is still its description.
  - The open list was named "Suggestions *" in Chromium with a visible label and "Suggestions" with `labelHidden`, so the field's name was lost. It's now "Suggestions Country (required)" with either label style, from a hidden copy of the label inside the popover.
- The open list of `RudiSelect` and `RudiComboBox` is named after the field without the asterisk, in Chromium too. While a required `RudiSelect` was open, Chromium named its list "Favorite color *": the page behind the list is inert, and Chromium read the label's hidden asterisk and dropped the hidden "(required)". The list is now named from a hidden copy of the label inside the popover, so it's "Favorite color (required)" with a visible or hidden label. `RudiComboBox` hides its label while the list is open, which made Chromium name the open combobox "Pickup clinic *" and its list "Suggestions Pickup clinic *". The asterisk is now drawn in CSS with empty alt text, so they're "Pickup clinic" and "Suggestions Pickup clinic". It looks the same as before.

## [0.17.0] - 2026-12-17

### Added

- `popoverClassName` on `RudiSelect`, `RudiComboBox`, `RudiSearchSelect`, `RudiMenu`, `RudiDatePicker` and `RudiDateRangePicker` styles the list in one part of a page. The list renders in `<body>`, so tokens set on a wrapper or on `className` don't reach it. Set the list's tokens on this class instead, in a stylesheet loaded after `rudiment-ui/styles`:

  ```css
  .settings-list {
    --rudi-component-select-popover-bg: #f4f4f5;
    --rudi-component-select-popover-radius: 0;
  }
  ```

  The class is merged onto the popover and stays on it until the list unmounts, through its closing animation. A submenu doesn't inherit it: give the submenu's `RudiMenu` its own.
- Two `RudiSelect` tokens: `--rudi-component-select-popover-max-height` (`16rem`) and `--rudi-component-select-popover-shadow`, which follows the menu popover shadow. `--rudi-component-combo-box-popover-max-height` now points to the Select token, so overriding the Select one caps both lists.
- The agent docs name the tokens that style each component, so a coding agent can restyle a component through its tokens instead of guessing names or overriding `.rudi-*` classes. The names come from `tokens/components.json` at build time.
  - `llms-full.txt` adds one line under each component, such as `Tokens (--rudi-component-button-*): gap, font-weight, radius, …`. The build fails if these lines add more than 30,000 bytes.
  - Each component in `components.json` has a `tokens` array of `{ name, default, themes }`, where `default` is the value as written in `tokens.css` and `themes` lists the themes where the token resolves to a different value. `tokenPrefixes` lists the token groups it reads.
  - The MCP server's `get_component` ends with a token table, and a new `get_tokens` tool takes a `component`, a `query` (such as `"dialog width"`), or both, and returns at most 60 rows.
  - `llms.txt` says to restyle one component through its own tokens, set on its `className` or a wrapper, and to set `--rudi-color-text-on-brand` whenever you change `--rudi-color-brand-primary`. For a part that renders in `<body>`, it points to `popoverClassName` for the select, menu and date picker lists, and to `:root, [data-theme]` for dialogs, popovers and toasts. The MCP token headers say the same.

  | File | Before | After |
  | --- | --- | --- |
  | `llms-full.txt` | 227,860 bytes | 236,368 bytes (+8,508) |
  | `components.json` | 430,390 bytes | 739,473 bytes (+309,083) |
  | `llms.txt` | 19,905 bytes | 20,775 bytes (+870) |

  In `llms-full.txt`, the token lines add 21,696 bytes and the shorter `useLoadingButton` signature (see Fixed) saves 16,807. The other 3,619 bytes are prose.

### Changed

- Rudiment UI supports React 18. The `react` and `react-dom` peer range is now `^18.2.0 || ^19.0.0`, up from `^19.0.0`, so npm no longer reports a peer conflict in a React 18 app. In TypeScript, you need `@types/react` 18.2.6 or later, the first version that exports `JSX` from `react/jsx-runtime`. Use 18.3 if you can: with `skipLibCheck: false`, some third-party types in the dependency tree fail on 18.2. A CI job runs the type check and every test on React 18, so a change that needs React 19 fails before it ships.
- A `RudiSelect` list with more than about seven options now scrolls at 16rem (256px), the new `--rudi-component-select-popover-max-height`. Before, it grew to the height of the viewport. To keep a taller list, override the token.
- The size budget for all library JS rises from 80 kB to 81 kB gzipped, to fit `popoverClassName` and the popover, menu, and tooltip fixes in this release. The per-import budgets don't change.

  | Check | Before | After |
  | --- | --- | --- |
  | Library JS, all modules (budget) | 80 kB | 81 kB |
  | Library JS, all modules (measured) | 79.45 kB | 80.05 kB |
  | `import *` (everything) | 345.15 kB | 345.36 kB |

### Fixed

- `useLoadingButton` compiles against `@types/react` 18. Its `buttonProps` is now typed `ButtonHTMLAttributes<HTMLButtonElement>`, from your own React types.
- `RudiTooltipTrigger` keeps a `ref` you put on its trigger. Before, the tooltip replaced it, so it stayed `null`. The trigger no longer has to accept a ref, so a function component without `forwardRef` works as a trigger, and React 18 no longer logs "Function components cannot be given refs". It still has to pass `aria-describedby` on to its focusable element.
- `RudiTooltipTrigger` keeps an `aria-describedby` you set on its trigger, such as the id of a hint or an error message, and adds the tooltip's id after it. Before, the tooltip replaced it while open and removed it while closed, so screen readers lost that description (WCAG 1.3.1, 4.1.2).
- Overriding `--rudi-component-combo-box-popover-max-height` or `--rudi-component-search-select-popover-max-height` had no effect. React Aria writes the room left in the viewport into the popover's inline `max-height`, which beat the token. The list now stops at the token or the viewport, whichever is smaller. The `RudiSearchSelect` list was 448px tall instead of its 20rem (320px).
- The `RudiSelect` popover kept the light shadow in the dark themes. It now changes with the theme, as the ComboBox and SearchSelect popovers do.
- A `data-theme` on a wrapper now reaches the `RudiSearchSelect`, `RudiMenu` (submenus included), `RudiDatePicker` and `RudiDateRangePicker` popovers, in the field's font, as it already did for `RudiSelect` and `RudiComboBox`. `RudiDialog`, `RudiDrawer` and `RudiPopover` still need the theme on `<html>`.
- In a long `RudiComboBox` list, keyboard focus could move to an option that wasn't visible. The list now scrolls to keep it in view.
- A `RudiMenu` taller than its popover was clipped with no scrolling, so items past the edge couldn't be reached by keyboard or mouse. The items now scroll, and a `header` stays in place above them (WCAG 2.4.11, 1.4.10).
- `RudiSelect` options show a keyboard focus ring, drawn inside the option so the edge of the scrolling list doesn't clip it. Before, focus showed only as a background color, and not at all on the selected option.

## [0.16.0] - 2026-12-14

### Added

- A **Getting Started/Roadmap** docs page: ideas under consideration, such as using Baseline web platform features in place of some React Aria and custom JavaScript, and the browsers Rudiment targets. Nothing on it is a commitment.

### Changed

- The lists of `RudiSelect` and `RudiComboBox` are no longer cut off by a container that scrolls or clips, such as a short `RudiTable` or a dialog body. They now render in a portal at the end of `<body>`, like `RudiSearchSelect` and `RudiMenu`. A list inside a wrapper with its own `data-theme` keeps that theme and its typeface. **If you style the list through an ancestor**, such as `.my-form .rudi-select__popover`, that selector no longer matches. Use the list's own classes instead, or override the tokens. A token override on a wrapper no longer reaches the list either.

### Fixed

- `RudiTooltipTrigger` works in a Next.js Server Component under `next dev`. Before, the page crashed with "Element type is invalid", although the production build worked.
- `RudiTooltipTrigger` opens on keyboard focus. Before, the tooltip opened only on hover, so keyboard users never saw it or heard its description. Focus opens it immediately, without `delay`, and it stays open until focus leaves, `Escape`, or a press on the trigger (WCAG 1.4.13). Only one tooltip is open at a time, so opening another also closes it.
- `RudiTooltip` stays open while the pointer moves onto it, including diagonally from the far end of a wide trigger when the pointer leaves by the edge that faces the tooltip, and while the pointer rests there (WCAG 1.4.13). Before, it closed in the gap between them. Clicks on the tooltip still go to whatever is underneath, so in a selectable `RudiTable` a click selects the row under the pointer, not the row the tooltip belongs to.
- Pressing a `RudiTooltipTrigger` trigger with the pointer, `Enter`, or `Space` closes its tooltip, or stops it from opening if `delay` hasn't passed. It opens again the next time the trigger is hovered or focused.
- The label tooltip on a `RudiNavItem` in a sidebar rail behaves like `RudiTooltip`. Clicks on it go to whatever is underneath, where before it blocked that part of the page. When keyboard focus opens it, it stays open while the pointer passes over the item or you press a key such as `Ctrl` or `Shift`. It closes when focus leaves, or you press `Escape` or the item. When the sidebar scrolls, a tooltip opened by focus moves with its item, and one opened by hover closes. Before, tabbing to an item out of view scrolled the sidebar and closed the tooltip at once, so the item showed only its icon. It also stays open on a diagonal move from the item onto the tooltip, and doesn't come back by itself when the sidebar expands and collapses again.
- `RudiDialogFooter` and `RudiDrawerFooter` stay fixed below the scrolling body when a Next.js Server Component passes them to a client component that renders the `RudiDialog` or `RudiDrawer`. Before, they scrolled away with the body, in development and production.
- A `RudiDialog` or `RudiDrawer` that is already open when the server-rendered page loads no longer logs "A dialog must have a title for accessibility" and keeps its `title` as its accessible name.
- `RudiSelect` returns focus to its trigger when the list closes. Before, choosing an option or pressing `Escape` left focus on the page body, so the next `Tab` started from the top of the page. Pressing `Tab` while the list is open now keeps focus in the list instead of dropping it to the page body.
- Closing a `RudiDialog` or `RudiDrawer` that `onSelectionChange` of a `RudiSelect` opened returns focus to the select's trigger. Before, focus dropped to the page body (WCAG 2.4.3).
- Closing a `RudiDialog` or `RudiDrawer` that `onSelectionChange` of a `RudiComboBox` opened returns focus to the input. Before, focus dropped to the page body (WCAG 2.4.3). The list stays closed when focus returns, also with `menuTrigger="focus"`.
- In a selectable `RudiTable`, choosing a `RudiSelect` option with `Enter` chooses the option. Before, it selected the table row and left the value unchanged.
- The option text of `RudiSelect` and `RudiComboBox` uses the field's text color instead of inheriting the page's. Before, it stayed black on a dark list when the page didn't set its own text color.
- A `RudiSelect` list that is taller than the viewport scrolls. Before, the options past the edge couldn't be reached with the pointer.
- **The active option in a `RudiComboBox` or `RudiSearchSelect` list** has a focus ring when you move through the list with the keyboard. Before, only a background color marked it, at 1.04:1 to 1.36:1 against the list, and forced-colors mode didn't show it. The ring is at least 3.07:1 against the list in every theme and shows in forced-colors mode (WCAG 1.4.11 and 2.4.7).
- **`RudiMenu` items** have a focus ring when you move through the menu with the keyboard. Before, only a faint background marked the focused item, and forced-colors mode didn't show it. To change the ring color, set `--rudi-component-menu-item-focus-outline-color`.
- **Subtle text in Soft Dark menus and lists**, such as a shortcut in a `RudiMenu` item or a code in a `RudiSearchSelect` option, meets the 4.5:1 minimum while its item is active or hovered (4.64:1, up from 4.22:1).
- **Subtle text on a hovered `RudiTable` row in the dark themes** meets the 4.5:1 minimum in WCAG 1.4.3. The hover background is slightly darker, which raises the text from between 4.11:1 and 4.22:1 to between 4.58:1 and 4.65:1. It uses a new primitive, `--rudi-color-neutral-750`.
- **Striped `RudiTable` rows** show the hover and selected backgrounds. Before, the stripe hid both on every even row, in all themes.
- **Sizes without a CSS reset:** `RudiTextarea` no longer overflows its container (by 6px in the compressed themes, 26px in the default and soft themes, and 38px in the roomy themes). `RudiDialog` and `RudiDrawer` had the same cause: a tall dialog ran past the top and bottom of the viewport, and a drawer was taller than it. Both are now the size their tokens set, so in an app without a reset a medium dialog in the default theme is 512px wide instead of 560px, and a medium drawer 448px instead of 496px. Apps that set `box-sizing: border-box` globally, as Tailwind does, see no change.
- **Cut-off focus rings:** the ring on a full-width field in a `RudiDialog` or `RudiDrawer` shows on all sides, and so does the ring on the search field in a `RudiSearchSelect` in Compressed and Compressed Dark. The `RudiSearchSelect` ring is now drawn inside the search field in every theme.
- **Cut-off focus rings in `RudiPopover`:** the ring on a full-width field shows on all sides with `padding="sm"` and `padding="md"` in Compressed and Compressed Dark. Nothing in the panel moves. With `padding="none"`, the panel still cuts off a ring at its edge in every theme, so leave at least 4px around fields and buttons.
- **Form control borders in Compressed and Compressed Dark:** `RudiInput`, `RudiSelect`, `RudiSearchSelect`, `RudiComboBox`, `RudiCheckbox`, `RudiRadio`, and the selection checkbox in `RudiTable` have a visible border again. Both themes made it transparent on a fill that matches the page, so an empty field had no edge and an invalid one had no red border. `RudiTextarea` had a 1.26:1 hairline in Compressed. All of them now use `--rudi-color-border-control` (4.74:1 against the page in Compressed, 3.78:1 in Compressed Dark), which meets the 3:1 minimum in WCAG 1.4.11. Error and selected borders use the same tokens as the other themes. Sizes don't change.
- **Checkbox shape in Soft and Soft Dark:** `RudiCheckbox` and the selection checkbox in `RudiTable` are rounded squares. Before, their corner radius was so large that they were circles and an unchecked one looked like a radio button. Both now use a 4px radius (`--rudi-component-checkbox-control-radius`).
- **Table selection checkboxes in Soft Dark:** an unselected checkbox in a `RudiTable` row stays visible while you hover over the row. Its border is now 4.22:1 against the hovered row and the checkbox fill, up from 2.36:1, which meets WCAG 1.4.11.
- `RudiTabPanel` supports a changing `id`, for example when one panel follows the current route. Before, the panel element kept its first `id`, so after a tab change the selected tab's `aria-controls` named an element that didn't exist. The panel's content now remounts when the `id` changes, so focus and unsaved input inside the panel are lost. Panels with a fixed `id` behave as before.
- The **Link tabs** example on the Tabs page and the **Landmark elements** example on the Cover page now show valid markup. Link tabs render their routed content in a `RudiTabPanel`, and the cover around a `main` is a plain `div`.
- The **Theming** docs page: the steps for adding a theme now build (the old config was missing a token source and the `rudi` prefix), and overriding tokens from an installed package comes first. It also covers overrides under `data-theme="auto"`.
- The **Accessibility** docs page: it no longer describes a focus style that no built-in theme has, and it names the token pairs that meet contrast minimums and those that don't. It also corrects the keys for `RudiNavItem` links (`Enter` only) and for dropping a Kanban card, adds `RudiComboBox`, and lists the labels that are fixed in English. The page said that an accessibility violation in a story fails the build, but story audits only warned. They now fail it. The page also says what those audits cover: each story's first render, in the default theme.

## [0.15.0] - 2026-12-08

### Added

- Each version is now tagged and published as a [GitHub release](https://github.com/Rudiment-UI/rudiment-ui-components/releases), with the npm package and the Figma library as downloads.
- `rudiment-ui/cn`, an entry holding only the `cn` helper, so a Next.js Server Component can call it. `cn` is still exported from `rudiment-ui` for client code.
- A **Getting Started/Guides/Tailwind CSS** docs page: the cascade layer setup that lets utilities override components, Rudiment tokens as Tailwind utilities, and how `cn` treats custom `text-*` classes.
- `RudiKanbanCard` takes `onPress` to open the card. The whole card becomes a button, separate from the drag handle and from any controls inside it. Token: `--rudi-component-kanban-card-hover-border`.
- `RudiKanbanBoard` takes `renderColumnHeader` to replace a column's heading and count, and `columnsEnd` for content after the last column, such as a "New column" button. `RudiKanbanColumn` takes `renderColumnHeader` too.
- `RudiKanbanCard` takes `handleVisibility="focus"`: the whole card drags with a mouse or pen, and the drag handle shows only on keyboard focus. Touch screens always show it, so a swipe still scrolls the board.
- `RudiEmptyState` takes `variant="inline"`: a compact message on a filled background whose title is text, not a heading. Tokens: `--rudi-component-empty-state-inline-{bg,radius,padding-x,padding-y,gap,icon-size}`.
- `useChartTheme` takes an optional ref to read chart colors from that element instead of `<html>`.
- A **Patterns/Responsive Tabs** recipe: tabs that become a select on small screens.
- `RudiPopoverTrigger` and `RudiPopover` (Components/Overlays): a floating panel for interactive content, opened by pressing a `RudiButton` or `RudiIconButton`. Controlled or uncontrolled open state (`isOpen`, `defaultOpen`, `onOpenChange`), `placement`, `offset`, `padding`, `width`, a required `title` or `aria-label`, and `close` passed to a children function. Focus moves in on open and returns on close, Escape and an outside press close it, it flips at viewport edges, and tall content scrolls. It does not open on hover.
- `action` option on `rudiToast` (`success`, `info`, `warning`, `error` and `add`): a button (`onPress`) or a link (`href`, routed client-side under `RudiRouterProvider`). Pressing it runs `onPress`, then closes the toast. A toast with an action stays until closed unless `timeout` is set. The `RudiToastAction` type is exported and rejects an action with neither `onPress` nor `href`.
- `header` prop on `RudiMenu`: non-interactive content such as a name and email, shown above the list outside `role="menu"` and linked to the menu with `aria-describedby`.
- `icon` (an Iconify name, shown above the title) and `headerActions` (beside the close button) props on `RudiDialog`.
- Component tokens `component.popover.*`, `component.menu.header-*`, `component.dialog.icon-*`, `component.dialog.header-actions-gap` and `component.toast.action-*`.
- `RudiRadioGroup` takes `variant="card"`. Each `RudiRadio` becomes a bordered, fully clickable row whose border and fill show the selection, with the radio control still visible. It works vertically and horizontally (equal widths), with rich children such as an icon, a title and supporting text, and in the error and disabled states.
- `RudiSegmentedControl` and `RudiSegment` (Components/Forms), for choosing exactly one option from a short set such as `1D 1W 1M 1Y`. It is a radio group, so one Tab stop and arrow keys move the selection. It has `size` (`sm`, `md`), `fullWidth`, `labelHidden` (default `false`), `isDisabled` on the control and on each segment, and an optional `icon` per segment; an icon-only segment takes `aria-label`. The selected segment is a solid fill, in light and dark themes and in forced-colors mode. Use `RudiTabs` to switch between sections of a page.
- `RudiCheckbox` and `RudiCheckboxGroup` take `variant="chip"`: a pill that changes fill and border and shows a check when selected, with the space for the check always reserved so nothing moves on toggle. In a group the chips wrap in a row. Indeterminate, invalid and disabled states are supported.
- `RudiButton` and `RudiIconButton` take `isSelected`, which sets `aria-pressed` and shows a pressed style in every variant (an inner ring or a border, so it differs from hover). Without it there is no `aria-pressed`; an `aria-pressed` you pass yourself works and gets the same style. Keep the label the same in both states.
- `variant="neutral"` on `RudiButton` and `RudiIconButton`: a filled neutral button next to the outlined `secondary`. New tokens `--rudi-component-button-neutral-*`, `--rudi-component-icon-button-neutral-*` and `*-pressed-*` (dark theme values included), and `--rudi-component-radio-card-*`, `--rudi-component-checkbox-chip-*` and `--rudi-component-segmented-control-*` for the new styles.
- `labelHidden` on `RudiInput`, `RudiTextarea`, `RudiSelect`, `RudiComboBox`, `RudiDatePicker`, `RudiDateRangePicker`, `RudiRadioGroup` and `RudiCheckboxGroup`. The label stays as the accessible name. A required `RudiSelect` adds the word from the new `requiredLabel` prop to the hidden label, because a trigger button can't carry `aria-required`.
- `start` and `end` slots on `RudiInput` for icons, prefixes, units and buttons. The border and focus ring move to a container only when a slot is used; clicking decorative slot content focuses the input.
- `isRevealable` on `RudiInput type="password"`, a show/hide button with `showPasswordLabel` and `hidePasswordLabel`. It never submits a form.
- Typed `disabledKeys` on `RudiSelect` and `RudiComboBox`, and a disabled option style in `RudiSelect`.
- `onValueInput` on `RudiNumberField`, called with the parsed number as the user types (`null` when empty or incomplete).
- `variant` (`outlined`, `plain`) and `size` (`md`, `lg`, `xl`) on `RudiInput`; `variant` and `size` (text size) on `RudiTextarea`.
- `showCount` and `countLabel` on `RudiInput` and `RudiTextarea`: a `12/100` counter that works controlled, uncontrolled and across a form reset. Screen readers get the count in the field description, and a polite announcement only near `maxLength`.
- Component tokens `component.input.height-lg|xl`, `font-size-lg|xl`, `slot-color`, `slot-gap`, `component.textarea.font-size-lg|xl`, `component.select.option-disabled-text`, `component.character-count.*` and the primitive `font.size.5xl`.
- `RudiSearchSelect`, `RudiSearchSelectOption` and `RudiSearchSelectSection`: a select whose panel has a search field and options, optionally in titled sections. The trigger looks like `RudiSelect`. Options can hold rich content (an icon, a name, a code) and set `textValue` for the search; the selected option shows a check mark. Sections with no matches are hidden while searching. Focus stays in the search field while the arrow keys move through the options. Strings (`placeholder`, `searchLabel`, `searchPlaceholder`, `emptyMessage`) are props. `id` lands on the trigger, so `RudiForm` can focus it.
- `RudiFileUpload`: a drop zone with a Browse button. It only picks files. It checks `acceptedFileTypes` (MIME types, wildcards, extensions) and `maxSize` for dropped, pasted and browsed files, calls `onSelect` with the files that passed and `onReject` with the rest and a reason (`'type'`, `'size'` or `'count'`). Dropped folders are ignored, picking the same file twice in a row works, and the zone shows a drag-over state. Exports `RudiFileRejection` and `RudiFileRejectionReason`.
- Component tokens `component.search-select.*` (aliases of `component.select.*`, so themes that restyle the select restyle this too) and `component.file-upload.*`.
- `RudiAppShell` can collapse its docked sidebar. `sidebarMode` (or `defaultSidebarMode`, with `onSidebarModeChange`) is `full`, `rail` (icons only) or `hidden` (out of the layout, the tab order and the accessibility tree). `RudiAppShell.CollapseButton` switches between `full` and the mode in `collapseTo` (`rail` by default), with translatable `collapseLabel` and `expandLabel`. If collapsing hides or unmounts the focused control, focus moves to another collapse button, or to `RudiAppShell.Main`. Below the breakpoint the drawer always shows the full sidebar. Tokens: `--rudi-component-app-shell-rail-width`, `--rudi-component-app-shell-rail-padding`.
- In a sidebar rail, `RudiNavItem` shows its icon and keeps its label as the accessible name and in a tooltip on hover and focus. An item without an icon shows the first letter of its label, and a `badge` becomes a dot, with its content in the tooltip. `RudiBrand` shows its `mark` alone. `RudiAppShell.SidebarSlot` shows other content at one width only (`showIn="full"` or `showIn="rail"`). Tokens: `--rudi-component-nav-item-rail-badge-size`, `--rudi-component-nav-item-rail-badge-color`.
- `RudiAppShell` takes `breakpoint` (`sm`, `md`, `lg` or `xl`; default `lg`), the width from which the sidebar is docked, and `compactNav` (`drawer` or `hidden`; default `drawer`). With `compactNav="hidden"` there is no drawer below the breakpoint and `RudiAppShell.MenuButton` renders nothing. Both work in CSS alone, so server-rendered HTML is right on first paint.
- `RudiAppShell.Sidebar` takes `closeLabel`, the accessible name of the drawer's backdrop, for translation.
- `RudiBottomNav`, a navigation bar fixed to the bottom of the viewport that holds `RudiNavItem` entries as an icon above a label. Inside `RudiAppShell` it shows only below the shell's breakpoint. It reserves its own space below the page, including the device's safe area. Tokens: `--rudi-component-bottom-nav-*`, `--rudi-component-nav-item-stacked-*`.
- `RudiLinkList` and `RudiLinkListItem`, a list of links with dividers, a current row (`isActive`), a title with supporting text, `start` and `end` slots, and `density="compact"`. The whole row is the target. Tokens: `--rudi-component-link-list-*`.
- `RudiPagination` takes `showControlLabels` to show text beside the previous and next arrows, and `previousLabel`, `nextLabel` and `getPageLabel` to translate its buttons. Token: `--rudi-component-pagination-control-gap`.
- `labelPosition="start"` on `RudiInput`, `RudiSelect`, `RudiSearchSelect` and `RudiComboBox` puts the label beside the control, such as "Sort by" in a toolbar. Token: `--rudi-component-field-label-gap`.
- `labelEnd` on `RudiInput`, `RudiTextarea` and `RudiSelect`: content at the end of the label row, such as a "Forgot password?" link.
- `labelSize` (`md`, `lg`, `xl`) and `descriptionPosition` (`top`, `bottom`) on `RudiRadioGroup` and `RudiCheckboxGroup`, for a group that is the main question of a step. Tokens: `--rudi-component-radio-group-label-font-size-{lg,xl}` and `--rudi-component-checkbox-group-label-font-size-{lg,xl}`.
- `RudiFloatingActionButton`, a round button fixed to the bottom corner of the screen for a view's main action. It moves up to clear a visible `RudiBottomNav`. Tokens: `--rudi-component-floating-action-button-*`.
- A **Patterns/Multi-Pane App** recipe: navigation, list, detail and actions side by side, and one pane at a time on small screens.
- `RudiDonutChart` takes `color` per slice, `thickness` (default 30) for the ring width, and `centerContent` for a total or caption in the hole. The content stays centered on the ring with the legend shown or hidden, never blocks slice tooltips, and reaches screen readers once as a visually hidden copy.
- `RudiBarChart` takes `colors` (by data key) and `getBarColor` (per bar). The tooltip shows the color drawn for the hovered bar. The legend lists a series only while its bars share one color.
- `RudiLineChart` takes `colors` (by data key), `showArea` for a faint fill under each line, and keeps null gaps and reference lines with it.
- `RudiLineChart` and `RudiBarChart` take `yTicks`, `formatYTick` and `formatXTick`. `y` is always the value axis and `x` the category axis, so in a horizontal `RudiBarChart` they swap sides. The y axis widens to fit custom labels such as "Very happy". `formatYTick` replaces `unit` on ticks only; tooltips keep the unit and the hidden data table keeps raw values.
- `RudiLineChart`, `RudiBarChart` and `RudiDonutChart` take `renderTooltip`, which receives a small library-owned payload (`RudiChartTooltipPayload`: `label` and `items` with `name`, `value`, `formattedValue`, `color`). The chart draws the tooltip box from its tokens. `RudiChartTooltipPayload` and `RudiChartTooltipItem` are exported.
- `RudiProgressBar` takes `labelHidden` (the label stays the accessible name, and no empty row is left when there is no value label) and `color` (any CSS color; it overrides `variant` and `thresholds`).
- `RudiStackedBar`: one track split between several labelled values, with a legend, `maxValue`, `formatValue`, and default colors from the chart series tokens. Parts are separated by a gap, tiny parts keep a visible minimum width, and zero or invalid values are not drawn. It is a labelled group, not a `progressbar`; the bar is hidden from screen readers while the legend shows, so values are not announced twice.
- `RudiStepper` takes `variant="segments"`: a compact row of bars with no visible labels. Labels, descriptions and statuses are read by screen readers, `aria-current` stays on the current step, and the error step is striped as well as red. `statusLabels` translates the status words.
- `RudiStatCard` takes `variant` (`outlined`, `filled`, `inverse`). `inverse` inverts against the page (dark panel on light themes, light panel on dark themes), and its label, value, deltas and `RudiSparkline` child are recolored for contrast on each.
- New component tokens: `component.chart.area-fill-opacity`, `component.stacked-bar.*`, `component.stepper.segment-*`, `component.stat-card.filled-bg` and `component.stat-card.inverse-*` (with dark theme overrides).
- The parts of `RudiCard`, `RudiDialog`, `RudiDrawer`, `RudiAppShell` and `RudiCover` are exported by name too (`RudiCardHeader`, `RudiDialogFooter`, `RudiAppShellMain`, `RudiCoverCentered`, …), so a Next.js Server Component can render them. The dotted forms still work.

### Changed

- `RudiIcon` inherits the text color of the element around it, as its docs already said. `--rudi-component-icon-color` is now `currentColor` (it was the body text color), so an icon in a colored container takes that color, in your markup and inside components. Icons that relied on always being the body text color need `color="var(--rudi-color-text-default)"`. Setting the token restores one fixed color everywhere.
- The **Getting Started/Figma** docs page shows the Figma library's Cover page.
- A long unbroken word in a `RudiDialog` title now wraps instead of overflowing the header.
- The root of `RudiAppShell` has a class for its breakpoint (`rudi-app-shell--breakpoint-lg` by default).
- `RudiProgressBar`: the value label is pushed to the inline end on its own, so it stays at the end when the label beside it is hidden. No visible change by default.
- The package grew with the new components. Importing one component costs about the same as before, because bundlers drop the rest. The stylesheet isn't split, so it grows for everyone. Sizes are gzipped:

  | | 0.14.0 | 0.15.0 |
  |---|---|---|
  | Library JS, all modules (dependencies external) | 58.7 kB | 76.9 kB |
  | Library CSS (all themes) | 74.8 kB | 98.7 kB |
  | `{ RudiStack, RudiText }` | 8.8 kB | 8.8 kB |
  | `{ RudiButton }` | 24.4 kB | 25.0 kB |
  | `{ RudiKanbanBoard }` | 23.4 kB | 23.6 kB |
  | `{ RudiLineChart }` | 112.3 kB | 115.1 kB |
  | Every export | 305.2 kB | 344.0 kB |

### Fixed

- `RudiLineChart`, `RudiBarChart` and `RudiDonutChart` read their colors from `<html>`, so a `data-theme` or token override on a wrapper element didn't reach them. They now follow the theme around them.
- `RudiKanbanBoard` caused a hydration mismatch when server-rendered: its `aria-describedby` ids came from a counter that differs between server and client, and its drag overlay rendered only on the client.
- `RudiIcon` caused a hydration mismatch for icons with internal ids (masks and gradients, such as `circle-flags`). The ids are now stable and unique per icon.
- A `RudiCheckbox` inside a disabled `RudiCheckboxGroup` now gets the dimmed disabled style, as a checkbox with its own `isDisabled` already did.
- `RudiAppShell`'s drawer slid in and out even when the user prefers reduced motion. It now opens and closes without animation.

## [0.14.0] - 2026-12-05

### Added

- A **Getting Started/Figma** docs page describing the Figma library, with a download of the `.fig` file for the docs' version (`rudiment-ui-<version>.fig`). The Introduction links to it. A unit test fails when the committed file's version doesn't match `package.json`.

### Changed

- `RudiAppShell` switches to the drawer below the `lg` breakpoint (64rem, 1024px) instead of a fixed 900px, so the shell changes layout at the same width as the responsive spacing tokens. Between 900px and 1023px the sidebar is now a drawer opened by `RudiAppShell.MenuButton`, where it was docked before.
- `RudiAppShell.Main`'s padding follows the `gutter` spacing step. `--rudi-component-app-shell-main-padding` now points at `--rudi-space-gutter` instead of the fixed `--rudi-spacing-6`, so in the default theme it is 1rem on small screens (was 1.5rem), 1.5rem from `md` and 2rem from `lg`. A `padding` prop on `RudiAppShell` still overrides it.
- `RudiFooter`'s horizontal padding follows the `gutter` step too: `--rudi-component-footer-padding-x` points at `--rudi-space-gutter` instead of `--rudi-spacing-4`, so it lines up with `RudiAppShell.Main` (1rem on small screens, 1.5rem from `md`, 2rem from `lg`).

### Fixed

- `RudiTag` borders ignored their tokens. `tag.css` read `--rudi-component-tag-<variant>-border-color`, which no token defines, so every variant's border fell back to the text color. It now reads `--rudi-component-tag-<variant>-border` (default, success, warning, error, info), so borders use the theme's border colors and overriding those tokens works. A unit test now fails when a library stylesheet reads a `--rudi-*` property nothing defines.

## [0.13.0] - 2026-12-01

### Added

- `RudiStepper` steps take `status: 'error'` for the step where progress has stopped (overdue, failed, rejected). The node is filled in the error color with an alert icon (`lucide:circle-alert`) unless the step sets its own `icon`, the label uses the error text color, and the step gets `aria-current="step"` like a current step. Tokens: `--rudi-component-stepper-node-error-bg`, `--rudi-component-stepper-node-error-color`, `--rudi-component-stepper-label-error-color`.
- `RudiRadioGroup`'s `value` accepts `null` for a controlled group with nothing selected.

### Fixed

- A controlled `RudiRadioGroup` with `value=""` took every option out of the Tab order, so keyboard users couldn't reach the group until they clicked an option. React Aria reads any string as a selection; `''` now means nothing is selected, like `null`.

## [0.12.0] - 2026-12-01

### Added

- `RudiForm` error summary entries can link to their fields (the GOV.UK error summary pattern). `errors` now takes `Array<string | RudiFormError>`; a `RudiFormError` is `{ message, fieldId? }`. An entry with a `fieldId` renders as a link to `#<fieldId>`. Activating it (click or Enter) focuses that element, or the first focusable control inside it when the element isn't focusable (a radio group, a date picker's field group), and scrolls it to the middle of the viewport, smoothly unless the user prefers reduced motion. The link doesn't change the URL and isn't handed to a `RudiRouterProvider`. A `fieldId` that matches nothing does nothing. Plain strings render as before. `RudiFormError` is exported.
- An `id` prop on `RudiInput`, `RudiTextarea`, `RudiNumberField` and `RudiComboBox` (on the input or textarea), `RudiSelect` (on the trigger button), `RudiCheckbox` (on the input), `RudiDatePicker` and `RudiDateRangePicker` (on the field group), and `RudiRadioGroup` and `RudiCheckboxGroup` (on the group element). Labels, descriptions and error messages stay wired to the custom id.
- Hover tokens for fields and secondary buttons, so a theme can restyle the hover state. Each defaults to the resting token, so nothing changes until you set it. Fields: `--rudi-component-input-hover-{bg,border}`, `--rudi-component-textarea-hover-{bg,border}`, `--rudi-component-select-trigger-hover-{bg,border}`, `--rudi-component-combo-box-hover-{bg,border}` (defaulting to the input's hover tokens, like the rest of the combo box), `--rudi-component-date-picker-field-hover-{bg,border}` and `--rudi-component-number-field-field-hover-{bg,border}`. The hover style is skipped while a field is focused, read-only, disabled or invalid, so focus and error styling win. Buttons: `--rudi-component-button-secondary-hover-border` and `--rudi-component-icon-button-secondary-hover-border`, applied with the existing secondary hover fill. Field transitions now include `background-color`. `RudiDatePicker`, `RudiDateRangePicker` and `RudiNumberField` set `data-readonly` on their field group when `isReadOnly`.

### Fixed

- `RudiForm` keyed summary items by message, so two identical messages produced a duplicate-key warning. Items are now keyed by position and message.

## [0.11.0] - 2026-12-01

### Added

- `RudiSkipLink`: a skip-to-content link (WCAG 2.4.1), hidden until focused. Tokens: `--rudi-component-skip-link-{bg,text,font-size,font-weight,padding-x,padding-y,offset,radius,focus-outline-color,z}`.
- `RudiAppShell` renders a skip link as its first focusable element and `RudiAppShell.Main` is its target (the shell sets `Main`'s `id` and `tabIndex={-1}`). New `skipLinkLabel` prop (default `'Skip to content'`; `false` omits it). **Behavior change:** `RudiAppShell.Main` no longer accepts an `id` prop.
- `--rudi-component-button-min-target` and `--rudi-component-icon-button-min-target` (1.5rem): minimum width and height for every `RudiButton` and `RudiIconButton` size (WCAG 2.5.8). Visible sizes are unchanged; icon buttons also stop shrinking inside flex containers.
- Z-index scale: `--rudi-z-popover` (50), `--rudi-z-overlay` (50), `--rudi-z-modal` (51) and `--rudi-z-tooltip` (60). Menu, Select, ComboBox and DatePicker popovers, the Dialog and Drawer overlays and panels, and Tooltip now read these instead of literal `z-index` values. Stacking order is unchanged. Override them from `:root`; they are theme-invariant, so no per-theme repeat is needed.
- `--rudi-component-switch-thumb-shadow`, the shadow under the `RudiSwitch` thumb. Dark themes use a stronger shadow.

### Fixed

- Default, Roomy and their dark themes: `--rudi-component-date-picker-field-border`, `--rudi-component-number-field-field-border` and `--rudi-component-number-field-stepper-border` now use `--rudi-color-border-control` instead of `--rudi-color-border-default` (about 1.2:1), so they clear 3:1 like the input, select and textarea.
- Soft and Soft Dark: the textarea outline is `--rudi-color-border-control` again. 0.10.1 moved it to `--rudi-color-border-default` (about 1.2:1) to match the date picker and number field; those now use the 3:1 control border too, so all fields match and clear 1.4.11. Compressed keeps the 0.10.1 hairline.
- Soft and Soft Dark: every field-like control (input, select, combo box, textarea, date picker, number field) now shares `--rudi-radius-md` and the surface background. The input and select pills (`radius-lg`, control fill) lose that look so all fields match; with a 3:1 border they no longer need the fill to be found.
- `RudiBarChart`, `RudiLineChart` and `RudiDonutChart` now include a visually hidden data table (captioned with `label`, one row per data point) so screen reader users get the values (WCAG 1.1.1, 1.3.1). The `role="img"` now sits on an inner element around the graphic, with the table beside it, so `.rudi-chart` is no longer the element with the `img` role. The charts also set Recharts' `accessibilityLayer` off, which removes the `aria-live="assertive"` tooltip that announced on every hover, and the chart SVG's `role="application"` tab stop.
- Placeholder text failed 1.4.3 (2.31:1). `--rudi-component-{input,textarea,number-field}-placeholder-color` now default to `--rudi-color-text-subtle`. All themes now clear 4.5:1 on the field fill.
- Soft and Soft Dark fields had transparent borders (about 1.1:1, failing 1.4.11). Input, select, textarea, combo box, checkbox and radio controls now use `--rudi-color-border-control`, error borders use the error color again, and the date picker and number field set `field-border` (and the number field `stepper-border`) to `--rudi-color-border-control`. Each clears 3:1 on both surfaces. `src/theme-contrast.test.ts` checks the ratios against the built tokens for every theme.
- `RudiButton` and `RudiIconButton` no longer accept `href`, `target`, `rel` or `elementType` (inherited from React Aria's `AriaButtonProps`). They always render a `<button>`, so `<RudiButton href="/x">` type-checked and did nothing. It is now a type error; use `RudiLink` to navigate.
- Chart text now uses the chart font-size tokens. Axis ticks, axis and pie labels, the legend and the tooltip rendered at the inherited page size (16px) because `--rudi-component-chart-{axis,label,legend,tooltip}-font-size` were declared but never applied.
- `RudiSwitch` thumb slides in 150ms (`--rudi-motion-duration-base`) instead of 300ms.

### Changed

- **Docs typography and the Introduction hero:** body text on docs pages is capped at 33rem. The old `70ch` cap came out at about 706px in Geist, so lines averaged 89 characters; they now average 71. Body links get a red focus ring instead of the browser's blue one. On the Introduction hero, hover and press animations take 160–200ms instead of 500ms, the entrance animation settles in about 1s with no blur, the mark's card and the primary button lose their gradient and drop shadows, and "Get started" respects reduced motion when it scrolls. This only changes the Storybook site. The published package is unchanged.

## [0.10.1] - 2026-11-24

### Fixed

- **Textarea border in Soft and Compressed:** these themes drop the outline from text fields and selects, but `RudiTextarea` kept the darker `border-control` outline, so it was the heaviest border on a form. It now uses `border-default`, the hairline the date picker and number field use in these themes. Soft Dark and Compressed Dark change too. Other themes are unchanged.

## [0.10.0] - 2026-11-24

### Changed

- **Breaking (package layout):** `dist/` now holds one ES module per source file (`dist/index.js`, `dist/components/Button/Button.js`, …) instead of a single `dist/index.js`. Import paths don't change: keep importing from `'rudiment-ui'` and `'rudiment-ui/styles'`. Anything that read `dist/index.js` as a self-contained file, such as a deep import or a copied bundle, has to follow the new layout. This fixes tree-shaking in Vite, Rollup and esbuild apps: importing one component used to pull in the whole library and its dependencies (dnd-kit, the date pickers, the tables). Next.js apps were already tree-shaking the old file and see no change.

  What a consumer ships for each import, measured by `npm run size` (minified, gzipped, with dependencies, React excluded):

  | Import | 0.9.0 | 0.10.0 | Change |
  | --- | --- | --- | --- |
  | `{ RudiStack, RudiText }` | 149.5 kB | 8.8 kB | −94% |
  | `{ RudiButton }` | 149.5 kB | 24.5 kB | −84% |
  | `{ RudiKanbanBoard }` | 149.5 kB | 23.5 kB | −84% |
  | `{ RudiLineChart }` | 252.7 kB | 112.1 kB | −56% |
  | `*` (everything) | 302.6 kB | 304.5 kB | +0.6% |
  | `rudiment-ui/styles` (CSS, all themes) | 72.7 kB | 72.7 kB | none |

  Measured in real app builds: a Vite 7 production build of a page importing `RudiStack` and `RudiText` went from 182.5 kB to 13.8 kB gzipped (Vite library mode, unminified). A Next.js 15 App Router page's JS was 9.6 kB with either build.

  The 0.10.0 column includes the bundled icon data (see Added), which adds 1.1 kB to imports that render an icon.

  Package JS adds up to 56.8 kB gzipped across 93 files, up from 24.8 kB in one file, because small files compress less well on their own. That's the size of the package download, not of what an app ships.

- **Docs sidebar:** components are grouped into Elements, Forms, Data, Feedback, Navigation, Overlays, and App Layout, alphabetical within each. Getting Started has Installation, Theme, Guides, and AI groups. Vitrea moved to a new Showcase section for demo apps built with the library. The Layout Primitives and Typography pages open their own sections as Overview pages, and Component Guidelines moved under Components. Every moved page has a new URL. Links inside the docs are updated, and a test fails on any link to a page that doesn't exist.

### Added

- **Docs pages:** Components Overview, which lists every component by category, and an AI group with MCP Server and LLMs.txt pages. They replace the agent section of the Introduction.
- **Bundled icons:** the icons the components render themselves (close buttons, chevrons, calendar, sort arrows, Toast, StatCard, and Rating icons) ship in the package. They render on the first render and in server HTML, with no request to `api.iconify.design`.
- **`registerRudiIcons`** registers Iconify icon data so `RudiIcon` renders those icons immediately, including during server rendering. It takes one icon set, a list, or sets keyed by prefix (exported type `RudiIconData`).
- **`rudiment-ui-icons` CLI:** `npx rudiment-ui-icons [dirs] [--out file] [--check]` scans the app's source for icon names, takes those icons from the installed `@iconify-json/*` sets, and writes them to a JSON file for `registerRudiIcons`. `--check` exits 1 when the file is out of date. The Vite and Next.js guides cover the setup.
- **Performance docs page** (Getting Started/Guides/Performance): what each import adds to a bundle, lazy-loading charts, the stylesheet's cost, bundling icons with `rudiment-ui-icons` to avoid runtime requests to the Iconify API, and client components in Next.js.
- **Bundle size checks:** `npm run size`, run after `npm run build`, checks size budgets for the package and for common single-component imports (`.size-limit.json`, using size-limit), and fails if importing one component pulls in another's dependencies (`scripts/check-tree-shaking.mjs`).

### Fixed

- **Icons in server HTML:** `RudiIcon` renders registered icons during server rendering. It used to render an empty `span` on the server and fill it in after hydration.
- **Next.js guide:** documents that a Server Component can't render compound parts such as `RudiCard.Header`. Use them inside a `'use client'` file.

## [0.9.0] - 2026-11-23

### Added

- **Responsive spacing scale:** five named steps, `inline`, `content`, `group`, `section`, and `gutter`, as `--rudi-space-*` tokens. Each can take a different value at the new `sm`, `md`, `lg`, and `xl` breakpoints (40, 48, 64, and 80rem, also emitted as `--rudi-breakpoint-*`). Override a step on `:root, [data-theme]` in your own CSS to set it per breakpoint for the whole app. The steps reference the `spacing.*` primitives, so the `compressed` and `roomy` themes still scale them. Source: `tokens/responsive.json`, built to `tokens/build/tokens-responsive.css`. A new Getting Started page, Responsive Spacing, covers the scale and the override rules.
- **Responsive spacing patterns in Storybook:** Portfolio Dashboard (dense rules for fintech), Product Landing (rules that grow on large screens), and Patient Summary (library defaults, no CSS). Each docs page shows the recipe's spacing CSS next to its code, and each recipe has Phone and Tablet stories locked to those devices.
- **Device presets for the Storybook viewport tool:** phone, large phone, phone landscape, tablet, tablet landscape, laptop, and desktop, each labeled with the spacing breakpoint that applies at its width. Storybook hides the toolbar's viewport tool on docs pages, so the Responsive Spacing page and the three spacing patterns' docs pages have their own device switcher with the same presets. It renders the story in a frame at the chosen width and scales it down when it doesn't fit.
- **`RudiGrid` `fillRow`:** when a row has fewer items than the columns that fit, the items widen to fill it. Without it, the grid keeps the empty columns at the end of the row (unchanged default). Use it for a fixed set, such as four stat cards across a dashboard. The Portfolio Dashboard pattern uses it.
- **`RudiSpace` type** (with `RudiSpaceStep` and `RudiSpaceScale`): every layout spacing prop (`space` on Stack, Cluster, Grid, Sidebar, Cover, and Switcher, `padding` on Box, and `gutters` on Center) now accepts a named step (`space="group"`) or a fixed step (`space={4}`, mapped to `--rudi-spacing-4`). CSS length strings still work unchanged.

- **Full-text search in Storybook:** press `/` or use **Search** in the toolbar to search the text of every docs page, including examples, prop descriptions and token names. Results link to the matching section. The index is built by `npm run build-storybook` with Pagefind, so building Storybook now needs Playwright's Chromium (`npx playwright install chromium`).
- **Installation guides** for Vite and the Next.js App Router, under Getting Started → Installation.

### Changed

- **Component docs pages in Storybook:** every component, layout and typography page now has the same shape: a summary, the first example with its API reference right below it (the controls drive that example), on component pages a Customizing section listing the component's `--rudi-component-*` tokens with a copyable override snippet, usage guidelines, then the remaining examples and previous/next links. Examples are named after the task they show ("Variants", "Loading state", "Responsive") rather than a prop value, compare related options side by side, show their code by default, and each carry a sentence or two on when and why to use them, with the matching do/don't beside them. An "On this page" outline sits beside every page, and each layout's Responsive example renders at device widths.
- **Layout defaults point at the named steps:** Stack, Grid, Sidebar, Switcher, and Cover default to `group`, and Cluster and Box to `content`. These have the same values as before. Center's `gutters` default is now `gutter`, which is 1rem as before and widens to 1.5rem at `md` and 2rem at `lg`.

### Fixed

- **Hover in `RudiSelect`, `RudiComboBox` and `RudiMenu` popovers in the soft themes:** soft and soft-dark raise the popover to `surface-raised` but left the option and item hover color on that same token, so pointing at an option showed no change. `--rudi-component-select-option-hover-bg` and `--rudi-component-menu-item-hover-bg` now use `--rudi-color-background-control` in soft and soft-dark. `RudiComboBox` picks this up through its alias to the select token. Other themes are unchanged.

## [0.8.0] - 2026-11-22

### Added

- **`RudiDrawer`:** a modal panel that slides in from the `start` or `end` edge of the viewport (logical, so it flips in right-to-left layouts), full height, in `sm`, `md` and `lg` widths. It has the same contract as `RudiDialog`: controlled `isOpen`/`onClose`, a required `title` as the accessible name, `isDismissable`, `closeLabel`, and a `RudiDrawer.Footer` pinned below the scrolling body. It traps focus, restores focus on close and locks page scroll. It slides out before it unmounts, and doesn't animate under `prefers-reduced-motion`. Styled by the new `--rudi-component-drawer-*` tokens. Tagged `new` in Storybook, which moves the badge off `RudiDescriptionList` and `RudiSparkline`.
- **Live token browser in Storybook:** the Token Architecture page lists all 1,036 `--rudi-*` tokens by tier, with a preview, the live value, the token each one aliases, and a copy-as-`var()` button. A theme picker shows each theme's values and aliases, and a filter searches by name or value. It replaces the hand-written dataviz and surface value tables, which could drift from the build. A unit test fails if the browser's token names stop matching `tokens/build/tokens.css`.
- **Theme comparison in Storybook:** the Theming page shows the same form in all 8 built-in themes side by side.
- **Layout examples in Storybook:** the Layout Primitives page embeds each primitive's default story.
- **Usage guidelines on component docs pages:** each component's docs page now shows its do/don't guidance under **Usage guidelines**, after the primary example. The guidance moved from one long section in `ComponentGuidelines.mdx` to one file per component in `src/docs/guidelines/`. The Component Guidelines page imports the same files, so the guidance is written once. A unit test fails if a component story has no guidelines file, or if a file isn't used by any story or by the overview page.
- **Agent docs on the Storybook site:** `llms.txt`, `llms-full.txt` and `components.json` are served from the Storybook site root, so an agent can read the API reference from the docs URL without installing the package. They're generated from the source at build time and match the files in the package. The Introduction page links them.
- **Changelog page in Storybook:** **Getting Started → Changelog** renders `CHANGELOG.md`.
- **Patterns section in Storybook:** five recipes that sit between single-component stories and the Vitrea app: **Validated Form** (`RudiForm` error summary with field messages), **Filterable Table** (search and status filters over `RudiTable` with `RudiPagination`, a live result count and an empty state), **Data States** (one panel in its loading, empty, error and loaded states), **Confirm Dialog** (a destructive confirmation with a pending state and focus handling after the row is gone) and **Settings Page** (`RudiTabs` with an explicit-save form and immediate switches). Each docs page shows the whole recipe file, importing from `'rudiment-ui'`, so it can be copied into an app. Unit tests cover each recipe's behavior, and the gaps they turned up are logged in `DEPARTURES.md` Part 7. No component, token or published file changes.
- **`new` and `beta` sidebar badges:** components whose stories are tagged `new` or `beta` show a badge in the Storybook sidebar. `RudiDescriptionList` and `RudiSparkline` (added in 0.6.0) are tagged `new`.
- **`RudiAppShell` and `RudiTopBar` stories are back, with docs pages.** They were removed because they had no docs page. AppShell's docs preview renders in an iframe so the 900px drawer breakpoint follows the preview width, and a `MobileDrawer` story opens the drawer on a phone viewport. Full-bleed stories (`layout: 'fullscreen'`) no longer get the preview's 2rem padding.

### Changed

- **Vitrea replaces the Storybook examples:** the 26 `Examples/*` pages (CRM, Project Management, eCommerce and Biotech) are removed. A new **Getting Started → Vitrea** page features [Vitrea](https://vitrea-rudiment.netlify.app), a demo cold-chain shipping app built entirely with Rudiment UI, with soft-theme screenshots, a live demo link, code excerpts from the app, the components each screen relies on and how its brand is built from token overrides. The gap analysis moved from `src/stories/examples/DEPARTURES.md` to `DEPARTURES.md` at the repository root. No component, token or published file changes.
- **Storybook brand identity:** Storybook now has a Rudiment UI mark (a lowercase "r" built from a bar, an arc and a point), a favicon, light and dark chrome themes that follow the OS, Geist typography for docs prose, and a hero on the Introduction page. This is presentation only: no component, token or published file changes. See `.storybook/brand/BRAND.md`.

### Fixed

- **`RudiSelect` dropdown is anchored to the trigger's left edge:** the listbox opened centered under the trigger and only 8rem wide. It now opens from the trigger's start edge, 4px below it, and is at least as wide as the trigger, the same as `RudiComboBox`.
- **`RudiAlert` title is bold:** `--rudi-component-alert-title-font-weight` now aliases `--rudi-font-weight-bold` (700) instead of `medium` (500). `RudiToast` titles alias the alert token, so they are bold too.

## [0.7.0] - 2026-11-22

### Added

- **`RudiAvatar` `icon` and `tint`:** `icon` shows an Iconify icon instead of the initials when there is no loaded image, for entity tiles such as a page-title icon. The accessible name still comes from `alt`, then `name`. `tint` takes any CSS color (including `var(...)`) or `'auto'`: the background becomes a translucent wash of the tint (`--rudi-component-avatar-tint-bg-amount`, 16%) and the initials or icon take the tint mixed 55% toward the text color (`--rudi-component-avatar-tint-text-amount`, `--rudi-component-avatar-tint-text-base`), so initials clear 4.5:1 for light and saturated tints alike. `'auto'` picks one of the 8 dataviz series colors (`--rudi-component-avatar-auto-tint-1` to `-8`) from a stable hash of `name`. Without `tint` the avatar looks as before.
- **`RudiEmptyState` `illustration`:** an image URL rendered as a decorative `<img alt="">` above the title, in place of `icon`. Its width comes from `--rudi-component-empty-state-illustration-width-sm` (6rem) and `-md` (10rem).

## [0.6.2] - 2026-11-21

### Added

- **Display font token:** `--rudi-font-family-display` (default: the body sans) sets the family for every `RudiHeading`, including page and section header titles, through `--rudi-typography-heading-font-family`, and for `RudiStatCard` values through `--rudi-component-stat-card-value-font-family`. Point it at a display face to give headings and figures their own voice without touching body text.

## [0.6.1] - 2026-11-21

### Changed

- **`RudiText` props:** `RudiTextProps` now extends `AllHTMLAttributes`, so element-specific attributes type-check with `as`, such as `href` with `as="a"` and `htmlFor` with `as="label"`.

### Fixed

- **`RudiStepper` node icons:** the check on a complete step, and any custom `icon`, now take the node's color. Before, they used the icon token (`text-default`), so the check was dark on the filled brand circle and nearly invisible.
- **`RudiDialog` `isDismissable={false}`:** Escape no longer closes the dialog, as documented. Before, only the close button and outside click were disabled.
- JSDoc corrections on `RudiDatePicker`, `RudiDateRangePicker`, `RudiTable` header and row, `RudiSelect`, `RudiToastRegion`, `RudiAppShell`, `RudiKanbanCard`, `RudiCircularProgress`, `RudiCover`, `RudiLink` and `RudiNumberField`, where the docs described behavior the code doesn't have.

## [0.6.0] - 2026-11-21

### Added

- **`RudiDescriptionList`:** a semantic `<dl>` from an `items` array of `{ term, description, id? }`. `layout="stacked"` (term above description, with `columns` up to N auto-fitting responsively) or `layout="inline"` (two-column rows with a 12rem term column that collapse to stacked through a container query, not a viewport media query). `dividers` draws a hairline between rows.
- **`RudiSparkline`:** a small inline-SVG trend line. `label` is required and becomes the `role="img"` name. Optional `width`, `height`, `threshold` (dashed reference line, included in the y domain), `tone` (`neutral`, `brand`, `error`, `success`) and `showEndpoint`. Empty data and a single point render without error.
- **`RudiPageHeader` `eyebrow` and `meta`:** `eyebrow` renders in a `div` above the title (a breadcrumb or overline) and `meta` in a `div` below the subtitle (badges or key facts). Tokens `page-header-eyebrow-gap` and `page-header-meta-gap`.
- **`RudiAlert` `action`:** content at the inline-end of the alert, which wraps below the text in a narrow alert. Token `alert-action-gap`.
- Stack story "Nested".
- **Agent-readable API reference.** The package now ships `dist/llms.txt` (conventions and an index), `dist/llms-full.txt` (the full prop reference) and `dist/components.json`. They are generated from the TypeScript source on every build and exported under the same names. They list every component, compound part, prop, default, inherited React Aria prop and `ref` target, along with the library's conventions (`onPress`, value-based `onChange`, required `label`, Iconify icon names, theming). Point a coding agent at `node_modules/rudiment-ui/dist/llms.txt`.
- JSDoc on every exported component, prop and supporting type, so the `.d.ts` files and editor hovers carry descriptions, defaults and usage examples. A unit test fails on undocumented exports or `@default` tags that don't match the implementation.
- **MCP server, `rudiment-ui-mcp`.** A zero-dependency MCP server ships in the package and serves the installed version's API to coding agents. Its tools are `get_conventions`, `list_components`, `get_component` and `search`. Register it with `claude mcp add rudiment-ui -- npx --no rudiment-ui-mcp`; `mcp/README.md` has setup for Cursor, VS Code, Codex and Claude Desktop.
- **`RudiSelect` `name`:** the selected key now submits with a native form. `isRequired` shows the same asterisk as `RudiInput`, styled by the new token `select-required-color`, which aliases `input-required-color`.
- **`RudiTextarea` `name`, `onBlur`, `isReadOnly`, `maxLength`, `autoFocus`:** these bring it to parity with `RudiInput`.
- **`RudiCheckbox` `name`:** the prop is now declared. A standalone checked checkbox submits `name=value`.
- **`closeLabel` on `RudiDialog` and `RudiToastRegion`:** sets the close buttons' accessible name, for localisation. Defaults to `'Close'`.
- **`RudiStatCard` trend:** the trend is shown by an icon as well as colour, plus screen-reader text such as "Increased +12.5%". `trendLabel` overrides that text.
- **`RudiAvatar` `statusLabel`:** adds the status to the avatar's accessible name ("Ada Lovelace, Busy").
- **`RudiImage` `fallback` and `onError`:** a failed image shows a placeholder in the same frame, with `role="img"` and the `alt` text. The placeholder can be replaced, and it resets when `src` changes. Tokens: `image-fallback-color` and `image-fallback-min-size`.

### Changed

- **Getting Started docs:**
  - Introduction: package-first setup, the full export list, correct theme values (there is no `light`; `auto` is new), and an "AI coding agents" section.
  - Accessibility: keyboard support for Rating and KanbanBoard, color-independent status, and localizable labels.
  - Component Guidelines: the new props, plus DescriptionList and Sparkline.
  - Layout Primitives: Switcher `limit`.
- Storybook prop descriptions now come from the components' JSDoc. Duplicated `argTypes` descriptions were removed from 43 story files; inherited React Aria props keep theirs.

### Fixed

- **`RudiKanbanBoard` drag and drop:**
  - The dragged card stays under the pointer. The overlay is now rendered in `document.body`, so a transformed ancestor such as a Storybook docs block or an animated panel no longer offsets it.
  - During a drag, the card moves into the column it is over. Its original slot shows as a dashed placeholder at the exact drop position, and the target column is outlined.
  - `toIndex` is the card's final index once it has been removed from its source. A downward move within one column previously landed one slot short.
  - Token `kanban-placeholder-bg` added. `kanban-card-dragging-opacity` removed, since the placeholder replaced the faded card.
- **`RudiBadge` with `dot`:** the children are still announced, inside visually hidden text. A dot with no children is `aria-hidden`.
- **`RudiAvatar` with neither `alt` nor `name`:** it is now decorative (`aria-hidden`) instead of an unnamed `role="img"`.
- **`RudiTag`:** with `onPress` and `dismissible` together, the dismiss control is no longer nested inside the tag's button.
  - The root is now always a `span.rudi-tag`. The pressable is a sibling `button.rudi-tag__main`.
  - `isDisabled` now disables the dismiss button.
  - Both controls use React Aria `onPress`.
  - CSS that targeted `button.rudi-tag` should target `.rudi-tag__main` instead.
- **`RudiRating` (interactive):** it is a real radio group.
  - It has one tab stop.
  - Arrow keys move and select, and Home/End jump to the ends.
  - Each star is a native radio input.
- **`RudiCircularProgress`:** values outside `minValue`–`maxValue` are clamped. `minValue === maxValue` no longer produces `NaN` in the ring or in `aria-valuetext`.
- **`RudiSwitcher` `limit`:** this prop is now implemented. More children than `limit` stacks every child at full width, and `limit` is no longer written to the DOM as an attribute.
- **`RudiKanbanBoard`:** the drag overlay renders a presentational copy of the card. It no longer mounts a second `useSortable` with the same id or nests a card inside a card, and the copy is hidden from assistive technology.
- **`RudiPagination`:** the buttons use React Aria `onPress`. An out-of-range `page` is clamped, and `onPageChange` is never called with an out-of-range value.
- **`RudiAlert`:** the dismiss button uses React Aria `onPress`.
- `RudiStack` spaces its children with `gap` instead of `> * + *` margins. A nested `RudiStack` with its own `space` used its own value for its distance from the previous sibling; it now uses the parent's. `recursive` still uses margins.

## [0.5.0] - 2026-11-21

### Added

- **`--rudi-component-input-height`:** one height for single-line fields and medium buttons: 38px by default, 44px in roomy, 32px in compressed. `RudiInput`, `RudiSelect`, `RudiComboBox`, `RudiNumberField`, `RudiDatePicker` and `RudiButton size="md"` read it through their own tokens (`select-trigger-height`, `combo-box-height`, `number-field-field-height`, `date-picker-field-height`, `button-height-md`), so overriding it once resizes them all.

### Changed

- Fields and medium buttons now share a height in every theme. Fields were 35px, medium buttons 39px (26px compressed, 47px roomy). `--rudi-component-button-padding-y-md` drops from `spacing.2` to `spacing.1`, since the height now comes from `min-block-size`. Compressed fields use `0.25rem` vertical padding.
- The affected controls set `box-sizing: border-box`.

### Fixed

- A field in a grid row no longer stretches when a neighbouring field has a description or error. `RudiInput`, `RudiSelect`, `RudiComboBox`, `RudiNumberField`, `RudiDatePicker` and `RudiTextarea` set `align-content: start`.

## [0.4.0] - 2026-11-21

Built out while rebuilding the IVFCryo shipping app on Rudiment UI. See Part 6 of `src/stories/examples/DEPARTURES.md`.

### Added

- `RudiKanbanCard` `label` names the drag handle ("Move REF-1042"; was "Drag handle for card <id>"). `RudiKanbanBoard` `getCardLabel` names cards in announcements.
- `RudiNumberField`: `labelHidden` keeps the label as the accessible name but hides it visually, for fields inside table cells.
- `RudiSwitch`: `aria-label` and `aria-labelledby` props, and `children` is now optional when one of them names the switch. Use it for switches repeated per table row.
- **`RudiCheckbox` `errorMessage`:** a standalone checkbox (an agreement, say) can show and announce an error.
- **`RudiBox` `sticky`:** keeps a box in view while its container scrolls; pass a string for the top offset (`sticky="1rem"`).
- **`RudiDatePicker`, `RudiDateRangePicker`:** a segmented date field with a calendar popover. Values are plain ISO strings (`YYYY-MM-DD`, or `YYYY-MM-DDTHH:mm` with `granularity="minute"`), with `minValue`/`maxValue` and `isDateUnavailable(date: string)`; ranges are `{ start, end }`. Consumers never import `@internationalized/date`.
- **`RudiNumberField`:** a locale-aware number input with − / + steppers and `formatOptions` (currency, percent). It clamps to `minValue`/`maxValue` on blur, and `onChange` gets a number or `null`.
- **`RudiTable`, `RudiTableHeader`, `RudiTableColumn`, `RudiTableBody`, `RudiTableRow`, `RudiTableCell`:** an accessible data table (React Aria) with controlled sorting, row links (`href`) and `onRowAction`, checkbox selection, `renderEmptyState`, horizontal scrolling, `stickyHeader` with `maxHeight`, `compact` density, optional striping, and per-column `align` / `width`.
- **`RudiComboBox`:** a searchable select that filters `RudiOption` items as you type (case-insensitive "contains" on `textValue`), with `menuTrigger`, `allowsCustomValue`, `emptyMessage`, controlled or uncontrolled `selectedKey` and `inputValue`, and the same field states as `RudiSelect`.
- **`RudiToastRegion` and `rudiToast`:** toasts in four variants, queued from anywhere with `rudiToast.success/info/warning/error/add` (each returns a key for `rudiToast.close(key)`). Screen readers announce them, errors stay until closed, and animation is skipped under reduced motion.
- **`RudiTabs`, `RudiTabList`, `RudiTab`, `RudiTabPanel`:** accessible tabs (React Aria) with controlled or uncontrolled selection, underline and pill variants, vertical orientation, icons, count badges, link tabs via `RudiRouterProvider`, and tab lists that scroll horizontally instead of wrapping.
- **`RudiEmptyState`:** a centered placeholder with icon, title, description and one action, sized for page sections (`md`) or table cells (`sm`).
- **`RudiForm`:** passes `onSubmit` the form's `FormData` without reloading, and when `errors` is non-empty shows an error summary ("2 problems to fix") at the top and moves focus to it.
- **`RudiLineChart` reference lines, y-domain and unit:** `referenceLines` (`{ y, label, tone? }`, dashed and labelled, in feedback colors), `yDomain` and `unit`. `useChartTheme` now also returns `tones`. `RudiChartReferenceLine` is exported.
- **`RudiDialog.Footer`:** an action row after the body (primary action last). Dismissable dialogs now show a close button, and tall content scrolls inside the body while the title and footer stay visible.
- **`RudiCover.Centered`:** marks the child that sits in the vertical middle of a `RudiCover`. Previously consumers had to add the internal `rudi-cover__centered` class by hand.
- **`RudiInput` form attributes:** `name`, `autoComplete`, `inputMode`, `maxLength`, `isReadOnly`, `autoFocus` and `onBlur` pass through to the input, so it works with native forms, password managers and one-time-code autofill.
- **`data-theme="auto"`:** follows the OS color scheme in pure CSS, using the dark tokens under `prefers-color-scheme: dark` and the defaults otherwise. `useChartTheme` now also re-resolves when the OS scheme changes. Built from the dark config as `tokens/build/tokens-auto-dark.css`.
- **`RudiBrand`:** a logo lockup (mark + name, `sm` / `md` / `lg`), optionally a home link. The mark is decorative and the name is always the accessible name, visible unless `hideName`. New `component.brand.*` tokens.
- **`RudiRouterProvider`:** connects Rudi links to your router (pass `navigate`, and optionally `useHref`) so `RudiLink`, `RudiNavItem` and `RudiBreadcrumb` navigate client-side instead of reloading the page. It re-exports React Aria's `RouterProvider`, so apps don't import `react-aria` directly.
- **App chrome is now exported:** `RudiAppShell` (with `.Sidebar`, `.Content`, `.Main`, `.MenuButton`), `RudiTopBar`, `RudiPageHeader` and `RudiSectionHeader`, plus their Props types. Before export, the shell's mobile drawer gained `aria-expanded` / `aria-controls` on the menu button, closes on Escape (returning focus to the menu button), and is hidden from keyboard and assistive tech while off-canvas. `RudiFooter` stays internal.
- **`RudiRadio`:** the option component for `RudiRadioGroup` is now exported (with `RudiRadioProps`). Previously the group was unusable from the package because nothing could be rendered inside it; the only radio item lived in a story.

### Fixed

- Contrast (WCAG 1.4.3), from an axe pass over the IVFCryo app:
  - Destructive `RudiButton` / `RudiIconButton`: white on `red.500` was 3.76:1. They now use `red.600` with text fixed to white in every theme (4.83:1). Dark themes used `text.on-brand`, which is near-black.
  - Empty `RudiDatePicker` segments ("mm/dd/yyyy"): `text.disabled` was 2.52:1. They now use `text.subtle`.
- `RudiDot` contains its visually hidden label. The label was positioned against the page, so a dot inside a horizontally scrolling container (a `RudiKanbanBoard` on a phone) widened the whole page.
- `RudiForm` no longer grows wider than its container. Its grid column was `auto`, so a wide child (e.g. a `RudiTabs` list with five tabs) pushed a 375px page out to about 600px instead of scrolling within the form.
- `RudiKanbanBoard` columns are visible in dark themes. `column-bg` resolved to the page color there; dark themes now use `surface-raised`.
- `RudiStatCard` trends in dark themes are green and red again. They used `feedback.*-text`, which in dark is a near-white tint meant for alert surfaces. Dark themes now use the new `color.green.400` / `color.red.400` primitives, about 5.5:1 or better on the card.
- `RudiBadge` keeps its own width inside `RudiStack` and other stretching parents. It no longer becomes a full-width bar.
- `RudiKanbanBoard` columns share the board width equally, with `column-min-width` as the floor. Before, each column grew to its longest unwrapped line, so three columns with real card text overflowed a 1200px page.
- `RudiBarChart` `layout="horizontal"`: the category axis is sized to the longest label (up to 220px) instead of clipping at Recharts' 60px default. Grid lines now run across the value axis only in both layouts; before, they were inverted for horizontal bars.
- Chart legends (`RudiBarChart`, `RudiDonutChart`, `RudiLineChart`): label text now uses `component.chart.legend-color`. Only the swatch carries the series color; before, Recharts painted the text in series hues such as amber, which fall well under 4.5:1 contrast.
- `RudiKanbanBoard` announced every drag twice: once from its own live region and again from dnd-kit's default messages, which used raw ids. Announcements now go only through dnd-kit's `accessibility.announcements`, naming the card and its position ("REF-1042 is over Active, position 2 of 3"), and cancelling is announced.
- `RudiButton` and `RudiIconButton` with `isDisabled` now look disabled. The dimmed style and the hover guard only matched `aria-disabled` (set while loading), but `isDisabled` renders the native `disabled` attribute.
- Field hint and error text no longer carry the browser's paragraph margin. `RudiInput`, `RudiTextarea`, `RudiSelect`, `RudiComboBox`, `RudiRadioGroup`, `RudiCheckbox` and `RudiCheckboxGroup` sat their hints 12px further from the field than `RudiNumberField` did.
- `RudiTableCell`: a text field inside a cell keeps its arrow keys, Home/End and typing. Focusing it puts the grid in React Aria's edit mode, so the caret moves instead of focus jumping to another cell or a type-ahead row match. Tab still leaves the field.
- `RudiTable`: hovered rows are now distinguishable from striped rows. `component.table.row-hover-bg` uses `surface-sunken` in light themes and `neutral.700` in dark themes (both previously matched the stripe color).
- **Form controls meet WCAG 1.4.11 non-text contrast.** Input, textarea, select, checkbox and radio borders, and the switch's off track, used `#e5e5e5`/`#d4d4d4` on white (about 1.3:1 and 1.5:1). They now use a new semantic `color.border.control` (`neutral.500`, about 4.7:1); the date, number and combo fields follow through the input tokens. Decorative borders (cards, tables, top bar) keep `color.border.default`.
- **`RudiSidebar side="right"` no longer always wraps.** The sidebar (last child) kept the content's `contentMin` minimum from the base rule, so both columns needed it and they never sat side by side.
- **`RudiCheckboxGroup` now drives its checkboxes.** The group's `value`, `defaultValue` and `onChange` never reached the `RudiCheckbox` children (no shared state), so groups only worked as a label. Checkboxes inside a group now use the group's state (give each a `value`).
- **Group errors are announced.** `RudiRadioGroup` and `RudiCheckboxGroup` mark themselves invalid and link `errorMessage` to the group when it's set.
- **`RudiForm` moves focus to the summary only after a submit,** not whenever `errors` changes, so live validation no longer pulls focus away from the field being edited.
- **Layout primitives rendered as lists drop browser list styling.** `RudiStack`, `RudiCluster` and `RudiGrid` with `as="ul"` / `"ol"` keep list semantics without bullets or indent. `RudiEmptyState` also accepts `headingLevel={1}`, for not-found pages.
- **`RudiNavItem` announces the current page.** An active item now sets `aria-current` (`page` on links, `true` on buttons); before, "active" was visual only.
- **`RudiLink` and `RudiBreadcrumb` links now honor a router.** They rendered plain anchors, so every click was a full page load in a single-page app. They now use React Aria's `useLink`, like `RudiNavItem`.
- **README uses the real export names.** Usage examples, prop tables and inline references now use the `Rudi`-prefixed names (`RudiButton`, not `Button`), and the Select example uses `RudiOption` instead of `react-stately`'s `Item`. The old examples did not compile.
- **`RudiDialog` now has an accessible name when opened after mount.** React Aria resolves the title id once, on mount, and the dialog mounted its hooks while closed, so a dialog toggled open (the normal case) rendered `role="dialog"` with no `aria-labelledby`. The panel now mounts only while open.
- **`rudiment-ui/styles` type-checks on TypeScript 6+.** The export now has a `types` condition pointing to an empty declaration, so `import 'rudiment-ui/styles'` no longer fails with TS2882 under `noUncheckedSideEffectImports` (the default since TypeScript 6).

## [0.3.0] - 2026-08-04

### Changed

- **BREAKING — Themes replaced:** the `teal` / `teal-dark` and `cyberpunk` / `cyberpunk-dark` themes were removed and replaced by three modifier themes — `roomy` / `roomy-dark`, `soft` / `soft-dark`, and `compressed` / `compressed-dark` — bringing the total to eight (default and dark plus the three modifiers). Consumers setting `data-theme="teal"` or `data-theme="cyberpunk"` must switch to one of the new names.
- **BREAKING — Default typefaces changed:** the `font.family.sans` primitive moved from `Inter, system-ui, sans-serif` to `'IBM Plex Sans', ui-sans-serif, system-ui, sans-serif`, and `font.family.mono` from `JetBrains Mono, monospace` to `'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, monospace`. Roomy references Rubik and Soft references Nunito. No fonts are bundled — load the ones your active themes use, or text falls back to the system sans-serif.
- **BREAKING — `RudiSubmenuTrigger` is now a first-party wrapper** (`./components/Menu/SubmenuTrigger`) rather than an alias re-export of React Aria's `SubmenuTrigger`, and it now has its own `RudiSubmenuTriggerProps` type. Usage is unchanged; the identity of the exported component is not.
- Themes are pure token overlays again — every `[data-theme='teal']` / `[data-theme='cyberpunk']` override was deleted from the component stylesheets (Alert, Button, Card, Checkbox, IconButton, Input, Menu, NavItem, RadioGroup, Select, Switch), so per-theme appearance now comes only from re-emitted custom properties.
- `RudiProgressBar` clamps its computed percentage to 0–100 and guards a zero-width range, so out-of-bounds `value` or `minValue === maxValue` no longer produces an overflowing or `NaN` fill.
- `RudiBarChart` and `RudiLineChart` accept `Array<Record<string, string | number | null>>` for `data`, so a series can carry gaps (e.g. a burndown line that stops mid-sprint) and strongly typed row objects pass without a cast.

### Added

- **UI Components:** Breadcrumb, Divider, Dot, Image, Link, Pagination, Rating, Stepper, Textarea
- **Closed third-party API leaks:** `RudiOption` (Select) and `RudiMenuSeparator` (Menu) are now exported, so composing a Select or Menu no longer requires importing `Item` from `react-stately` or `Separator` from `react-aria-components`.
- **Menu item content props:** `RudiMenuItem` accepts `icon`, `label`, `description`, and `shortcut` and composes the layout for you, deriving `textValue` so typeahead keeps working with non-string content.
- **ProgressBar thresholds:** a `thresholds` prop drives the fill color from the current percentage (highest matching `at` wins); `RudiProgressBarVariant` and `RudiProgressBarThreshold` are exported.
- **Typography props:** `RudiText` and `RudiHeading` accept `weight`, `tone`, `align`, and `noMargin`, with `RudiTypographyWeight`, `RudiTypographyTone`, and `RudiTypographyAlign` exported.
- **Design Tokens:** component tokens for every new component (breadcrumb, divider, dot, image, link, pagination, rating, stepper, textarea) plus the internal shell components, and full token sets for the six new theme files.
- **Example Apps:** 26 Storybook example pages across four domains (biotech marketing site, CRM, ecommerce, project management), each rendering its full source in the docs, plus `src/stories/examples/DEPARTURES.md` — a gap analysis of every place those examples had to reach outside the library.
- **Internal shell components:** AppShell, TopBar, Footer, PageHeader, and SectionHeader back the example apps. They ship with tests and stories but are deliberately **not exported** from the package yet.
- **Testing:** story and unit coverage for Heading and Text.

### Removed

- The `teal`, `teal-dark`, `cyberpunk`, and `cyberpunk-dark` themes, along with their Style Dictionary configs and token sources.
- The ten standalone page-composition stories (App Shell, Article Page, Empty State, Footer, Header, Marketing Hero, Settings Page, Sidebar Layout, Sign-In Form, Simple Form), superseded by the four example apps.

## [0.2.0] - 2026-07-24

### Changed

- **BREAKING — Namespaced CSS classes:** the component class prefix changed from `rudiment-` to `rudi-` (e.g. `.rudiment-card__header` → `.rudi-card__header`). Any consumer styles or selectors targeting `.rudiment-*` classes must be updated.
- **BREAKING — Namespaced design tokens:** the CSS custom property prefix changed from `--token-` to `--rudi-` (e.g. `var(--token-color-brand-primary)` → `var(--rudi-color-brand-primary)`). Any consumer overrides or theming referencing `--token-*` variables must be updated. This affects all six built-in themes.
- **BREAKING — Namespaced component exports:** every exported component and its prop/data types are now prefixed with `Rudi` (e.g. `Button` → `RudiButton`, `ButtonProps` → `RudiButtonProps`, `Card` → `RudiCard`). The re-exported React Aria primitives are also aliased (`Separator` → `RudiSeparator`, `SubmenuTrigger` → `RudiSubmenuTrigger`). Update imports accordingly: `import { RudiButton } from 'rudiment-ui'`. Hooks (`useLoadingButton`, `useChartTheme`) and the `cn` utility are unchanged.
- Replaced hardcoded transition values across component CSS files with motion tokens

### Added

- **UI Components:** Badge, Tag, Avatar, Card (slot-based with Header/Body/Footer), Icon (Iconify integration), NavItem, ProgressBar, StatCard
- **Design Tokens:** Surface tokens (base, raised, sunken, overlay), data visualization color ramp (8-color categorical palette), motion tokens (duration and easing primitives)
- **Runtime Theming:** CSS custom property scoping via `data-theme` attribute with dual Style Dictionary build
- **Page Examples:** 10 full-page compositions (App Shell, Settings Page, Sign-In Form, Marketing Hero, Sidebar Layout, Article Page, Simple Form, Empty State, Header, Footer) updated to use new components (Avatar, Badge, NavItem, Icon)
- **Documentation:** Component guidelines for all new components, accessibility docs for ProgressBar, Icon, Tag, and NavItem

## [0.1.0] - 2026-03-31

### Added

- **UI Components:** Button, Input, Checkbox, CheckboxGroup, Select, Dialog, Switch, RadioGroup, Tooltip, Alert, IconButton
- **Typography:** Heading, Text, Prose
- **Layout Primitives:** Box, Stack, Cluster, Grid, Sidebar, Center, Cover, Switcher
- **Design Tokens:** Three-tier architecture (primitive, semantic, component) via Style Dictionary
- **Accessibility:** React Aria integration with full keyboard and screen reader support
- **Testing:** Vitest test suite with vitest-axe accessibility checks
- **Documentation:** Storybook with autodocs, interactive controls, and example pages
- **Theming:** Light and dark mode support via semantic token layer
