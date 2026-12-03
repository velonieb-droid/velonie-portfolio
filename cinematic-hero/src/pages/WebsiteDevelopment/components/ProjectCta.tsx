import { PrimaryButton, SecondaryButton } from '../../../components/ui/primitives'
import { RevealOnScroll } from '../../../components/ui/RevealOnScroll'
import { backdrop, cta, ids } from '../data/content'
import { WdSection } from './parts'
import { consultationCta, projectCta } from '../analytics'

/**
 * Closing call to action. Destinations are the site's existing ones:
 * the homepage contact section (/#contact) and booking section (/#book,
 * the Cal.com calendar). "Book a Consultation" is a booking CTA, so the
 * site-wide listener sends booking_intent for it (once per click).
 */
export function ProjectCta() {
  return (
    <WdSection id={ids.cta} atmos="closing" tone="glow" labelledBy="wd-cta-title" className="wd-cta">
      <RevealOnScroll variant="focus" className="wd-cta__card">
        <div className="wd-cta__art" aria-hidden="true">
          <img src={backdrop.small!.src} width={backdrop.small!.width} height={540} alt="" loading="lazy" decoding="async" />
        </div>
        <p className="eyebrow">{cta.eyebrow}</p>
        <h2 id="wd-cta-title" className="wd-cta__title">
          {cta.title}
        </h2>
        <p className="wd-cta__body">{cta.body}</p>
        <div className="wd-cta__actions">
          <PrimaryButton href={cta.primary.href} event={projectCta('closing')}>
            {cta.primary.label}
          </PrimaryButton>
          <SecondaryButton href={cta.secondary.href} event={consultationCta('closing')} icon="booking">
            {cta.secondary.label}
          </SecondaryButton>
        </div>
      </RevealOnScroll>
    </WdSection>
  )
}
