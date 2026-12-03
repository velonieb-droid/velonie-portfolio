import { useState, type CSSProperties } from 'react'
import { Icon } from '../../../components/ui/Icon'
import { IconBadge } from '../../../components/ui/primitives'
import { RevealOnScroll } from '../../../components/ui/RevealOnScroll'
import { capabilities, capabilitiesIntro, ids } from '../data/content'
import { WdHeading, WdSection } from './parts'
import { wdTrack } from '../analytics'

/*
 * "What We Build": six capability cards in a bento grid. Each card is a
 * disclosure: the whole card is the button (stretched over it), and opening
 * it reveals what the capability includes. One open at a time; Escape closes.
 * Every card has its own small line illustration that draws in on hover/open.
 */

/** Minimal line illustrations, one per capability (decorative). */
const ART: Record<string, string[]> = {
  'website-development': ['M8 10h84v56H8z', 'M8 20h84', 'M16 30h28M16 38h20M16 46h24', 'M56 30h28v24H56z'],
  'landing-pages': ['M24 6h52v64H24z', 'M32 16h36M32 24h26', 'M32 50h36v10H32z', 'M50 34v8'],
  'booking-inquiry': ['M14 12h72v54H14z', 'M14 26h72', 'M30 6v12M70 6v12', 'M26 36h8M46 36h8M66 36h8M26 50h8M46 50h8', 'M64 48l5 5 9-10'],
  'responsive-design': ['M6 14h62v42H6z', 'M2 62h70', 'M76 26h20v38H76z', 'M84 58h4'],
  'conversion-layouts': ['M50 66a28 28 0 1 0 0-56 28 28 0 0 0 0 56z', 'M50 52a14 14 0 1 0 0-28 14 14 0 0 0 0 28z', 'M50 40h.1', 'M84 8 54 36'],
  'functionality-integrations': ['M8 30h22v18H8zM70 12h22v18H70zM70 48h22v18H70z', 'M30 39h14c6 0 8-18 14-18h12', 'M44 39c6 0 8 18 14 18h12'],
}

export function WebsiteCapabilities() {
  const [open, setOpen] = useState<string | null>(null)

  const toggle = (id: string) => {
    const next = open === id ? null : id
    setOpen(next)
    wdTrack.card(id, next === id ? 'expand' : 'collapse')
  }

  return (
    <WdSection id={ids.capabilities} atmos="services" labelledBy="wd-cap-title" className="wd-caps">
      <WdHeading id="wd-cap-title" eyebrow={capabilitiesIntro.eyebrow} title={capabilitiesIntro.title} intro={capabilitiesIntro.intro} />
      <ul className="wd-caps__grid">
        {capabilities.map((c, i) => {
          const isOpen = open === c.id
          const panel = `wd-cap-${c.id}`
          return (
            <RevealOnScroll as="li" key={c.id} variant={i % 2 ? 'rise' : 'focus'} delay={(i % 3) * 0.08} className={`wd-cap wd-cap--${i + 1}`}>
              <article className="wd-cap__card glass glass--interactive" data-open={isOpen}>
                <svg className="wd-cap__art" viewBox="0 0 100 76" aria-hidden="true">
                  {ART[c.id].map((d, k) => (
                    <path key={k} d={d} pathLength={1} style={{ '--k': k } as CSSProperties} />
                  ))}
                </svg>
                <div className="wd-cap__top">
                  <IconBadge name={c.icon} tone={i % 3 === 1 ? 'cyan' : 'electric'} />
                  <span className="wd-cap__tag">{c.tag}</span>
                </div>
                <h3 className="wd-cap__title">
                  <button type="button" className="wd-cap__btn" aria-expanded={isOpen} aria-controls={panel} onClick={() => toggle(c.id)} onKeyDown={(e) => e.key === 'Escape' && isOpen && toggle(c.id)}>
                    {c.title}
                    <span className="wd-cap__chev" aria-hidden="true">
                      <Icon name="plus" size={16} />
                    </span>
                  </button>
                </h3>
                <p className="wd-cap__summary">{c.summary}</p>
                <div id={panel} className="wd-cap__more" inert={!isOpen}>
                  <div className="wd-cap__clip">
                    <p className="wd-cap__label">What this includes</p>
                    <ul>
                      {c.details.map((d) => (
                        <li key={d}>
                          <Icon name="check" size={15} />
                          {d}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            </RevealOnScroll>
          )
        })}
      </ul>
    </WdSection>
  )
}
