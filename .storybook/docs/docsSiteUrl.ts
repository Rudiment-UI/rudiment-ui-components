const DOCS_SITE = 'https://rudimentui.netlify.app'

/**
 * The docs site page for a story title, e.g. `Components/Elements/IconButton`
 * -> `/components/icon-button`. The slug rule matches `kebab` in
 * rudiment-docs/scripts/sync/text.mjs.
 */
export function docsSiteUrl(title: string): string {
  const [section, ...rest] = title.split('/')
  const slug = rest
    .at(-1)!
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .toLowerCase()
    .replace(/^-|-$/g, '')
  return `${DOCS_SITE}/${section.toLowerCase()}/${slug}`
}
