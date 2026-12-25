import { useState } from 'react'
import { links, sectionIds } from '../config/links'
import { engagementCta, engagements, packagesIntro } from '../content/services'
import { Icon } from '../components/ui/Icon'
import { InteractiveCard, PrimaryButton, SecondaryButton, SectionContainer, SectionHeading, TextLink } from '../components/ui/primitives'
import { RevealOnScroll } from '../components/ui/RevealOnScroll'
import { Tabs } from '../components/ui/Tabs'
import { panelId, tabId } from '../components/ui/tabIds'
import './styles/engagements.css'

type View = 'for' | 'deliverables' | 'terms'
const VIEWS: { id: View; label: string }[] = [
  { id: 'for', label: "Who it's for" },
  { id: 'deliverables', label: 'Deliverables' },
  { id: 'terms', label: 'Timing' },
]

function Engagement({ e, index }: { e: (typeof engagements)[number]; index: number }) {
  const [view, setView] = useState<View>('deliverables')
  const base = `eng-${e.id}`
  const Button = e.featured ? PrimaryButton : SecondaryButton

  return (
    <InteractiveCard className="engagement" tone={e.featured ? 'raised' : 'default'}>
      <div className="engagement__top">
        <p className={`engagement__tag${e.featured ? ' engagement__tag--featured' : ''}`}>{e.tag}</p>
        <span className="engagement__n" aria-hidden="true">
          0{index + 1}
        </span>
      </div>
      <h3 className="engagement__title">{e.title}</h3>

      <Tabs idBase={base} items={VIEWS} value={view} onChange={(v) => setView(v as View)} label={`${e.title} details`} className="engagement__tabs" />

      <div className="engagement__views">
        {VIEWS.map((v) => (
          <div key={v.id} role="tabpanel" id={panelId(base, v.id)} aria-labelledby={tabId(base, v.id)} hidden={view !== v.id} className="engagement__view">
            {v.id === 'for' && <p>{e.forWho}</p>}
            {v.id === 'deliverables' && (
              <ul className="engagement__list">
                {e.deliverables.map((d) => (
                  <li key={d}>
                    <Icon name="check" size={16} />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            )}
            {v.id === 'terms' && <p className="engagement__terms">{e.terms}</p>}
          </div>
        ))}
      </div>

      <div className="engagement__foot">
        <p className="engagement__terms-inline">{e.terms}</p>
        <ul className="engagement__related" aria-label={`${e.title}: service details`}>
          {e.related.map((r) => (
            <li key={r.href}>
              <TextLink href={r.href} event={{ name: 'service_interest_click', params: { location: 'packages', engagement: e.id } }}>
                {r.label}
              </TextLink>
            </li>
          ))}
        </ul>
        <Button href={links.bookCall} event={{ name: 'booking_intent', params: { location: 'packages', engagement: e.id } }}>
          {engagementCta}
        </Button>
      </div>
    </InteractiveCard>
  )
}

/** Ways to work together: three engagements, explorable by audience, deliverables and timing. */
export function EngagementSection() {
  return (
    <SectionContainer id={sectionIds.packages} labelledBy="packages-title" tone="glow" className="engagements">
      <RevealOnScroll variant="clip">
        <SectionHeading id="packages-title" eyebrow={packagesIntro.eyebrow} title={packagesIntro.title} intro={packagesIntro.intro} align="split" />
      </RevealOnScroll>
      <div className="engagements__grid">
        {engagements.map((e, i) => (
          <RevealOnScroll key={e.id} variant="rise" delay={i * 0.1} className={e.featured ? 'engagements__featured' : undefined}>
            <Engagement e={e} index={i} />
          </RevealOnScroll>
        ))}
      </div>
    </SectionContainer>
  )
}
