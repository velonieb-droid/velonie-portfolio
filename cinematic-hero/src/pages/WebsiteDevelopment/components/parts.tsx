import { useRef, type KeyboardEvent, type ReactNode } from 'react'
import type { AtmosphereKey } from '../../../background/atmosphere'
import { Icon, type IconName } from '../../../components/ui/Icon'

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

/**
 * The site's section band (.sx) plus `data-atmos`, which tells the shared
 * WebGL background which atmosphere to ease into while this section is active.
 */
export function WdSection({
  id,
  atmos,
  tone = 'base',
  labelledBy,
  className,
  children,
}: {
  id: string
  atmos: AtmosphereKey
  tone?: 'base' | 'deep' | 'glow' | 'panel'
  labelledBy: string
  className?: string
  children: ReactNode
}) {
  return (
    <section id={id} className={cx('sx', `sx--${tone}`, 'wd-section', className)} aria-labelledby={labelledBy} data-atmos={atmos}>
      <div className="sx__inner">{children}</div>
    </section>
  )
}

export interface SegmentOption<T extends string> {
  id: T
  label: string
  icon?: IconName
}

/**
 * Single-choice segmented control (WAI-ARIA radio group): one tab stop, Arrow
 * keys move and select, Home/End jump.
 */
export function Segmented<T extends string>({ label, options, value, onChange, className }: { label: string; options: SegmentOption<T>[]; value: T; onChange: (v: T) => void; className?: string }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    let to = -1
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') to = (i + 1) % options.length
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') to = (i - 1 + options.length) % options.length
    else if (e.key === 'Home') to = 0
    else if (e.key === 'End') to = options.length - 1
    if (to < 0) return
    e.preventDefault()
    onChange(options[to].id)
    refs.current[to]?.focus()
  }
  return (
    <div role="radiogroup" aria-label={label} className={cx('wd-seg', className)}>
      {options.map((o, i) => {
        const on = o.id === value
        return (
          <button
            key={o.id}
            ref={(el) => {
              refs.current[i] = el
            }}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            className="wd-seg__opt"
            onClick={() => onChange(o.id)}
            onKeyDown={(e) => onKeyDown(e, i)}
          >
            {o.icon && <Icon name={o.icon} size={16} />}
            <span>{o.label}</span>
          </button>
        )
      })}
    </div>
  )
}

/** Section heading in the site's style, with an optional right-hand slot. */
export function WdHeading({ id, eyebrow, title, intro, align = 'start', aside }: { id: string; eyebrow: string; title: string; intro?: string; align?: 'start' | 'center'; aside?: ReactNode }) {
  return (
    <header className={cx('wd-head', `wd-head--${align}`)}>
      <div className="wd-head__main">
        <p className="eyebrow">{eyebrow}</p>
        <h2 id={id} className="wd-head__title">
          {title}
        </h2>
        {intro && <p className="wd-head__intro">{intro}</p>}
      </div>
      {aside && <div className="wd-head__aside">{aside}</div>}
    </header>
  )
}
