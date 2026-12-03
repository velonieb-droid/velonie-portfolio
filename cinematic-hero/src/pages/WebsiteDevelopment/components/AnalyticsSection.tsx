import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Icon } from '../../../components/ui/Icon'
import { RevealOnScroll } from '../../../components/ui/RevealOnScroll'
import { ga4, gsc, ids, tagPipeline, trackingIntro, type Ga4Action, type PipelineNode } from '../data/content'
import { WdHeading, WdSection } from './parts'

/*
 * "Track What Matters": three technical panels.
 *
 * Everything here is a SIMULATION. No number is real (the Search Console chart
 * has no values at all) and nothing is sent to Google: the simulated GA4
 * events only appear in this page's own log. The page's real analytics module
 * is not called from this section.
 *
 * Accuracy: Search Console is shown as a separate platform. Its data comes
 * from Google Search, not from tags on the site, so it is not a node in the
 * website → GTM / Google tag → GA4 event pipeline.
 */

/* ── Google Search Console (illustrative chart, no values) ── */

const METRIC_COLORS: Record<string, string> = { clicks: '#4f8bff', impressions: '#a66bff', ctr: '#22c38e', position: '#ff9a3d' }

/** Smooth illustrative series (0–1), deterministic. */
const series = (seed: number, trend: number) =>
  Array.from({ length: 28 }, (_, i) => {
    const t = i / 27
    const wave = Math.sin(i * 0.9 + seed) * 0.08 + Math.sin(i * 0.37 + seed * 2) * 0.06
    return Math.min(0.95, Math.max(0.06, 0.32 + trend * t + wave))
  })

const SERIES: Record<string, number[]> = { clicks: series(1, 0.3), impressions: series(2.4, 0.42), ctr: series(4.1, 0.08), position: series(5.3, -0.12) }

const toPath = (v: number[]) => v.map((y, i) => `${i ? 'L' : 'M'}${((i / (v.length - 1)) * 100).toFixed(2)} ${(100 - y * 100).toFixed(2)}`).join(' ')

function SearchConsolePanel() {
  const [on, setOn] = useState<string[]>(['clicks', 'impressions'])
  const [focus, setFocus] = useState('clicks')
  const toggle = (id: string) => {
    setFocus(id)
    setOn((cur) => (cur.includes(id) ? (cur.length > 1 ? cur.filter((x) => x !== id) : cur) : [...cur, id]))
  }
  const metric = gsc.metrics.find((m) => m.id === focus)!
  return (
    <article className="wd-dash wd-dash--gsc glass" aria-labelledby="wd-gsc-title">
      <header className="wd-dash__head">
        <span className="wd-dash__logo wd-dash__logo--gsc" aria-hidden="true">
          <Icon name="seo" size={18} />
        </span>
        <div>
          <h3 id="wd-gsc-title">{gsc.title}</h3>
          <p>{gsc.role}</p>
        </div>
        <span className="wd-dash__badge">Illustrative</span>
      </header>
      <div className="wd-gsc__tiles" role="group" aria-label="Performance metrics shown on the chart">
        {gsc.metrics.map((m) => (
          <button key={m.id} type="button" className="wd-gsc__tile" aria-pressed={on.includes(m.id)} onClick={() => toggle(m.id)} style={{ '--mc': METRIC_COLORS[m.id] } as CSSProperties}>
            <span className="wd-gsc__check" aria-hidden="true">
              <Icon name="check" size={12} />
            </span>
            {m.label}
          </button>
        ))}
      </div>
      <p className="wd-gsc__explain" aria-live="polite">
        <strong>{metric.label}:</strong> {metric.body}
      </p>
      <div className="wd-gsc__chart" aria-hidden="true">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          {[25, 50, 75].map((y) => (
            <line key={y} x1="0" x2="100" y1={y} y2={y} className="wd-gsc__grid" />
          ))}
          {gsc.metrics.map((m) => (
            <path key={m.id} d={toPath(SERIES[m.id])} className="wd-gsc__line" data-on={on.includes(m.id)} style={{ '--mc': METRIC_COLORS[m.id] } as CSSProperties} pathLength={1} />
          ))}
        </svg>
        <span className="wd-gsc__axis">Last 28 days · sample shape, no real values</span>
      </div>
      <div className="wd-gsc__lower">
        <div className="wd-gsc__queries">
          <p className="wd-mini-label">Search queries</p>
          <ul>
            {gsc.queries.map((q, i) => (
              <li key={q} style={{ '--w': `${92 - i * 17}%` } as CSSProperties}>
                <span>{q}</span>
                <i aria-hidden="true" />
              </li>
            ))}
          </ul>
        </div>
        <dl className="wd-gsc__status">
          {gsc.status.map((s) => (
            <div key={s.label}>
              <dt>{s.label}</dt>
              <dd>{s.body}</dd>
            </div>
          ))}
        </dl>
      </div>
    </article>
  )
}

/* ── GA4 event stream ── */

interface LogRow {
  n: number
  event: string
  params: Record<string, string>
  key: boolean
  auto?: boolean
  via?: string
}

const SEED: LogRow[] = [
  { n: 1, event: 'session_start', params: { source: 'google', medium: 'organic' }, key: false, auto: true },
  { n: 2, event: 'page_view', params: { page: '/' }, key: false, auto: true },
]

function Ga4Panel({ log, onAction, onReset }: { log: LogRow[]; onAction: (a: Ga4Action) => void; onReset: () => void }) {
  return (
    <article className="wd-dash wd-dash--ga4 glass" aria-labelledby="wd-ga4-title">
      <header className="wd-dash__head">
        <span className="wd-dash__logo wd-dash__logo--ga4" aria-hidden="true">
          <Icon name="chart" size={18} />
        </span>
        <div>
          <h3 id="wd-ga4-title">{ga4.title}</h3>
          <p>{ga4.role}</p>
        </div>
        <span className="wd-dash__badge">Simulation</span>
      </header>
      <ul className="wd-ga4__topics" aria-label="What GA4 reports on">
        {ga4.topics.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      <p className="wd-mini-label">Try a visitor action</p>
      <div className="wd-ga4__actions">
        {ga4.actions.map((a) => (
          <button key={a.id} type="button" className="wd-chipbtn wd-chipbtn--action" onClick={() => onAction(a)}>
            <Icon name="play" size={12} />
            {a.label}
          </button>
        ))}
      </div>
      <div className="wd-ga4__stream">
        <div className="wd-ga4__stream-head">
          <span>Event stream</span>
          <button type="button" className="wd-ga4__reset" onClick={onReset}>
            Reset
          </button>
        </div>
        <ol className="wd-ga4__log" aria-live="polite" aria-label="Simulated events">
          {log.map((r) => (
            <li key={r.n} className="wd-ga4__row" data-key={r.key} data-auto={!!r.auto}>
              <code className="wd-ga4__event">{r.event}</code>
              <span className="wd-ga4__params">
                {Object.entries(r.params)
                  .map(([k, v]) => `${k}: ${v}`)
                  .join(' · ')}
              </span>
              <span className="wd-ga4__flags">
                {r.auto && <em>automatic</em>}
                {r.via && <em>{r.via}</em>}
                {r.key && <strong>key event</strong>}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </article>
  )
}

/* ── Google tag / GTM pipeline ── */

function Pipeline({ onSend }: { onSend: (a: Ga4Action) => void }) {
  const [node, setNode] = useState<PipelineNode['id']>('gtm')
  const [run, setRun] = useState(0)
  const [action, setAction] = useState<Ga4Action>(ga4.actions[1])
  const busy = useRef<number | null>(null)
  const current = tagPipeline.nodes.find((n) => n.id === node)!
  useEffect(() => () => {
    if (busy.current) window.clearTimeout(busy.current)
  }, [])

  const send = (a: Ga4Action) => {
    setAction(a)
    setRun((n) => n + 1)
    // The event "arrives" in GA4 when the packet does (CSS: 1.6 s; instant with reduced motion).
    if (busy.current) window.clearTimeout(busy.current)
    const instant = window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'paused'
    busy.current = window.setTimeout(() => onSend(a), instant ? 0 : 1500)
  }

  return (
    <article className="wd-pipe glass glass--raised" aria-labelledby="wd-pipe-title">
      <header className="wd-dash__head">
        <span className="wd-dash__logo wd-dash__logo--gtm" aria-hidden="true">
          <Icon name="tag" size={18} />
        </span>
        <div>
          <h3 id="wd-pipe-title">{tagPipeline.title}</h3>
          <p>{tagPipeline.role}</p>
        </div>
      </header>

      <div className="wd-pipe__layout">
        <div className="wd-pipe__flow">
          <ol className="wd-pipe__nodes" aria-label="Event path" key={run}>
            {tagPipeline.nodes.map((n, i) => (
              <li key={n.id} className="wd-pipe__step" style={{ '--i': i } as CSSProperties}>
                <button type="button" className="wd-pipe__node" aria-pressed={n.id === node} onClick={() => setNode(n.id)} data-fire={run > 0}>
                  <span className="wd-pipe__node-title">{n.title}</span>
                  <code>{n.sub}</code>
                </button>
                {i < tagPipeline.nodes.length - 1 && (
                  <span className="wd-pipe__link" aria-hidden="true">
                    {run > 0 && <span className="wd-pipe__packet" />}
                  </span>
                )}
              </li>
            ))}
          </ol>
          <p className="wd-pipe__explain" aria-live="polite">
            <strong>{current.title}.</strong> {current.body}
          </p>
          <div className="wd-pipe__send">
            <span className="wd-mini-label">Send a test event</span>
            {ga4.actions.map((a) => (
              <button key={a.id} type="button" className="wd-chipbtn" aria-pressed={run > 0 && a.id === action.id} onClick={() => send(a)}>
                {a.event}
              </button>
            ))}
          </div>
        </div>

        <aside className="wd-pipe__gsc" aria-labelledby="wd-pipe-gsc">
          <p className="wd-pipe__gsc-title" id="wd-pipe-gsc">
            <Icon name="seo" size={16} /> Google Search Console
          </p>
          <p>{tagPipeline.gscNote}</p>
        </aside>
      </div>

      <ul className="wd-pipe__tasks" aria-label="Tracking setup can include">
        {tagPipeline.tasks.map((t) => (
          <li key={t}>
            <Icon name="check" size={14} />
            {t}
          </li>
        ))}
      </ul>
    </article>
  )
}

export function AnalyticsSection() {
  const [log, setLog] = useState<LogRow[]>(SEED)
  const counter = useRef(SEED.length)

  const push = (a: Ga4Action, via?: string) => {
    counter.current += 1
    const row: LogRow = { n: counter.current, event: a.event, params: a.params, key: a.key, via }
    setLog((cur) => [row, ...cur].slice(0, 7))
  }

  return (
    <WdSection id={ids.tracking} atmos="lab" tone="deep" labelledBy="wd-track-title" className="wd-track">
      <WdHeading id="wd-track-title" eyebrow={trackingIntro.eyebrow} title={trackingIntro.title} intro={trackingIntro.intro} aside={<p className="wd-track__disclaimer">{trackingIntro.illustrative}</p>} />
      <div className="wd-track__grid">
        <RevealOnScroll variant="slide-right">
          <SearchConsolePanel />
        </RevealOnScroll>
        <RevealOnScroll variant="slide-left" delay={0.08}>
          <Ga4Panel log={log} onAction={(a) => push(a)} onReset={() => setLog(SEED)} />
        </RevealOnScroll>
        <RevealOnScroll variant="rise" className="wd-track__wide">
          <Pipeline onSend={(a) => push(a, 'via GTM')} />
        </RevealOnScroll>
      </div>
    </WdSection>
  )
}
