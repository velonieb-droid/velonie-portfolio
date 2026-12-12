import { useEffect, useRef, useState } from 'react'
import { heroAssets } from '../../assets/heroAssets'
import { SITE_MODE } from '../../app/siteMode'
import { caseStudyPages, isExternal, links, sectionIds, servicePages } from '../../config/links'
import { footer } from '../../content/profile'
import { webStudio } from '../../content/webStudio'
import { TrimmedImage } from '../TrimmedImage'
import { MotionControl } from '../ui/MotionControl'
import { WebStudioLink } from '../ui/WebStudioLink'

const ext = (href: string) => (isExternal(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__brand">
          <TrimmedImage image={heroAssets.brand.vabLogo} alt="Velonie Automation" height="2.6rem" />
          <p className="site-footer__tagline">{footer.tagline}</p>
          <p className="site-footer__location">{footer.location}</p>
          <div className="site-footer__studio">
            <WebStudioLink location="footer" iconSize={14}>
              {webStudio.name}
            </WebStudioLink>
            <p>{webStudio.division}</p>
          </div>
        </div>

        <nav className="site-footer__cols" aria-label="Footer">
          <div>
            <p className="site-footer__label">Contact</p>
            <ul>
              {footer.links.map((l) => (
                <li key={l.label}>
                  <a href={l.href} {...ext(l.href)}>
                    {l.label}
                    {isExternal(l.href) && <span className="visually-hidden"> (opens in a new tab)</span>}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="site-footer__label">Services</p>
            <ul>
              {servicePages.map((s) => (
                <li key={s.href}>
                  <a href={s.href}>{s.label}</a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="site-footer__label">Case studies</p>
            <ul>
              {caseStudyPages.map((s) => (
                <li key={s.href}>
                  <a href={s.href}>{s.label}</a>
                </li>
              ))}
              <li>
                <a href={`/#${sectionIds.projects}`}>All project work</a>
              </li>
            </ul>
          </div>
          <div>
            <p className="site-footer__label">Resources</p>
            <ul>
              <li>
                <a href={links.freeTools}>Free Tools</a>
              </li>
              <li>
                <a href={links.seoReporting}>Velonie Weekly SEO Report</a>
              </li>
              <li>
                <a href={links.privacyPolicy}>Privacy Policy</a>
              </li>
              <li>
                <a href="https://github.com/velonieb-droid" target="_blank" rel="noopener noreferrer">
                  GitHub<span className="visually-hidden"> (opens in a new tab)</span>
                </a>
              </li>
            </ul>
          </div>
        </nav>
      </div>

      <div className="site-footer__base">
        {SITE_MODE === 'preview' ? (
          <p className="site-footer__preview">
            <strong>Local preview.</strong> Not the live site: analytics are off, nothing is submitted, and the booking calendar only loads when you ask for it.
          </p>
        ) : (
          <p className="site-footer__preview">© 2026 Velonie Baluarte · Velonie Automation</p>
        )}
        <div className="site-footer__base-actions">
          <MotionControl />
          <a className="site-footer__top" href="#main" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); document.getElementById('main')?.focus({ preventScroll: true }) }}>
            Back to top
          </a>
        </div>
      </div>
    </footer>
  )
}

/**
 * The live site's sticky mobile CTA: appears after the hero, hides while the
 * booking or contact section is on screen. Phones/small tablets only.
 */
export function StickyCta() {
  const [show, setShow] = useState(false)
  const state = useRef({ heroGone: false, bookingVisible: false })

  useEffect(() => {
    const hero = document.getElementById(sectionIds.top)
    const targets = [sectionIds.book, sectionIds.contact].map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el)
    if (!hero || typeof IntersectionObserver === 'undefined') return
    const visibleTargets = new Set<Element>()
    const update = () => setShow(state.current.heroGone && !state.current.bookingVisible)
    const heroIo = new IntersectionObserver(([e]) => {
      state.current.heroGone = !e.isIntersecting
      update()
    })
    const targetIo = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? visibleTargets.add(e.target) : visibleTargets.delete(e.target)))
      state.current.bookingVisible = visibleTargets.size > 0
      update()
    })
    heroIo.observe(hero)
    targets.forEach((t) => targetIo.observe(t))
    return () => {
      heroIo.disconnect()
      targetIo.disconnect()
    }
  }, [])

  return (
    <div className="sticky-cta" data-show={show} inert={!show}>
      <span className="sticky-cta__text">{footer.stickyCta.text}</span>
      <a className="btn btn--primary btn--sm" href={footer.stickyCta.href} data-booking-cta="">
        <span>{footer.stickyCta.label}</span>
      </a>
    </div>
  )
}
