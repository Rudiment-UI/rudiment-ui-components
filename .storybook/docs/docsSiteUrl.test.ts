import { docsSiteUrl } from './docsSiteUrl'

it.each([
  ['Components/Elements/Button', '/components/button'],
  ['Components/Elements/FloatingActionButton', '/components/floating-action-button'],
  ['Components/Data/Charts/BarChart', '/components/bar-chart'],
  ['Layouts/Stack', '/layouts/stack'],
  ['Typography/Heading', '/typography/heading'],
  ['Patterns/Multi-Pane App', '/patterns/multi-pane-app'],
  ['Patterns/Validated Form', '/patterns/validated-form'],
])('%s links to %s', (title, path) => {
  expect(docsSiteUrl(title)).toBe(`https://rudimentui.netlify.app${path}`)
})
