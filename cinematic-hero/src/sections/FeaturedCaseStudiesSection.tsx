import { useId, useState } from 'react'
import { sectionIds } from '../config/links'
import { featuredCases, featuredIntro, type FeaturedCase } from '../content/evidence'
import { Icon } from '../components/ui/Icon'
import { MediaPlayer } from '../components/ui/MediaPlayer'
import { Chip, PrimaryButton, SectionContainer, SectionHeading } from '../components/ui/primitives'
import { RevealOnScroll } from '../components/ui/RevealOnScroll'
import './styles/cases.css'

function CaseRow({ c, flip }: { c: FeaturedCase; flip: boolean }) {
  const [open, setOpen] = useState(false)
  const detailsId = useId()

  return (
    <article className="case" data-flip={flip} aria-labelledby={`case-${c.index}`}>
      <RevealOnScroll variant="focus" className="case__media">
        <div className="case__frame">
          <MediaPlayer video={c.video} label={c.videoLabel} aspect="9/16" meta="30-sec overview" downloadName="case study overview" />
        </div>
      </RevealOnScroll>

      <RevealOnScroll variant={flip ? 'slide-right' : 'slide-left'} delay={0.08} className="case__body">
        <p className="case__kind">
          <span>{c.index}</span> / {c.kind}
        </p>
        <h3 id={`case-${c.index}`} className="case__title">
          {c.title}
        </h3>
        <p className="case__summary">{c.summary}</p>

        <ul className="case__figures" aria-label="Documented figures">
          {c.figures.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>

        <p className="case__status">
          <span className="case__status-dot" aria-hidden="true" />
          {c.status}
        </p>

        <button type="button" className="case__toggle" aria-expanded={open} aria-controls={detailsId} onClick={() => setOpen((v) => !v)}>
          <Icon name="plus" size={16} />
          {open ? 'Hide scope & status' : 'Scope & status'}
        </button>
        <div id={detailsId} className="case__details" data-open={open} inert={!open}>
          <div className="case__details-clip">
            <p className="case__note">{c.note}</p>
            <div className="case__tech" aria-label="Technologies">
              {c.technologies.map((t) => (
                <Chip key={t}>{t}</Chip>
              ))}
            </div>
          </div>
        </div>

        <PrimaryButton href={c.href} event={{ name: 'service_interest_click', params: { case_study: c.index } }}>
          {c.cta}
        </PrimaryButton>
      </RevealOnScroll>
    </article>
  )
}

/** Featured evidence: three case studies as an editorial sequence, not a card grid. */
export function FeaturedCaseStudiesSection() {
  return (
    <SectionContainer id={sectionIds.featuredWork} labelledBy="featured-proof-title" tone="base" className="cases">
      <RevealOnScroll variant="clip">
        <SectionHeading id="featured-proof-title" eyebrow={featuredIntro.eyebrow} title={featuredIntro.title} intro={featuredIntro.intro} align="split" />
      </RevealOnScroll>
      <div className="cases__list">
        {featuredCases.map((c, i) => (
          <CaseRow key={c.index} c={c} flip={i % 2 === 1} />
        ))}
      </div>
      <p className="cases__disclaimer">{featuredIntro.disclaimer}</p>
    </SectionContainer>
  )
}
