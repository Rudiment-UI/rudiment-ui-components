// Served by scripts/entries/vitest-plugin.mjs to the `browser` test project.
declare module 'virtual:component-styles' {
  /** The full stylesheet. */
  export const full: string
  /** The stylesheet of every import path, and `tokens`. */
  export const styles: Record<string, string>
  /** For each story file: the paths of the components it renders, and the tokens it uses itself. */
  export const stories: Record<string, { paths: string[]; tokens: string }>
}
