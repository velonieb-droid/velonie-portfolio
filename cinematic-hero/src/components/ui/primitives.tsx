import { useRef, type ElementType, type MouseEvent, type ReactNode } from 'react'
import { isExternal } from '../../config/links'
import { BOOKING_CTA_ATTR, classifyLink, isBookingHref, TRACK_PARAMS_ATTR, track } from '../../analytics'
import { Icon, type IconName } from './Icon'

/* ─────────────────────────────────────────────────────────────
   Design-system primitives shared by every homepage section.
   They reuse the approved hero's tokens and button styles, so the
   page reads as one system with the cinematic hero.
   ───────────────────────────────────────────────────────────── */

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

/* ── Section scaffolding ── */

interface SectionContainerProps {
  id: string
  labelledBy?: string
  label?: string
  tone?: 'base' | 'deep' | 'glow' | 'panel'
  className?: string
  children: ReactNode
}

/** Full-width section band with the site's horizontal rhythm and a max content width. */
export function SectionContainer({ id, labelledBy, label, tone = 'base', className, children }: SectionContainerProps) {
  return (
    <section id={id} className={cx('sx', `sx--${tone}`, className)} aria-labelledby={labelledBy} aria-label={labelledBy ? undefined : label}>
      <div className="sx__inner">{children}</div>
    </section>
  )
}

export function EyebrowLabel({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cx('eyebrow', className)}>{children}</p>
}

interface SectionHeadingProps {
  id: string
  eyebrow: string
  title: string
  intro?: string
  align?: 'start' | 'center' | 'split'
  /** Heading level for the title (sections use h2). */
  as?: 'h2' | 'h3'
}

/** Eyebrow + title + intro. `split` puts the intro beside the title on wide screens. */
export function SectionHeading({ id, eyebrow, title, intro, align = 'start', as: H = 'h2' }: SectionHeadingProps) {
  return (
    <header className={cx('sx-head', `sx-head--${align}`)}>
      <div className="sx-head__title">
        <EyebrowLabel>{eyebrow}</EyebrowLabel>
        <H id={id} className="sx-head__h">
          {title}
        </H>
      </div>
      {intro && <p className="sx-head__intro">{intro}</p>}
    </header>
  )
}

/* ── Surfaces ── */

interface GlassCardProps {
  as?: ElementType
  className?: string
  children: ReactNode
  tone?: 'default' | 'raised' | 'accent'
}

/** The site's glass material: translucent navy, hairline ice border, soft blue depth. */
export function GlassCard({ as: Tag = 'div', className, children, tone = 'default' }: GlassCardProps) {
  return <Tag className={cx('glass', tone !== 'default' && `glass--${tone}`, className)}>{children}</Tag>
}

/**
 * Glass card whose rim light follows the pointer (two local CSS variables
 * written on pointermove; nothing re-renders). Touch devices get the static card.
 */
export function InteractiveCard({ as: Tag = 'article', className, children, tone = 'default' }: GlassCardProps) {
  const ref = useRef<HTMLElement>(null)
  const onMove = (e: MouseEvent<HTMLElement>) => {
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    el.style.setProperty('--mx', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`)
    el.style.setProperty('--my', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`)
  }
  return (
    <Tag ref={ref} className={cx('glass', 'glass--interactive', tone !== 'default' && `glass--${tone}`, className)} onMouseMove={onMove}>
      {children}
    </Tag>
  )
}

export function IconBadge({ name, tone = 'electric', size = 'md' }: { name: IconName; tone?: 'electric' | 'cyan' | 'ice'; size?: 'sm' | 'md' | 'lg' }) {
  return (
    <span className={cx('icon-badge', `icon-badge--${tone}`, `icon-badge--${size}`)} aria-hidden="true">
      <Icon name={name} size={size === 'lg' ? 26 : size === 'sm' ? 16 : 20} />
    </span>
  )
}

/* ── Links & buttons ── */

interface ActionProps {
  href: string
  children: ReactNode
  icon?: IconName | false
  className?: string
  /**
   * Analytics for this link. Link events (email, WhatsApp, booking, service pages) are
   * sent once by the site-wide click listener, with these params merged in; any other
   * event is sent on click. Links to the booking section are always booking CTAs.
   */
  event?: { name: string; params?: Record<string, unknown> }
  size?: 'md' | 'sm'
}

const ExternalNote = () => <span className="visually-hidden"> (opens in a new tab)</span>

function Action({ href, children, icon, className, event, variant, size = 'md' }: ActionProps & { variant: 'primary' | 'ghost' | 'text' }) {
  const external = isExternal(href)
  const iconName: IconName | false = icon === undefined ? (external ? 'external' : 'arrowRight') : icon
  const booking = isBookingHref(href) || event?.name === 'booking_intent'
  // One event per click: the listener sends link events; only other events are sent here.
  const ownEvent = event && !classifyLink(href, booking) ? event : null
  return (
    <a
      className={cx(variant === 'text' ? 'text-link' : `btn btn--${variant}`, size === 'sm' && 'btn--sm', className)}
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      {...(booking ? { [BOOKING_CTA_ATTR]: '' } : {})}
      {...(event?.params ? { [TRACK_PARAMS_ATTR]: JSON.stringify(event.params) } : {})}
      onClick={ownEvent ? (e) => e.nativeEvent.isTrusted && track(ownEvent.name, ownEvent.params) : undefined}
    >
      <span>{children}</span>
      {iconName && <Icon name={iconName} size={variant === 'text' ? 16 : 18} className="btn__icon" />}
      {external && <ExternalNote />}
    </a>
  )
}

export const PrimaryButton = (p: ActionProps) => <Action {...p} variant="primary" />
export const SecondaryButton = (p: ActionProps) => <Action {...p} variant="ghost" />
export const TextLink = (p: ActionProps) => <Action {...p} variant="text" />

/* ── Small pieces ── */

export function Chip({ children, tone = 'default' }: { children: ReactNode; tone?: 'default' | 'status' | 'warn' | 'muted' }) {
  return <span className={cx('chip', tone !== 'default' && `chip--${tone}`)}>{children}</span>
}

/** Hairline divider with a slow travelling light; static when motion is reduced. */
export function AnimatedDivider({ className }: { className?: string }) {
  return (
    <div className={cx('divider', className)} aria-hidden="true">
      <span className="divider__pulse" />
    </div>
  )
}
