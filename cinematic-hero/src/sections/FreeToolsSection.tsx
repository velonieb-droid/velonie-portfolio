import { useRef, useState, type CSSProperties } from 'react'
import { links, sectionIds } from '../config/links'
import { freeTools, freeToolsIntro, type FreeTool, type ToolIcon } from '../content/tools'
import { Icon, type IconName } from '../components/ui/Icon'
import { useInView } from '../hooks/useInView'
import './styles/free-tools.css'

const ICONS: Record<ToolIcon, IconName> = { invoice: 'invoice', roi: 'roi', sms: 'sms', seo: 'seo', faq: 'faq', prompt: 'prompt' }

function ToolCard({ tool, hidden }: { tool: FreeTool; hidden?: boolean }) {
  return (
    <li className="tool" aria-hidden={hidden || undefined}>
      <a
        className="tool__link"
        href={tool.href}
        tabIndex={hidden ? -1 : undefined}
        data-ft-loc="homepage_strip"
        data-ft-tool={tool.href.split('/').filter(Boolean).pop()}
      >
        <span className="tool__icon" aria-hidden="true">
          <Icon name={ICONS[tool.icon]} size={22} />
        </span>
        <span className="tool__text">
          <span className="tool__name">{tool.name}</span>
          <span className="tool__desc">{tool.description}</span>
        </span>
        <Icon name="arrowRight" size={15} className="tool__ext" />
      </a>
    </li>
  )
}

/**
 * Free Tools: the hero's tool strip, rebuilt as an illuminated marquee.
 * The second copy of the list exists only for the seamless loop (aria-hidden,
 * not focusable). Pauses on hover/focus, with an explicit pause control, when
 * off-screen, and under reduced motion (then it becomes a swipeable row).
 */
export function FreeToolsSection() {
  const ref = useRef<HTMLElement>(null)
  useInView(ref, { rootMargin: '100px' })
  const [paused, setPaused] = useState(false)

  return (
    <section ref={ref} id={sectionIds.freeTools} className="tools-band" aria-labelledby="free-tools-title" data-paused={paused}>
      <div className="tools-band__head">
        <h2 id="free-tools-title" className="tools-band__title">
          <span className="tools-band__eyebrow">Free Tools</span>
          <span className="tools-band__lead">Six browser-based tools, free to use.</span>
        </h2>
        <p className="tools-band__copy">{freeToolsIntro}</p>
        <div className="tools-band__actions">
          <button type="button" className="tools-band__pause" aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
            <Icon name={paused ? 'play' : 'pause'} size={14} />
            <span>{paused ? 'Play' : 'Pause'} tools carousel</span>
          </button>
          <a className="text-link" href={links.freeTools} data-ft-loc="homepage_strip">
            <span>Try them free</span>
            <Icon name="arrowRight" size={16} className="btn__icon" />
          </a>
        </div>
      </div>

      <div className="tools-marquee" style={{ '--tool-count': freeTools.length } as CSSProperties}>
        <div className="tools-marquee__track">
          <ul className="tools-marquee__list" aria-label="Free tools">
            {freeTools.map((t) => (
              <ToolCard key={t.name} tool={t} />
            ))}
          </ul>
          <ul className="tools-marquee__list tools-marquee__list--clone" aria-hidden="true">
            {freeTools.map((t) => (
              <ToolCard key={t.name} tool={t} hidden />
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
