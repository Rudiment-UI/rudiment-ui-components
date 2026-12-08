// The README banner's panels: one piece of UI, rendered by the real components
// in two themes, so only the tokens differ between them.
import { createRoot } from 'react-dom/client'
import {
  RudiBadge,
  RudiButton,
  RudiCard,
  RudiCluster,
  RudiHeading,
  RudiInput,
  RudiProgressBar,
  RudiStack,
  RudiSwitch,
} from '../../src/index'

function Panel({ theme, label }: { theme?: string; label: string }) {
  return (
    <figure className="theme">
      <figcaption>{label}</figcaption>
      <div data-theme={theme}>
        <RudiCard padding="lg">
          <RudiCard.Body>
            <RudiStack space="content">
              <RudiCluster justify="space-between" align="center">
                <RudiHeading level={2} size={5} noMargin>New project</RudiHeading>
                <RudiBadge variant="success">Active</RudiBadge>
              </RudiCluster>
              <RudiInput label="Name" defaultValue="Paradiddle" />
              <RudiProgressBar label="Setup" value={72} showValueLabel />
              <RudiSwitch defaultSelected>Notify the team</RudiSwitch>
              <RudiCluster>
                <RudiButton>Create</RudiButton>
                <RudiButton variant="secondary">Cancel</RudiButton>
              </RudiCluster>
            </RudiStack>
          </RudiCard.Body>
        </RudiCard>
      </div>
    </figure>
  )
}

createRoot(document.getElementById('panels')!).render(
  <>
    <Panel label="default" />
    <Panel theme="soft-dark" label="soft-dark" />
  </>,
)
