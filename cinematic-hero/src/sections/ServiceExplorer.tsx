import { useRef, useState, type CSSProperties } from 'react'
import { isExternal, links } from '../config/links'
import type { Service } from '../content/services'
import { FlowDiagram } from '../components/motion/FlowDiagram'
import { Icon, type IconName } from '../components/ui/Icon'
import { Tabs } from '../components/ui/Tabs'
import { WebStudioLink } from '../components/ui/WebStudioLink'
import { panelId, tabId } from '../components/ui/tabIds'
import { useInView } from '../hooks/useInView'
import './styles/services.css'

/** Measurement funnel: narrowing stages to show what gets checked between click and lead. Not data. */
function FunnelDiagram({ steps, label }: { steps: string[]; label: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useInView(ref, { rootMargin: '100px' })
  return (
    <div ref={ref} className="funnel">
      <ol className="funnel__list" aria-label={label}>
        {steps.map((s, i) => (
          <li key={s} className="funnel__step" style={{ '--i': i, '--w': `${100 - i * (46 / Math.max(1, steps.length - 1))}%` } as CSSProperties}>
            <span className="funnel__bar" aria-hidden="true">
              <span className="funnel__scan" />
            </span>
            <span className="funnel__label">{s}</span>
          </li>
        ))}
      </ol>
      <p className="flow__note">Illustrative: the checkpoints reviewed, not measured values.</p>
    </div>
  )
}

interface ServiceExplorerProps {
  idBase: string
  services: Service[]
  icons: IconName[]
  diagram: 'flow' | 'funnel'
  label: string
}

/**
 * Interactive service explorer: choosing a service reveals its exact
 * description, an animated diagram of the workflow it covers, and the existing
 * service-page links.
 */
export function ServiceExplorer({ idBase, services, icons, diagram, label }: ServiceExplorerProps) {
  const [current, setCurrent] = useState(services[0].id)

  return (
    <div className={`explorer explorer--${diagram}`}>
      <Tabs
        idBase={idBase}
        label={label}
        orientation="vertical"
        className="explorer__tabs"
        value={current}
        onChange={(id) => {
          setCurrent(id)
        }}
        items={services.map((s, i) => ({
          id: s.id,
          label: (
            <>
              <span className="explorer__tab-icon" aria-hidden="true">
                <Icon name={icons[i]} size={20} />
              </span>
              <span className="explorer__tab-text">{s.title}</span>
              <Icon name="arrowRight" size={16} className="explorer__tab-arrow" />
            </>
          ),
        }))}
      />

      {services.map((s) => (
        <div
          key={s.id}
          role="tabpanel"
          id={panelId(idBase, s.id)}
          aria-labelledby={tabId(idBase, s.id)}
          hidden={s.id !== current}
          tabIndex={0}
          className="explorer__panel"
        >
          {s.id === current && (
            <>
              <h3 className="explorer__title">{s.title}</h3>
              <p className="explorer__desc">{s.description}</p>
              {diagram === 'flow' ? (
                <FlowDiagram key={s.id} nodes={s.flow.map((label) => ({ label }))} label={`Workflow covered: ${s.flow.join(', ')}`} />
              ) : (
                <FunnelDiagram key={s.id} steps={s.flow} label={`Checkpoints reviewed: ${s.flow.join(', ')}`} />
              )}
              <ul className="explorer__links">
                {s.links.map((l) =>
                  l.href === links.webStudio ? (
                    <li key={l.href}>
                      <WebStudioLink location="service_card" className="btn btn--ghost btn--sm" icon="arrowRight">
                        <span>{l.label}</span>
                      </WebStudioLink>
                    </li>
                  ) : (
                    <li key={l.href}>
                      <a
                        className="text-link"
                        href={l.href}
                        {...(isExternal(l.href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                      >
                        <span>{l.label}</span>
                        <Icon name={isExternal(l.href) ? 'external' : 'arrowRight'} size={16} className="btn__icon" />
                        {isExternal(l.href) && <span className="visually-hidden"> (opens in a new tab)</span>}
                      </a>
                    </li>
                  ),
                )}
              </ul>
            </>
          )}
        </div>
      ))}
    </div>
  )
}
