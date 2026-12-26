import { useEffect } from 'react'
import type { Preview } from '@storybook/react'
import { useArgs } from 'storybook/preview-api'
import { create } from 'storybook/theming/create'
import '../src/app.css'
import { brand, fonts } from './brand/brand'
import { colorScheme, THEMES } from './docs/themes'
import { AutodocsPage } from './docs/AutodocsPage'
import { VIEWPORTS } from './viewports'
import { stripActionStubs } from './docs/sourceTransform'
import { withDevicePreview } from './docs/withDevicePreview'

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
      // Summary, docs site link, primary example and controls.
      page: AutodocsPage,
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
          'Welcome',
          // Categories in task order; components alphabetical within each.
          'Components',
          [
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
          'Typography',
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
        const root = document.documentElement
        root.setAttribute('data-theme', theme)
        root.style.colorScheme = colorScheme(theme)
        return () => {
          root.removeAttribute('data-theme')
          root.style.colorScheme = ''
        }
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
