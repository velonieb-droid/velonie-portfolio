import { useEffect, useId, useRef, useState } from 'react'
import { heroAssets } from '../../assets/heroAssets'
import { useRoute } from '../../app/router'
import type { RouteKind } from '../../app/routes'
import { caseStudyPages, links, sectionIds, servicePages } from '../../config/links'
import { webStudio } from '../../content/webStudio'
import { useActiveSection } from '../../hooks/useActiveSection'
import { TrimmedImage } from '../TrimmedImage'
import { Icon } from '../ui/Icon'
import { MotionControl } from '../ui/MotionControl'
import { WebStudioLink } from '../ui/WebStudioLink'

/** Which nav item a section belongs to (for the active indicator). */
type NavGroup = 'work' | 'services' | 'cases' | 'about' | 'contact' | 'tools' | 'employers'
const SECTION_GROUP: Record<string, NavGroup | undefined> = {
  [sectionIds.featuredWork]: 'work',
  [sectionIds.projects]: 'work',
  [sectionIds.sampleWorks]: 'work',
  [sectionIds.works]: 'work',
  [sectionIds.webStudio]: 'work',
  [sectionIds.howISolveIt]: 'services',
  [sectionIds.roles]: 'services',
  [sectionIds.marketingAnalytics]: 'services',
  [sectionIds.packages]: 'services',
  [sectionIds.why]: 'about',
  [sectionIds.process]: 'about',
  [sectionIds.stack]: 'about',
  [sectionIds.about]: 'about',
  [sectionIds.background]: 'about',
  [sectionIds.faq]: 'contact',
  [sectionIds.book]: 'contact',
  [sectionIds.contact]: 'contact',
}
const WATCHED = Object.keys(SECTION_GROUP)
const NO_SECTIONS: string[] = []

/** Nav group of each page type away from the homepage. */
const ROUTE_GROUP: Partial<Record<RouteKind, NavGroup>> = { service: 'services', 'case-study': 'cases', tools: 'tools', tool: 'tools', 'hire-me': 'employers' }

type MenuId = 'services' | 'cases' | null

/**
 * Site navigation for every page: transparent at the top, glass once scrolled.
 * Desktop: Services and Case Studies disclosure menus, active indicator (the
 * homepage section in view, or the current page's group elsewhere).
 * Up to 1200 px: an accessible full-screen menu (site.css, same breakpoint).
 */
export function SiteNavigation() {
  const { route } = useRoute()
  const isHome = route.kind === 'home'
  const [scrolled, setScrolled] = useState(false)
  const [menu, setMenu] = useState<MenuId>(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const active = useActiveSection(isHome ? WATCHED : NO_SECTIONS)
  const activeGroup = isHome ? (active ? SECTION_GROUP[active] : undefined) : ROUTE_GROUP[route.kind]
  const navRef = useRef<HTMLElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const uid = useId()

  // Glass state once the page has scrolled (sentinel at the very top; no scroll listener).
  useEffect(() => {
    const sentinel = document.getElementById('nav-sentinel')
    if (!sentinel) return
    const io = new IntersectionObserver(([e]) => setScrolled(!e.isIntersecting))
    io.observe(sentinel)
    return () => io.disconnect()
  }, [])

  // Close menus on Escape / outside click.
  useEffect(() => {
    if (!menu && !mobileOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (mobileOpen) {
        setMobileOpen(false)
        toggleRef.current?.focus()
      } else {
        const trigger = document.getElementById(`${uid}-${menu}-btn`)
        setMenu(null)
        trigger?.focus()
      }
    }
    const onDown = (e: PointerEvent) => {
      if (menu && navRef.current && !navRef.current.contains(e.target as Node)) setMenu(null)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown)
    }
  }, [menu, mobileOpen, uid])

  // Lock page scroll while the mobile menu is open.
  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', mobileOpen)
    return () => document.documentElement.classList.remove('menu-open')
  }, [mobileOpen])

  const closeAll = () => {
    setMenu(null)
    setMobileOpen(false)
  }

  const dropdown = (id: Exclude<MenuId, null>, label: string, items: readonly { label: string; desc: string; href: string }[], group?: string) => {
    const open = menu === id
    return (
      <li
        className="nav__item nav__item--menu"
        onPointerEnter={(e) => {
          if (e.pointerType === 'mouse') setMenu(id)
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === 'mouse') setMenu((m) => (m === id ? null : m))
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) setMenu((m) => (m === id ? null : m))
        }}
      >
        <button
          type="button"
          id={`${uid}-${id}-btn`}
          className="nav__link nav__link--button"
          aria-expanded={open}
          aria-controls={`${uid}-${id}-menu`}
          data-active={(group !== undefined && group === activeGroup) || undefined}
          onClick={() => setMenu(open ? null : id)}
        >
          {label}
          <Icon name="chevronDown" size={14} className="nav__chevron" />
        </button>
        <div id={`${uid}-${id}-menu`} className="nav__panel" hidden={!open}>
          <ul>
            {items.map((item) => (
              <li key={item.href}>
                <a className="nav__panel-link" href={item.href} aria-current={item.href === route.path ? 'page' : undefined} onClick={closeAll}>
                  <span className="nav__panel-title">
                    {item.label}
                    <Icon name="arrowRight" size={13} />
                  </span>
                  <span className="nav__panel-desc">{item.desc}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </li>
    )
  }

  const plainLink = (label: string, href: string, group?: string) => (
    <li className="nav__item">
      <a
        className="nav__link"
        href={href}
        data-active={(group && group === activeGroup) || undefined}
        aria-current={href === route.path ? 'page' : group && group === activeGroup ? 'true' : undefined}
        onClick={closeAll}
      >
        {label}
      </a>
    </li>
  )


  return (
    <header ref={navRef} className={`site-nav${isHome ? ' enter enter--nav' : ''}`} data-scrolled={scrolled} data-open={mobileOpen}>
      <div className="site-nav__bar">
        <a className="site-nav__brand" href={links.home} aria-label="Velonie Automation home" onClick={closeAll}>
          <TrimmedImage image={heroAssets.brand.vabLogo} alt="" height="var(--logo-h)" />
        </a>

        <nav className="site-nav__desktop" aria-label="Primary">
          <ul className="nav__list">
            {plainLink('Work', links.work, 'work')}
            {dropdown('services', 'Services', servicePages, 'services')}
            {dropdown('cases', 'Case Studies', caseStudyPages, 'cases')}
            <li className="nav__item">
              <WebStudioLink location="navigation" className="nav__link" iconSize={13} iconClassName="nav__ext" onClick={closeAll}>
                {webStudio.navLabel}
              </WebStudioLink>
            </li>
            {plainLink('Free Tools', links.freeTools, 'tools')}
            {plainLink('For Employers', links.hireMe, 'employers')}
            {plainLink('Contact', links.contact, 'contact')}
          </ul>
        </nav>

        <div className="site-nav__actions">
          <MotionControl compact />
          <a className="site-nav__cta" href={links.bookCall} data-booking-cta="">
            Book a call
          </a>
          <button
            ref={toggleRef}
            type="button"
            className="site-nav__toggle"
            aria-expanded={mobileOpen}
            aria-controls={`${uid}-mobile`}
            onClick={() => setMobileOpen((v) => !v)}
          >
            <span className="visually-hidden">{mobileOpen ? 'Close menu' : 'Open menu'}</span>
            <span className="site-nav__bars" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Mobile / tablet menu */}
      <nav id={`${uid}-mobile`} className="site-nav__mobile" aria-label="Primary" hidden={!mobileOpen}>
        <div className="mnav__group">
          <p className="mnav__label">{isHome ? 'On this page' : 'Homepage'}</p>
          <ul>
            {[
              ['How I solve it', links.howISolveIt],
              ['Work', links.work],
              ['Services', links.services],
              ['FAQ', `/#${sectionIds.faq}`],
              ['Contact', links.contact],
            ].map(([label, href]) => (
              <li key={href}>
                <a className="mnav__link" href={href} onClick={closeAll}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="mnav__group">
          <p className="mnav__label">Services</p>
          <ul>
            {servicePages.map((s) => (
              <li key={s.href}>
                <a className="mnav__link" href={s.href} aria-current={s.href === route.path ? 'page' : undefined} onClick={closeAll}>
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <WebStudioLink location="navigation" className="mnav__studio" iconSize={18} iconClassName="nav__ext" onClick={closeAll}>
          <span className="mnav__studio-text">
            <span className="mnav__studio-name">{webStudio.navLabel}</span> <span className="mnav__studio-desc">{webStudio.navDesc}</span>
          </span>
        </WebStudioLink>
        <div className="mnav__group">
          <p className="mnav__label">Case studies</p>
          <ul>
            {caseStudyPages.map((s) => (
              <li key={s.href}>
                <a className="mnav__link" href={s.href} aria-current={s.href === route.path ? 'page' : undefined} onClick={closeAll}>
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="mnav__group">
          <p className="mnav__label">More</p>
          <ul>
            <li>
              <a className="mnav__link" href={links.freeTools} onClick={closeAll}>
                Free Tools
              </a>
            </li>
            <li>
              <a className="mnav__link" href={links.hireMe} onClick={closeAll}>
                For Employers
              </a>
            </li>
          </ul>
        </div>
        <div className="mnav__footer">
          <MotionControl />
          <a className="btn btn--primary" href={links.bookCall} data-booking-cta="" onClick={closeAll}>
            <span>Book a call</span>
            <Icon name="arrowRight" size={18} className="btn__icon" />
          </a>
        </div>
      </nav>
    </header>
  )
}
