import { useState, type CSSProperties } from 'react'
import { sectionIds } from '../config/links'
import { stackGroups, stackIntro } from '../content/profile'
import { TechnologyLogo } from '../components/ui/TechnologyLogo'
import { SectionContainer, SectionHeading } from '../components/ui/primitives'
import { RevealOnScroll } from '../components/ui/RevealOnScroll'
import './styles/stack.css'

const N = stackGroups.length
/** Category nodes evenly around the hub (degrees, 0 = top). */
const angle = (i: number) => (360 / N) * i - 90

/**
 * Technology ecosystem: the operating habit at the hub, the stack's real
 * categories around it. Selecting a category lights its link and shows its
 * tools (official logos only where supplied; text labels otherwise).
 */
export function TechnologyStackSection() {
  const [current, setCurrent] = useState(stackGroups[0].id)
  const group = stackGroups.find((g) => g.id === current) ?? stackGroups[0]

  return (
    <SectionContainer id={sectionIds.stack} labelledBy="stack-title" tone="deep" className="stack">
      <RevealOnScroll variant="clip">
        <SectionHeading id="stack-title" eyebrow={stackIntro.eyebrow} title={stackIntro.title} intro={stackIntro.intro} align="split" />
      </RevealOnScroll>

      <div className="stack__layout">
        <RevealOnScroll variant="scale" className="eco">
          <svg className="eco__lines" viewBox="-100 -100 200 200" aria-hidden="true" focusable="false">
            <circle className="eco__orbit" r="72" />
            <circle className="eco__orbit eco__orbit--inner" r="40" />
            {stackGroups.map((g, i) => {
              const a = (angle(i) * Math.PI) / 180
              return (
                <line
                  key={g.id}
                  className={`eco__spoke${g.id === current ? ' is-active' : ''}`}
                  x1={Math.cos(a) * 26}
                  y1={Math.sin(a) * 26}
                  x2={Math.cos(a) * 72}
                  y2={Math.sin(a) * 72}
                  pathLength={100}
                />
              )
            })}
          </svg>
          <div className="eco__hub">
            <span>Map</span>
            <span>Build</span>
            <span>Test</span>
            <span>Document</span>
          </div>
          <div role="group" aria-label="Stack categories" className="eco__nodes">
            {stackGroups.map((g, i) => (
              <button
                key={g.id}
                type="button"
                className="eco__node"
                aria-pressed={g.id === current}
                aria-controls="stack-detail"
                style={{ '--a': `${angle(i)}deg` } as CSSProperties}
                onClick={() => setCurrent(g.id)}
              >
                {g.title}
              </button>
            ))}
          </div>
        </RevealOnScroll>

        <div id="stack-detail" className="stack__detail" aria-live="polite" key={group.id}>
          <h3 className="stack__title">{group.title}</h3>
          <p className="stack__copy">{group.copy}</p>
          <ul className="stack__items" aria-label={`${group.title} tools`}>
            {group.items.map((item, i) => (
              <li key={item.name} style={{ '--i': i } as CSSProperties}>
                <TechnologyLogo name={item.name} logo={item.logo} />
              </li>
            ))}
          </ul>
          <p className="stack__source">Listed on the homepage under: {group.source}</p>
        </div>
      </div>
    </SectionContainer>
  )
}
