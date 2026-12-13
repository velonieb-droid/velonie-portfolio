import { useRef, useState } from 'react'
import { heroAssets } from '../assets/heroAssets'
import { isExternal, links, sectionIds } from '../config/links'
import { booking, contact, faqIntro, faqs } from '../content/profile'
import { Accordion } from '../components/ui/Accordion'
import { Icon } from '../components/ui/Icon'
import { PrimaryButton, SecondaryButton, SectionContainer, SectionHeading } from '../components/ui/primitives'
import { RevealOnScroll } from '../components/ui/RevealOnScroll'
import { useInView } from '../hooks/useInView'
import { track } from '../lib/analytics'
import { mountCalInline } from '../lib/calEmbed'
import './styles/closing.css'

/* ───────── FAQ (#faq) ───────── */

export function FAQSection() {
  return (
    <SectionContainer id={sectionIds.faq} labelledBy="faq-title" tone="base" className="faq">
      <div className="faq__layout">
        <RevealOnScroll variant="clip" className="faq__intro">
          <SectionHeading id="faq-title" eyebrow={faqIntro.eyebrow} title={faqIntro.title} intro={faqIntro.intro} />
          <PrimaryButton href={links.bookCall} event={{ name: 'booking_intent', params: { location: 'faq' } }}>
            Book a 20-minute call
          </PrimaryButton>
        </RevealOnScroll>
        <RevealOnScroll variant="rise" delay={0.06}>
          <Accordion items={faqs.map((f, i) => ({ id: `faq-${i}`, title: f.q, content: <p>{f.a}</p> }))} defaultOpen={['faq-0']} />
        </RevealOnScroll>
      </div>
    </SectionContainer>
  )
}

/* ───────── Booking (#book) ───────── */

/**
 * The live Cal.com calendar loads only when the visitor asks for it. Opening it
 * sends booking_intent; only a completed booking sends generate_lead (calEmbed).
 * Email stays as the no-JavaScript, no-third-party fallback.
 */
export function BookingSection() {
  const [calState, setCalState] = useState<'idle' | 'loading' | 'ready'>('idle')

  const loadCalendar = () => {
    if (calState !== 'idle') return
    setCalState('loading')
    track('booking_intent', { location: 'book_section', action: 'load_calendar' })
    mountCalInline('#book-cal', links.calLink, track)
    window.setTimeout(() => setCalState('ready'), 1500)
  }

  return (
    <SectionContainer id={sectionIds.book} labelledBy="book-title" tone="glow" className="book">
      <div className="book__layout">
        <div className="book__copy">
          <RevealOnScroll variant="clip">
            <SectionHeading id="book-title" eyebrow={booking.eyebrow} title={booking.title} intro={booking.intro} />
          </RevealOnScroll>

          <RevealOnScroll variant="rise" delay={0.05} className="book__proof">
            <p>
              <strong className="book__figure">{booking.proof.figure}</strong> {booking.proof.text}
            </p>
            {isExternal(booking.proof.link.href) ? (
              <a className="text-link" href={booking.proof.link.href} target="_blank" rel="noopener noreferrer">
                <span>{booking.proof.link.label}</span>
                <Icon name="external" size={15} className="btn__icon" />
                <span className="visually-hidden"> (opens in a new tab)</span>
              </a>
            ) : (
              <a className="text-link" href={booking.proof.link.href}>
                <span>{booking.proof.link.label}</span>
                <Icon name="arrowRight" size={15} className="btn__icon" />
              </a>
            )}
          </RevealOnScroll>

          <div className="book__email">
            <p>{booking.emailNote}</p>
            <SecondaryButton href={booking.emailCta.href} icon="mail" event={{ name: 'contact_click', params: { method: 'email', location: 'book' } }}>
              {booking.emailCta.label}
            </SecondaryButton>
          </div>
          <p className="book__reassurance">{booking.reassurance}</p>
        </div>

        <div className="book__calendar" data-state={calState}>
          <div id="book-cal" role="region" aria-label="Booking calendar" className="book__cal-mount" />
          {calState !== 'ready' && (
            <div className="book__gate">
              <span className="book__gate-icon" aria-hidden="true">
                <Icon name="booking" size={28} />
              </span>
              <p className="book__gate-title">Systems call · 20 minutes</p>
              <p className="book__gate-note">
                Load the calendar to see available times and book your call. Scheduling is provided by <strong>Cal.com</strong>.
              </p>
              <button type="button" className="btn btn--primary" onClick={loadCalendar} disabled={calState === 'loading'}>
                <span>{calState === 'loading' ? 'Loading calendar…' : 'Load the live booking calendar'}</span>
                <Icon name="booking" size={18} className="btn__icon" />
              </button>
              <a className="text-link" href={links.calPage} target="_blank" rel="noopener noreferrer">
                <span>Or open it on Cal.com</span>
                <Icon name="external" size={15} className="btn__icon" />
                <span className="visually-hidden"> (opens in a new tab)</span>
              </a>
            </div>
          )}
        </div>
      </div>
    </SectionContainer>
  )
}

/* ───────── Contact (#contact) ───────── */

/** Closing CTA: subtle atmospheric motion (CSS only; pauses off-screen). */
export function ContactSection() {
  const ref = useRef<HTMLElement>(null)
  useInView(ref, { rootMargin: '100px' })

  return (
    <section ref={ref} id={sectionIds.contact} className="contact" aria-labelledby="contact-title">
      <div className="contact__atmos" aria-hidden="true">
        <span className="contact__glow contact__glow--a" />
        <span className="contact__glow contact__glow--b" />
        <img className="contact__particles" sizes="min(120vw, 1400px)" srcSet={heroAssets.effects.particles.srcSet} src={heroAssets.effects.particles.src} alt="" loading="lazy" decoding="async" />
        <span className="contact__grid" />
      </div>
      <div className="contact__inner">
        <RevealOnScroll variant="focus">
          <SectionHeading id="contact-title" eyebrow={contact.eyebrow} title={contact.title} intro={contact.intro} align="center" />
        </RevealOnScroll>
        <RevealOnScroll variant="rise" delay={0.08} className="contact__actions">
          {contact.actions.map((a) =>
            a.kind === 'primary' ? (
              <PrimaryButton key={a.label} href={a.href} event={{ name: 'booking_intent', params: { location: 'contact' } }}>
                {a.label}
              </PrimaryButton>
            ) : (
              <SecondaryButton
                key={a.label}
                href={a.href}
                icon={a.label.startsWith('WhatsApp') ? 'chat' : 'mail'}
                event={{ name: 'contact_click', params: { method: a.label.startsWith('WhatsApp') ? 'whatsapp' : 'email', location: 'contact' } }}
              >
                {a.label}
              </SecondaryButton>
            ),
          )}
        </RevealOnScroll>
      </div>
    </section>
  )
}
