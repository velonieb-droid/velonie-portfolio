import { useId, type ReactNode } from 'react'
import { Icon } from '../components/ui/Icon'
import { MediaPlayer } from '../components/ui/MediaPlayer'
import { BOOKING_CTA_ATTR, isBookingHref } from '../analytics'
import { RevealOnScroll } from '../components/ui/RevealOnScroll'
import type { VideoAsset } from '../content/media'
import { isExternalHref, Paragraphs, renderRich, RichList, type Rich } from './RichText'
import type { Action, CardItem, Crumb, FindingItem, ImageRef, MetaItem, PageHeroData, StatusTone, StepItem, VideoRef } from './types'

/* ─────────────────────────────────────────────────────────────
   Page-level design-system components (every page except the
   homepage's bespoke sections). Styles: design-system/pages.css.
   ───────────────────────────────────────────────────────────── */

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

/* ── Actions ── */

export function ActionLink({ action, size }: { action: Action; size?: 'sm' }) {
  const external = isExternalHref(action.href)
  const variant = action.variant ?? 'primary'
  const cls = variant === 'text' ? 'text-link' : cx('btn', variant === 'primary' ? 'btn--primary' : 'btn--ghost', size === 'sm' && 'btn--sm')
  const isMail = action.href.startsWith('mailto:')
  return (
    <a
      className={cls}
      href={action.href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      {...(isBookingHref(action.href) ? { [BOOKING_CTA_ATTR]: '' } : {})}
      data-hero-cta={action.heroCta}
      data-ft-loc={action.ftLoc}
      data-ft-tool={action.ftTool}
    >
      <span>{action.label}</span>
      <Icon name={isMail ? 'mail' : external ? 'external' : 'arrowRight'} size={variant === 'text' ? 16 : 18} className="btn__icon" />
      {external && <span className="visually-hidden"> (opens in a new tab)</span>}
    </a>
  )
}

export function ActionRow({ actions, className }: { actions?: Action[]; className?: string }) {
  if (!actions?.length) return null
  return (
    <div className={cx('ds-actions', className)}>
      {actions.map((a) => (
        <ActionLink key={a.href + a.label} action={a} />
      ))}
    </div>
  )
}

/* ── Status, meta, breadcrumbs ── */

export function StatusBadge({ label, tone }: { label: string; tone: StatusTone }) {
  return (
    <span className={`ds-status ds-status--${tone}`}>
      <span className="ds-status__dot" aria-hidden="true" />
      {label}
    </span>
  )
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav className="ds-crumbs" aria-label="Breadcrumb">
      <ol>
        {items.map((c, i) => (
          <li key={c.label}>
            {c.href && i < items.length - 1 ? <a href={c.href}>{c.label}</a> : <span aria-current={i === items.length - 1 ? 'page' : undefined}>{c.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  )
}

export function MetaList({ items, className }: { items: MetaItem[]; className?: string }) {
  return (
    <dl className={cx('ds-meta', className)}>
      {items.map((m) => (
        <div key={m.label} className="ds-meta__row">
          <dt>{m.label}</dt>
          <dd>{renderRich(m.value)}</dd>
        </div>
      ))}
    </dl>
  )
}

/* ── Media ── */

export const toVideoAsset = (v: VideoRef): VideoAsset => ({
  src: v.src,
  type: 'video/mp4',
  poster: { src: v.poster, width: v.posterWidth, height: v.posterHeight },
  captions: v.captions,
})

export function VideoPlayer({ video, title, meta }: { video: VideoRef; title?: string; meta?: string }) {
  return <MediaPlayer video={toVideoAsset(video)} label={video.label} title={title} meta={meta} aspect={video.aspect ?? '16/9'} analytics={video.analytics} downloadName={video.label} />
}

export function Figure({ image, priority }: { image: ImageRef; priority?: boolean }) {
  return (
    <figure className="ds-figure">
      <img src={image.src} alt={image.alt} width={image.width} height={image.height} loading={priority ? 'eager' : 'lazy'} decoding="async" />
      {image.caption && <figcaption>{renderRich(image.caption)}</figcaption>}
    </figure>
  )
}

/* ── Page hero ── */

export function PageHero({ hero, headingId }: { hero: PageHeroData; headingId?: string }) {
  const media = hero.media
  return (
    <header className={cx('ds-hero', media && 'ds-hero--media')} data-atmos="pageHero">
      <div className="ds-hero__inner">
        <div className="ds-hero__copy">
          {hero.breadcrumbs && <Breadcrumbs items={hero.breadcrumbs} />}
          {(hero.eyebrow || hero.status) && (
            <div className="ds-hero__top">
              {hero.eyebrow && <p className="eyebrow">{hero.eyebrow}</p>}
              {hero.status && <StatusBadge {...hero.status} />}
            </div>
          )}
          <h1 id={headingId} className="ds-hero__title">
            {hero.title}
            {hero.titleAccent && (
              <>
                {' '}
                <span className="ds-hero__accent">{hero.titleAccent}</span>
              </>
            )}
          </h1>
          <Paragraphs text={hero.lede} className="ds-hero__lede" />
          {hero.chips && (
            <ul className="ds-chips" aria-label="Topics">
              {hero.chips.map((c) => (
                <li key={c} className="chip">
                  {c}
                </li>
              ))}
            </ul>
          )}
          <ActionRow actions={hero.actions} className="ds-hero__actions" />
          {hero.note && <p className="ds-hero__note">{renderRich(hero.note)}</p>}
        </div>
        {(media || hero.meta) && (
          <div className="ds-hero__side">
            {media && 'video' in media && <VideoPlayer video={media.video} />}
            {media && 'image' in media && <Figure image={media.image} priority />}
            {hero.meta && <MetaList items={hero.meta} className="ds-hero__meta" />}
          </div>
        )}
      </div>
    </header>
  )
}

/* ── Section scaffolding ── */

export function Section({
  id,
  eyebrow,
  title,
  intro,
  atmos,
  tone = 'base',
  wide,
  className,
  children,
}: {
  id?: string
  eyebrow?: string
  title?: string
  intro?: Rich | Rich[]
  atmos?: string
  tone?: 'base' | 'deep' | 'glow' | 'panel'
  wide?: boolean
  className?: string
  children?: ReactNode
}) {
  const uid = useId()
  const headingId = title ? `${id ?? uid.replace(/:/g, '')}-title` : undefined
  return (
    <section id={id} className={cx('sx', `sx--${tone}`, 'ds-section', className)} aria-labelledby={headingId} data-atmos={atmos}>
      <div className={cx('sx__inner', wide && 'sx__inner--wide')}>
        {(eyebrow || title || intro) && (
          <header className="ds-section__head">
            {eyebrow && <p className="eyebrow">{eyebrow}</p>}
            {title && (
              <h2 id={headingId} className="ds-section__title">
                {title}
              </h2>
            )}
            <Paragraphs text={intro} className="ds-section__intro" />
          </header>
        )}
        {children}
      </div>
    </section>
  )
}

/* ── Cards ── */

export function FeatureCard({ item, index, variant = 'feature' }: { item: CardItem; index: number; variant?: 'feature' | 'numbered' | 'compact' }) {
  const external = item.href ? isExternalHref(item.href) : false
  return (
    <RevealOnScroll as="li" variant="rise" delay={Math.min(index, 5) * 0.06} className={cx('ds-card', 'glass', 'glass--interactive', `ds-card--${variant}`, item.href && 'ds-card--link')}>
      {(item.icon || item.tag || variant === 'numbered') && (
        <div className="ds-card__top">
          {item.icon && (
            <span className="icon-badge icon-badge--electric icon-badge--md" aria-hidden="true">
              <Icon name={item.icon} size={20} />
            </span>
          )}
          {variant === 'numbered' && !item.tag && <span className="ds-card__num">{String(index + 1).padStart(2, '0')}</span>}
          {item.tag && <span className="ds-card__tag">{item.tag}</span>}
          {item.status && <StatusBadge {...item.status} />}
        </div>
      )}
      <h3 className="ds-card__title">{item.title}</h3>
      <Paragraphs text={item.body} className="ds-card__body" />
      <RichList items={item.list} className="ds-list ds-list--check" />
      {item.meta && <p className="ds-card__meta">{item.meta}</p>}
      {item.href && (
        <a className="ds-card__link text-link" href={item.href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
          <span>{item.linkLabel ?? 'Learn more'}</span>
          <Icon name={external ? 'external' : 'arrowRight'} size={16} className="btn__icon" />
          <span className="visually-hidden">{`: ${item.title}`}</span>
          {external && <span className="visually-hidden"> (opens in a new tab)</span>}
        </a>
      )}
    </RevealOnScroll>
  )
}

export function CardGrid({ items, columns = 3, variant = 'feature' }: { items: CardItem[]; columns?: 2 | 3 | 4; variant?: 'feature' | 'numbered' | 'compact' }) {
  return (
    <ul className={`ds-grid ds-grid--${columns}`} role="list">
      {items.map((it, i) => (
        <FeatureCard key={it.title + i} item={it} index={i} variant={variant} />
      ))}
    </ul>
  )
}

/* ── Steps / timeline ── */

export function Timeline({ items, layout = 'timeline' }: { items: StepItem[]; layout?: 'timeline' | 'row' }) {
  return (
    <ol className={cx('ds-steps', `ds-steps--${layout}`)}>
      {items.map((s, i) => (
        <RevealOnScroll as="li" key={s.title + i} variant="rise" delay={Math.min(i, 5) * 0.08} className="ds-step">
          <span className="ds-step__marker" aria-hidden="true">
            {s.label ?? String(i + 1).padStart(2, '0')}
          </span>
          <div className="ds-step__body">
            <h3 className="ds-step__title">{s.title}</h3>
            <Paragraphs text={s.body} />
            <RichList items={s.list} className="ds-list ds-list--check" />
          </div>
        </RevealOnScroll>
      ))}
    </ol>
  )
}

/* ── Findings (audits and case studies) ── */

export function FindingList({ items }: { items: FindingItem[] }) {
  return (
    <ol className="ds-findings">
      {items.map((f, i) => (
        <RevealOnScroll as="li" key={f.title + i} variant="rise" delay={Math.min(i, 4) * 0.06} className="ds-finding glass">
          <div className="ds-finding__issue">
            <div className="ds-finding__top">
              <span className="ds-finding__num" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              {f.severity && <span className={`ds-sev ds-sev--${f.severity.toLowerCase().replace(/[^a-z]+/g, '-')}`}>{f.severity}</span>}
            </div>
            <h3 className="ds-finding__title">{f.title}</h3>
            <Paragraphs text={f.finding} />
          </div>
          {(f.fixTitle || f.fix) && (
            <div className="ds-finding__fix">
              <p className="ds-finding__label">
                <Icon name="check" size={14} /> {f.status ? <StatusBadge {...f.status} /> : 'Fix'}
              </p>
              {f.fixTitle && <h4 className="ds-finding__fix-title">{f.fixTitle}</h4>}
              <Paragraphs text={f.fix} />
            </div>
          )}
        </RevealOnScroll>
      ))}
    </ol>
  )
}

/* ── CTA band ── */

export function CtaBand({ title, body, actions, note, id, eyebrow }: { title?: string; body?: Rich | Rich[]; actions: Action[]; note?: Rich; id?: string; eyebrow?: string }) {
  const uid = useId().replace(/:/g, '')
  return (
    <section id={id} className="sx ds-cta" aria-labelledby={`${uid}-cta`} data-atmos="closing">
      <div className="sx__inner">
        <div className="ds-cta__panel glass glass--raised">
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          {title && (
            <h2 id={`${uid}-cta`} className="ds-cta__title">
              {title}
            </h2>
          )}
          <Paragraphs text={body} className="ds-cta__body" />
          <ActionRow actions={actions} className="ds-cta__actions" />
          {note && <p className="ds-cta__note">{renderRich(note)}</p>}
        </div>
      </div>
    </section>
  )
}

/* ── Related links ── */

export function LinkList({ items }: { items: { label: string; desc?: Rich; href: string; tag?: string }[] }) {
  return (
    <ul className="ds-links" role="list">
      {items.map((l) => {
        const external = isExternalHref(l.href)
        return (
          <li key={l.href + l.label}>
            <a className="ds-link glass glass--interactive" href={l.href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
              {l.tag && <span className="ds-link__tag">{l.tag}</span>}
              <span className="ds-link__label">{l.label}</span>
              {l.desc && <span className="ds-link__desc">{renderRich(l.desc)}</span>}
              <Icon name={external ? 'external' : 'arrowRight'} size={18} className="ds-link__icon" />
              {external && <span className="visually-hidden"> (opens in a new tab)</span>}
            </a>
          </li>
        )
      })}
    </ul>
  )
}

/* ── Stats ── */

export function StatGrid({ items }: { items: { value: string; label: string; note?: Rich }[] }) {
  return (
    <ul className="ds-stats" role="list">
      {items.map((s, i) => (
        <RevealOnScroll as="li" key={s.label} variant="rise" delay={i * 0.06} className="ds-stat glass">
          <span className="ds-stat__value">{s.value}</span>
          <span className="ds-stat__label">{s.label}</span>
          {s.note && <span className="ds-stat__note">{renderRich(s.note)}</span>}
        </RevealOnScroll>
      ))}
    </ul>
  )
}

/* ── Callout ── */

export function Callout({ title, body, variant = 'info' }: { title?: string; body: Rich | Rich[]; variant?: 'info' | 'warn' | 'status' }) {
  return (
    <div className={`ds-callout ds-callout--${variant}`} role="note">
      {title && <p className="ds-callout__title">{title}</p>}
      <Paragraphs text={body} />
    </div>
  )
}

/* ── Table ── */

export function DataTable({ caption, head, rows }: { caption?: string; head: string[]; rows: Rich[][] }) {
  return (
    <div className="ds-table-wrap" tabIndex={0} role="region" aria-label={caption ?? 'Table'}>
      <table className="ds-table">
        {caption && <caption>{caption}</caption>}
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, k) =>
                k === 0 ? (
                  <th key={k} scope="row">
                    {renderRich(c)}
                  </th>
                ) : (
                  <td key={k}>{renderRich(c)}</td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export { Paragraphs, RichList, renderRich }
