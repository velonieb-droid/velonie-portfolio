import { useState, type CSSProperties } from 'react'
import { heroAssets } from '../assets/heroAssets'
import { sectionIds } from '../config/links'
import { about, background } from '../content/profile'
import { TrimmedImage } from '../components/TrimmedImage'
import { GlassCard, SectionContainer, SectionHeading } from '../components/ui/primitives'
import { RevealOnScroll } from '../components/ui/RevealOnScroll'
import './styles/about.css'

/** About: the approved crossed-arms portrait (already cached from the hero) with the published profile. */
export function AboutSection() {
  const { founder } = heroAssets
  return (
    <SectionContainer id={sectionIds.about} labelledBy="about-title" tone="glow" className="about">
      <div className="about__layout">
        <RevealOnScroll variant="focus" className="about__portrait">
          <figure className="portrait">
            <div className="portrait__glow" aria-hidden="true" />
            <img
              className="portrait__img"
              src={founder.src}
              crossOrigin="anonymous" /* shares the hero's cached CORS response */
              width={founder.width}
              height={founder.height}
              alt="Velonie Baluarte, arms crossed, wearing glasses and a dark shirt"
              loading="lazy"
              decoding="async"
            />
            <figcaption className="portrait__card">
              <TrimmedImage image={heroAssets.brand.vabLogo} alt="" height="1.7rem" />
              <span className="portrait__name">Velonie Baluarte</span>
              <span className="portrait__role">GHL CRM Specialist · Automation · Web &amp; AI Systems</span>
            </figcaption>
          </figure>
        </RevealOnScroll>

        <div className="about__copy">
          <RevealOnScroll variant="clip">
            <SectionHeading id="about-title" eyebrow={about.eyebrow} title={about.title} intro={about.intro} />
          </RevealOnScroll>
          <div className="about__cards">
            {about.cards.map((c, i) => (
              <RevealOnScroll key={c.title} variant="rise" delay={i * 0.08}>
                <GlassCard as="article" className="about__card">
                  <h3>{c.title}</h3>
                  <p>{c.body}</p>
                </GlassCard>
              </RevealOnScroll>
            ))}
          </div>
          <p className="about__location">{about.location}</p>
        </div>
      </div>
    </SectionContainer>
  )
}

/**
 * Career story: a progression from engineering project delivery to digital
 * systems. Chronological left → right; the track shifts from engineering steel
 * to electric blue as the work moves into CRM and automation.
 */
export function CareerTimelineSection() {
  const entries = [...background.timeline].reverse() // oldest → newest
  const [current, setCurrent] = useState(entries.length - 1)
  const e = entries[current]

  return (
    <SectionContainer id={sectionIds.background} labelledBy="background-title" tone="base" className="career">
      <RevealOnScroll variant="clip">
        <SectionHeading id="background-title" eyebrow={background.eyebrow} title={background.title} intro={background.intro} align="split" />
      </RevealOnScroll>

      <div className="career__layout">
        <div className="career__timeline">
          <ol className="career__track" style={{ '--sel': current, '--n': entries.length } as CSSProperties} aria-label="Career timeline">
            {entries.map((x, i) => (
              <li key={x.period}>
                <button
                  type="button"
                  className={`career__node career__node--${x.track}`}
                  aria-pressed={i === current}
                  aria-controls="career-detail"
                  onClick={() => setCurrent(i)}
                >
                  <span className="career__dot" aria-hidden="true" />
                  <span className="career__period">{x.period}</span>
                  <span className="career__role-short">{x.role}</span>
                </button>
              </li>
            ))}
          </ol>

          <article id="career-detail" className={`career__detail career__detail--${e.track}`} aria-live="polite" key={e.period}>
            <p className="career__detail-period">{e.period}</p>
            <h3 className="career__detail-role">{e.role}</h3>
            <p>{e.body}</p>
          </article>
        </div>

        <RevealOnScroll variant="slide-right" className="career__applies">
          <GlassCard as="aside" tone="accent">
            <h3>{background.applies.title}</h3>
            {background.applies.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </GlassCard>
        </RevealOnScroll>
      </div>
    </SectionContainer>
  )
}
