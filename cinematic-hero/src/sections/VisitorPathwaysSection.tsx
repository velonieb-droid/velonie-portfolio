import { BOOKING_CTA_ATTR, isBookingHref } from '../analytics'
import { isExternal, sectionIds } from '../config/links'
import { pathways } from '../content/evidence'
import { Icon, type IconName } from '../components/ui/Icon'
import { InteractiveCard, PrimaryButton, SecondaryButton } from '../components/ui/primitives'
import { RevealOnScroll } from '../components/ui/RevealOnScroll'
import './styles/pathways.css'

const BUSINESS_ICONS: IconName[] = ['audit', 'crm', 'automation', 'website', 'booking']
const EMPLOYER_ICONS: IconName[] = ['spark', 'briefcase', 'document']

const ext = (href: string) => (isExternal(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})

/**
 * Two visitor pathways as two visually distinct experiences:
 * business → an electric "systems" route map; hiring → a quieter ice-toned
 * profile route. Every route goes to an existing page or on-page section.
 */
export function VisitorPathwaysSection() {
  const { business, employer } = pathways
  return (
    <section id={sectionIds.pathways} className="paths" aria-label="Choose your next step">
      <div className="paths__inner">
        <RevealOnScroll variant="slide-left" className="paths__col">
          <InteractiveCard className="path path--business">
            <p className="path__tag">{business.tag}</p>
            <h2 className="path__title">{business.title}</h2>
            <p className="path__copy">{business.copy}</p>
            <ol className="path__routes path__routes--business">
              {business.routes.map((r, i) => (
                <li key={r.label}>
                  <a href={r.href} {...ext(r.href)} {...(isBookingHref(r.href) ? { [BOOKING_CTA_ATTR]: '' } : {})} className="route">
                    <span className="route__icon" aria-hidden="true">
                      <Icon name={BUSINESS_ICONS[i]} size={18} />
                    </span>
                    <span className="route__text">
                      <span className="route__label">{r.label}</span>
                      <span className="route__detail">{r.detail}</span>
                    </span>
                    <Icon name={isExternal(r.href) ? 'external' : 'arrowRight'} size={16} className="route__arrow" />
                    {isExternal(r.href) && <span className="visually-hidden"> (opens in a new tab)</span>}
                  </a>
                </li>
              ))}
            </ol>
            <PrimaryButton href={business.cta.href} event={{ name: 'booking_intent', params: { location: 'pathway_business' } }}>
              {business.cta.label}
            </PrimaryButton>
          </InteractiveCard>
        </RevealOnScroll>

        <RevealOnScroll variant="slide-right" delay={0.1} className="paths__col">
          <InteractiveCard className="path path--employer">
            <p className="path__tag">{employer.tag}</p>
            <h2 className="path__title">{employer.title}</h2>
            <p className="path__copy">{employer.copy}</p>
            <ul className="path__routes path__routes--employer">
              {employer.routes.map((r, i) => (
                <li key={r.label}>
                  <a href={r.href} className="route route--quiet">
                    <span className="route__icon" aria-hidden="true">
                      <Icon name={EMPLOYER_ICONS[i]} size={18} />
                    </span>
                    <span className="route__text">
                      <span className="route__label">{r.label}</span>
                      <span className="route__detail">{r.detail}</span>
                    </span>
                    <Icon name="arrowRight" size={16} className="route__arrow" />
                  </a>
                </li>
              ))}
            </ul>
            <div className="path__actions">
              <SecondaryButton href={employer.cta.href}>{employer.cta.label}</SecondaryButton>
              <SecondaryButton href={employer.resume.href} icon="mail" event={{ name: 'contact_click', params: { method: 'email', purpose: 'resume' } }}>
                {employer.resume.label}
              </SecondaryButton>
            </div>
          </InteractiveCard>
        </RevealOnScroll>
      </div>
    </section>
  )
}
