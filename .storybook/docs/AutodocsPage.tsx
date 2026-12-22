import { useContext } from 'react'
import {
  Controls,
  Description,
  DocsContext,
  Heading,
  Primary,
  Subtitle,
  Title,
  useOf,
} from '@storybook/addon-docs/blocks'
import { docsSiteUrl } from './docsSiteUrl'
import './docs-blocks.css'

/**
 * The page every component, layout, typography and pattern entry renders:
 * summary, link to the docs site, primary example, and the props its controls
 * change. Guidelines, tokens and the full set of examples are on the docs site.
 * The other stories are in the sidebar.
 */
export function AutodocsPage() {
  const { preparedMeta } = useOf('meta', ['meta'])
  // The story <Primary /> renders: the first autodocs story in file order.
  // (csfFile.stories is keyed alphabetically, so it can't be used for this.)
  const primary = useContext(DocsContext)
    .componentStories()
    .find((story) => story.tags.includes('autodocs'))
  const isRecipe = preparedMeta.title.startsWith('Patterns/')

  return (
    <>
      <Title />
      <Subtitle />
      <Description />
      <p>
        <a href={docsSiteUrl(preparedMeta.title)}>Read the full documentation</a>
      </p>
      {primary && <Description of={primary.moduleExport} />}
      <Primary />
      {!isRecipe && (
        <>
          <Heading>API reference</Heading>
          {/* The stock prop table is ~660px wide; scroll it, not the page. */}
          <div className="sb-api">
            <Controls />
          </div>
        </>
      )}
    </>
  )
}
