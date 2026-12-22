import { useContext, type MouseEvent } from 'react'
import { DocsContext } from '@storybook/addon-docs/blocks'
import { NAVIGATE_URL } from 'storybook/internal/core-events'
import { lockupHtml } from './brand'
import './welcome-hero.css'

/** The Welcome page. Storybook-only, so it never reaches the library build. */
export function WelcomeHero() {
  return (
    // `sb-unstyled` keeps the docs prose styles off.
    <div className="sbb-welcome sb-unstyled">
      <div className="sbb-hero">
        <div className="sbb-copy">
          <div>
            <p className="sbb-eyebrow">Rudiment UI · Storybook</p>
            {/* Replaces the eyebrow on narrow screens, where the sidebar lockup is hidden. */}
            <div className="sbb-lockup" dangerouslySetInnerHTML={{ __html: lockupHtml('light') }} />
            <h1 className="sbb-title">
              Build from
              <br />
              the rudiments<span className="sbb-title-point">.</span>
            </h1>
          </div>
          <p className="sbb-lede">
            This is the workbench for trying components. The documentation has its own site.
          </p>
          <div className="sbb-actions">
            <a className="sbb-btn sbb-btn--primary" href="https://rudimentui.netlify.app" target="_top">
              <span>Read the docs</span>
              <ButtonIcon path="M5 11 11 5M6 5h5v5" />
            </a>
            <StoryLink />
          </div>
        </div>
        <figure className="sbb-plate">
          <ConstructionMark />
        </figure>
      </div>

      <section className="sbb-tools" aria-labelledby="sbb-tools-title">
        <h2 id="sbb-tools-title">In this Storybook</h2>
        <div className="sbb-cols">
          <div>
            <h3>Controls</h3>
            <p>
              Open a story, then change its props in the <b>Controls</b> panel.
            </p>
          </div>
          <div>
            <h3>Themes</h3>
            <p>Choose a theme from the theme menu in the toolbar.</p>
          </div>
          <div>
            <h3>Accessibility</h3>
            <p>
              In a story, the <b>Accessibility</b> tab lists automated check results. They find only
              some problems.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}

/**
 * Opens the Button story without reloading Storybook. The `href` is relative to
 * iframe.html, so a modified click opens the whole of Storybook in a new tab.
 */
function StoryLink() {
  const path = '?path=/story/components-elements-button--default'
  const context = useContext(DocsContext) as unknown as {
    channel: { emit: (event: string, url: string) => void }
  }
  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    context.channel.emit(NAVIGATE_URL, path)
  }
  return (
    <a className="sbb-btn" href={`./${path}`} onClick={onClick}>
      <span>Try a component</span>
      <ButtonIcon path="M3 8h10M9 4l4 4-4 4" />
    </a>
  )
}

function ButtonIcon({ path }: { path: string }) {
  return (
    <span className="sbb-btn-icon" aria-hidden="true">
      <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
        <path d={path} />
      </svg>
    </span>
  )
}

/** The mark on its 32-unit construction grid, drawn at plate scale. */
function ConstructionMark() {
  const grid = []
  for (let n = 1; n < 32; n++) {
    const className = n % 8 === 0 ? 'sbb-grid sbb-grid--major' : 'sbb-grid'
    grid.push(
      <line key={`v${n}`} x1={n} y1={0} x2={n} y2={32} className={className} />,
      <line key={`h${n}`} x1={0} y1={n} x2={32} y2={n} className={className} />,
    )
  }
  return (
    <svg className="sbb-mark" viewBox="-2 -2 36 36" role="img" aria-label="The Rudiment mark built from a bar, an arc and a point">
      <g>{grid}</g>
      <circle cx="17" cy="15" r="6" className="sbb-guide" />
      <circle cx="17" cy="15" r="2" className="sbb-guide" />
      <line x1="9" y1="23" x2="27" y2="23" className="sbb-guide" />
      {/* Bar and arc in one path, so no seam shows where they meet. */}
      <path d="M9 9h8a6 6 0 0 1 6 6h-4a2 2 0 0 0-2-2h-4v10H9z" className="sbb-glyph" />
      <circle cx="20.5" cy="20.5" r="2.5" className="sbb-point" />
      <g className="sbb-labels" aria-hidden="true">
        <text x="5.6" y="16.4" textAnchor="end">BAR</text>
        <text x="24.4" y="8">ARC</text>
        <text x="25" y="21">POINT</text>
      </g>
    </svg>
  )
}
