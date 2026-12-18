import { useEffect } from 'react'
import type { Preview } from '@storybook/react'
import { useArgs } from 'storybook/preview-api'
import { create } from 'storybook/theming/create'
import '../src/app.css'
import { brand, fonts } from './brand/brand'
import { THEMES } from './docs/themes'
import { AutodocsPage } from './docs/AutodocsPage'
import { VIEWPORTS } from './viewports'
import { stripActionStubs } from './docs/sourceTransform'
import { withDevicePreview } from './docs/withDevicePreview'
import { listenForSearchScroll } from './search/scrollToHit'

listenForSearchScroll()

// Light docs theme so the "Show code" Source block renders the dark-on-light
// `lightSyntaxColors` palette. Without it the block falls back to the dark
// syntax palette (light tokens), which is illegible on the light code surface
// set in preview-head.html. Mirrors the light brand theme in manager.ts.
const docsTheme = create({
  base: 'light',
  fontBase: fonts.sans,
  fontCode: fonts.mono,
  colorPrimary: brand.ink,
  colorSecondary: brand.redDeep,
  appBg: brand.canvas,
  appContentBg: brand.surface,
  appPreviewBg: brand.surface,
  appBorderColor: brand.line,
  appBorderRadius: 12,
  textColor: brand.ink,
  textMutedColor: brand.muted,
  barBg: brand.surface,
  barTextColor: brand.muted,
  barSelectedColor: brand.redDeep,
})

const preview: Preview = {
  parameters: {
    docs: {
      theme: docsTheme,
      // Default autodocs plus each component's usage guidelines.
      page: AutodocsPage,
      // "On this page" outline on every docs page. Headings inside rendered
      // stories and live doc blocks (.docs-story) are skipped.
      toc: {
        title: 'On this page',
        headingSelector: 'h2, h3',
        ignoreSelector: '.docs-story *, .skip-toc, .sb-tokens *, .sb-matrix *',
      },
      // Code under every example, open by default, the way Tailwind shows it.
      canvas: { sourceState: 'shown' },
      // Action argTypes render as `onPress={() => {}}` in generated code. They
      // keep logging to the Actions panel, but readers shouldn't copy them.
      // `dynamic` shows the JSX a story renders rather than the story object.
      source: { type: 'dynamic', transform: stripActionStubs },
    },
    options: {
      categorySort: {
        order: ['Appearance', 'Content', 'Layout', 'State', 'Events'],
      },
      storySort: {
        order: [
          'Getting Started',
          [
            'Introduction',
            'All of Rudiment',
            'Installation',
            ['Vite', 'Next.js'],
            'Figma',
            'Theme',
            ['Token Architecture', 'Theming', 'Responsive Spacing'],
            'Guides',
            ['Accessibility', 'Performance', 'Tailwind CSS'],
            'AI',
            ['MCP Server', 'LLMs.txt'],
            'Roadmap',
            'Changelog',
          ],
          // Categories in task order; components alphabetical within each.
          'Components',
          [
            'Overview',
            'Guidelines',
            'Choosing Components',
            ['Dialog, Drawer or Popover', 'Select, ComboBox or Radios', 'Tooltip or Toggletip'],
            'Elements',
            'Forms',
            'Data',
            ['*', 'Charts'],
            'Feedback',
            'Navigation',
            'Overlays',
            'App Layout',
          ],
          'Layouts',
          ['Overview', '*'],
          'Typography',
          ['Overview', '*'],
          'Patterns',
          [
            'Validated Form',
            'Filterable Table',
            'Data States',
            'Confirm Dialog',
            'Settings Page',
            'Responsive Tabs',
            'Multi-Pane App',
            'Portfolio Dashboard',
            'Product Landing',
            'Patient Summary',
          ],
          // Demo apps built with Rudiment UI.
          'Showcase',
        ],
      },
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    // Fail the `storybook` test project on an accessibility violation. The addon's default only warns.
    a11y: { test: 'error' },
    // Device presets for the toolbar's viewport tool, named by spacing breakpoint.
    viewport: { options: VIEWPORTS },
  },
  globalTypes: {
    theme: {
      description: 'Color theme',
      toolbar: {
        title: 'Theme',
        icon: 'paintbrush',
        items: THEMES.map(({ value, title, icon }) => ({ value, title, icon })),
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: 'light',
  },
  decorators: [
    // Responsive examples opt in with `parameters.devicePreview`.
    withDevicePreview,
    (Story, context) => {
      const theme = context.globals.theme || 'light'
      useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme)
        return () => document.documentElement.removeAttribute('data-theme')
      }, [theme])
      // Full-bleed stories (AppShell, TopBar, Footer) sit flush to the frame.
      const fullscreen = context.parameters.layout === 'fullscreen'
      return (
        <div
          style={{
            padding: fullscreen ? 0 : '2rem',
            backgroundColor: 'var(--rudi-color-background-surface)',
            color: 'var(--rudi-color-text-default)',
            fontFamily: 'var(--rudi-font-family-sans)',
          }}
        >
          <Story />
        </div>
      )
    },
    // Sync controlled-prop args with onChange so form elements (Checkbox,
    // Switch, Input, RadioGroup, Select) remain interactive when a controlled
    // prop like `value`, `isSelected`, `selectedKey` or `page` is set in meta.args.
    (Story) => {
      const [args, updateArgs] = useArgs<Record<string, unknown>>()
      const hasIsSelected = 'isSelected' in args
      const hasValue = 'value' in args
      const hasSelectedKey = 'selectedKey' in args
      const hasPage = 'page' in args

      if (!hasIsSelected && !hasValue && !hasSelectedKey && !hasPage) {
        return <Story />
      }

      const originalOnChange = args.onChange as
        | ((v: unknown) => void)
        | undefined
      const originalOnSelectionChange = args.onSelectionChange as
        | ((v: unknown) => void)
        | undefined
      const originalOnPageChange = args.onPageChange as
        | ((v: unknown) => void)
        | undefined

      const override: Record<string, unknown> = {}

      if (hasIsSelected || hasValue) {
        override.onChange = (newValue: unknown) => {
          if (hasIsSelected) updateArgs({ isSelected: newValue })
          if (hasValue) updateArgs({ value: newValue })
          originalOnChange?.(newValue)
        }
      }

      if (hasSelectedKey) {
        override.onSelectionChange = (newValue: unknown) => {
          updateArgs({ selectedKey: newValue })
          originalOnSelectionChange?.(newValue)
        }
      }

      if (hasPage) {
        override.onPageChange = (newValue: unknown) => {
          updateArgs({ page: newValue })
          originalOnPageChange?.(newValue)
        }
      }

      return <Story args={{ ...args, ...override }} />
    },
  ],
}

export default preview
