import { sectionIds } from '../config/links'
import { aiBuilds, liveSites, liveWorkIntro } from '../content/work'
import { Icon } from '../components/ui/Icon'
import { Chip, SectionContainer, SectionHeading } from '../components/ui/primitives'
import { RevealOnScroll } from '../components/ui/RevealOnScroll'
import { useSnapCarousel } from '../hooks/useSnapCarousel'
import './styles/gallery.css'

/**
 * Live work: public builds in browser frames with their real links; the
 * confidential engagement shows no identifying details; the two AI builds are
 * shown with their own descriptions (the Voice AI widget is marked as the
 * demonstration it is), not as production evidence.
 */
export function LiveWebsitesSection() {
  const { trackRef, prev, next } = useSnapCarousel()

  return (
    <SectionContainer id={sectionIds.works} labelledBy="works-title" tone="base" className="gallery sites">
      <div className="gallery__head">
        <RevealOnScroll variant="clip">
          <SectionHeading id="works-title" eyebrow={liveWorkIntro.eyebrow} title={liveWorkIntro.title} intro={liveWorkIntro.intro} />
        </RevealOnScroll>
        <div className="carousel-nav">
          <button type="button" className="carousel-nav__btn" onClick={prev} aria-label="Previous sites">
            <Icon name="arrowRight" size={18} className="flip-x" />
          </button>
          <button type="button" className="carousel-nav__btn" onClick={next} aria-label="Next sites">
            <Icon name="arrowRight" size={18} />
          </button>
        </div>
      </div>

      <ul ref={trackRef} className="sites__track" aria-label="Websites and funnels">
        {liveSites.map((s) => (
          <li key={s.id} className={`site site--${s.kind}`}>
            <div className="site__browser" aria-hidden="true">
              <div className="site__bar">
                <span className="site__dots">
                  <i />
                  <i />
                  <i />
                </span>
                <span className="site__url">{s.domain}</span>
              </div>
              <div className="site__screen">
                <span className="site__overline">{s.overline}</span>
                <strong className="site__brand">{s.name}</strong>
                <span className="site__decor">
                  <span />
                  <span />
                  <span />
                </span>
              </div>
            </div>
            <div className="site__body">
              <p className="site__type">{s.type}</p>
              <h3 className="site__name">{s.name}</h3>
              <p className="site__desc">{s.description}</p>
              <div className="site__foot">
                {s.href ? (
                  <>
                    <span className="site__domain">
                      {s.domain}
                      {s.path}
                    </span>
                    <a className="text-link" href={s.href} target="_blank" rel="noopener noreferrer">
                      <span>Visit</span>
                      <Icon name="external" size={15} className="btn__icon" />
                      <span className="visually-hidden"> {s.name} (opens in a new tab)</span>
                    </a>
                  </>
                ) : (
                  <>
                    <span className="site__domain">Client website withheld</span>
                    <span className="site__private" aria-label="Client website withheld for confidentiality">
                      <Icon name="shield" size={15} />
                      Private project
                    </span>
                  </>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div className="ai-builds">
        <p className="ai-builds__label">AI builds</p>
        <div className="ai-builds__grid">
          {aiBuilds.map((b, i) => (
            <RevealOnScroll key={b.id} variant="rise" delay={i * 0.08} className="ai-build">
              <div className="ai-build__tags">
                {b.tags.map((t) => (
                  <Chip key={t}>{t}</Chip>
                ))}
                {'badge' in b && <Chip tone="muted">{b.badge}</Chip>}
              </div>
              <h3 className="ai-build__title">{b.title}</h3>
              <p>{b.description}</p>
              {'href' in b ? (
                <a className="text-link" href={b.href} target="_blank" rel="noopener noreferrer">
                  <span>Visit</span>
                  <Icon name="external" size={15} className="btn__icon" />
                  <span className="visually-hidden"> {b.title} (opens in a new tab)</span>
                </a>
              ) : (
                <p className="ai-build__availability">{b.availability}</p>
              )}
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </SectionContainer>
  )
}
