import { useState } from 'react'
import {
  RudiOption,
  RudiSelect,
  RudiStack,
  RudiTab,
  RudiTabList,
  RudiTabPanel,
  RudiTabs,
  RudiText,
} from '../../index'
import './ResponsiveTabs.css'

const sections = [
  { id: 'overview', name: 'Overview', body: 'Rates, fees and the amount you receive.' },
  { id: 'history', name: 'Rate history', body: 'How the rate moved over the last five years.' },
  { id: 'alerts', name: 'Rate alerts', body: 'Get an email when the rate reaches your target.' },
  { id: 'transfers', name: 'Recent transfers', body: 'Transfers you sent in the last 90 days.' },
  { id: 'recipients', name: 'Saved recipients', body: 'People and businesses you have paid before.' },
]

/**
 * Tabs that become a select on small screens. Both controls share one
 * `selected` value, and the stylesheet shows one at a time, so the server
 * HTML is right at every width and nothing shifts on load. `display: none`
 * also takes the hidden control out of the tab order and away from screen
 * readers.
 */
export function ResponsiveTabs() {
  const [selected, setSelected] = useState('overview')

  return (
    <RudiTabs selectedKey={selected} onSelectionChange={(key) => setSelected(String(key))}>
      <RudiStack>
        <div className="responsive-tabs__select">
          <RudiSelect
            label="Section"
            items={sections}
            selectedKey={selected}
            onSelectionChange={(key) => key != null && setSelected(String(key))}
          >
            {(item) => <RudiOption key={item.id}>{item.name}</RudiOption>}
          </RudiSelect>
        </div>
        <div className="responsive-tabs__tabs">
          <RudiTabList aria-label="Section">
            {sections.map((section) => (
              <RudiTab key={section.id} id={section.id}>
                {section.name}
              </RudiTab>
            ))}
          </RudiTabList>
        </div>
        {sections.map((section) => (
          <RudiTabPanel key={section.id} id={section.id}>
            <RudiText noMargin>{section.body}</RudiText>
          </RudiTabPanel>
        ))}
      </RudiStack>
    </RudiTabs>
  )
}
