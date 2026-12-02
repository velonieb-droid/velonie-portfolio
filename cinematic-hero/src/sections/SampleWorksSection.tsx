import { useState } from 'react'
import { sectionIds } from '../config/links'
import { useSnapCarousel } from '../hooks/useSnapCarousel'
import { sampleWorks, sampleWorksIntro, type SampleWork } from '../content/work'
import { Icon } from '../components/ui/Icon'
import { Modal } from '../components/ui/Modal'
import { Chip, SectionContainer, SectionHeading } from '../components/ui/primitives'
import { RevealOnScroll } from '../components/ui/RevealOnScroll'
import './styles/gallery.css'

/** Sample works: screenshots in a depth carousel, each opening in a lightbox. */
export function SampleWorksSection() {
  const { trackRef, prev, next } = useSnapCarousel()
  const [open, setOpen] = useState<SampleWork | null>(null)

  return (
    <SectionContainer id={sectionIds.sampleWorks} labelledBy="sample-works-title" tone="panel" className="gallery">
      <div className="gallery__head">
        <RevealOnScroll variant="clip">
          <SectionHeading id="sample-works-title" eyebrow={sampleWorksIntro.eyebrow} title={sampleWorksIntro.title} intro={sampleWorksIntro.intro} />
        </RevealOnScroll>
        <div className="carousel-nav">
          <button type="button" className="carousel-nav__btn" onClick={prev} aria-label="Previous screenshots">
            <Icon name="arrowRight" size={18} className="flip-x" />
          </button>
          <button type="button" className="carousel-nav__btn" onClick={next} aria-label="Next screenshots">
            <Icon name="arrowRight" size={18} />
          </button>
        </div>
      </div>

      <ul ref={trackRef} className="shots" aria-label="Sample work screenshots">
        {sampleWorks.map((w) => (
          <li key={w.id} className="shot">
            <button type="button" className="shot__open" onClick={() => setOpen(w)} aria-label={`View full screenshot: ${w.title}`}>
              <span className="shot__frame">
                <img src={w.image.src} width={w.image.width} height={w.image.height} alt={w.alt} loading="lazy" decoding="async" />
                <span className="shot__zoom" aria-hidden="true">
                  <Icon name="expand" size={18} />
                  View full
                </span>
              </span>
            </button>
            <div className="shot__body">
              <p className="shot__platform">{w.platform}</p>
              <h3 className="shot__title">{w.title}</h3>
              <p className="shot__desc">{w.description}</p>
              <div className="shot__tags">
                {w.tags.map((t) => (
                  <Chip key={t}>{t}</Chip>
                ))}
              </div>
            </div>
          </li>
        ))}
      </ul>

      <Modal open={!!open} onClose={() => setOpen(null)} label={open ? `Screenshot: ${open.title}` : 'Screenshot'} className="modal--image">
        {open && (
          <figure className="lightbox">
            <img src={open.image.src} width={open.image.width} height={open.image.height} alt={open.alt} />
            <figcaption>
              <strong>{open.title}</strong>
              <span>{open.description}</span>
            </figcaption>
          </figure>
        )}
      </Modal>
    </SectionContainer>
  )
}
