import { links } from '../config/links'
import { TechnologyStrip } from './TechnologyStrip'

const ArrowIcon = () => (
  <svg className="btn__icon" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false">
    <path d="M4 10h11m-4.5-4.5L15 10l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export function HeroContent() {
  return (
    <div className="hero-copy">
      <p className="hero-copy__eyebrow enter enter--eyebrow">
        CRM SYSTEMS <span className="sep">•</span> AI <span className="sep">•</span> AUTOMATION <span className="sep">•</span> WEBSITES
      </p>

      {/* Masked reveal: each line rises from behind a stationary clip edge. */}
      <h1 className="hero-copy__title" id="hero-title">
        <span className="hero-copy__line">
          <span className="hero-copy__line-inner enter enter--line-1">From first inquiry to </span>
        </span>
        <span className="hero-copy__line">
          <span className="hero-copy__line-inner hero-copy__accent enter enter--line-2">booked work.</span>
        </span>
      </h1>

      <p className="hero-copy__lede enter enter--lede">
        I build and connect CRM, AI, websites and workflow automation systems that help service businesses capture
        inquiries, follow up consistently and keep every customer handoff on track.
      </p>

      <div className="hero-copy__actions">
        <a className="btn btn--primary enter enter--cta-1" href={links.bookCall} data-booking-cta="">
          <span>Book a Systems Call</span>
          <ArrowIcon />
        </a>
        <a className="btn btn--ghost enter enter--cta-2" href={links.work}>
          <span>Explore My Work</span>
        </a>
      </div>

      <TechnologyStrip />
    </div>
  )
}
