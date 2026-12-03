import { useState, type CSSProperties, type ReactNode } from 'react'
import { Icon, type IconName } from '../../../components/ui/Icon'
import { Tabs } from '../../../components/ui/Tabs'
import { panelId, tabId } from '../../../components/ui/tabIds'
import { aeoPoints, aeoSamples, foundIntro, ids, schemaTypes, seoPoints, type Checkpoint } from '../data/content'
import { WdHeading, WdSection } from './parts'

/*
 * "Built to Be Found": SEO foundations, AEO readiness and schema markup, each
 * with an interactive diagram. Selecting a point lights up the part of the
 * diagram it is about. Diagrams use placeholder content for a fictional
 * business and say so; nothing here claims a guaranteed result.
 */

const BASE = 'wd-found'
type AreaId = 'seo' | 'aeo' | 'schema'

const AREAS: { id: AreaId; title: string; line: string; icon: IconName }[] = [
  { id: 'seo', title: 'SEO Foundations', line: 'Pages search engines can crawl, understand and index.', icon: 'seo' },
  { id: 'aeo', title: 'AEO Readiness', line: 'Content organized as clear questions and direct answers.', icon: 'faq' },
  { id: 'schema', title: 'Schema Markup', line: 'Structured data that describes what each page is about.', icon: 'code' },
]

/** Disclosure list: one point open at a time; the open point drives the diagram. */
function PointList({ label, points, value, onChange }: { label: string; points: Checkpoint[]; value: string; onChange: (id: string) => void }) {
  return (
    <ol className="wd-points" aria-label={label}>
      {points.map((p, i) => {
        const on = p.id === value
        return (
          <li key={p.id} className="wd-points__item" data-on={on}>
            <button type="button" className="wd-points__btn" aria-expanded={on} aria-controls={`wd-pt-${p.id}`} onClick={() => onChange(p.id)}>
              <span className="wd-points__n" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              {p.title}
            </button>
            <div id={`wd-pt-${p.id}`} className="wd-points__body" inert={!on}>
              <div className="wd-points__clip">
                <p>{p.body}</p>
              </div>
            </div>
          </li>
        )
      })}
    </ol>
  )
}

function Zone({ z, className, children, tag }: { z: string; className?: string; children: ReactNode; tag?: string }) {
  return (
    <div className={`wd-z${className ? ` ${className}` : ''}`} data-z={z}>
      {tag && <span className="wd-z__tag">{tag}</span>}
      {children}
    </div>
  )
}

function SeoPanel() {
  const [focus, setFocus] = useState(seoPoints[0].id)
  const zone = seoPoints.find((p) => p.id === focus)!.zone
  return (
    <div className="wd-found__panel">
      <PointList label="SEO foundations" points={seoPoints} value={focus} onChange={setFocus} />
      <figure className="wd-diagram">
        <div className="wd-anat" data-zone={zone} aria-hidden="true">
          <Zone z="snippet" className="wd-anat__serp" tag="Search result">
            <span className="wd-anat__url">example.com › services › drain-cleaning</span>
            <span className="wd-anat__t">Drain Cleaning in [City] | Your Plumbing Company</span>
            <span className="wd-anat__d">Same-day drain cleaning for homes in [City]. See how it works and request a visit online.</span>
          </Zone>
          <Zone z="page" className="wd-anat__page" tag="Page">
            <div className="wd-anat__bar">
              <span>
                <Icon name="shield" size={11} /> HTTPS
              </span>
              <span>Mobile-friendly</span>
              <span>Fast</span>
            </div>
            <Zone z="links" className="wd-anat__nav" tag="Links">
              <i>Home</i>
              <i>Services</i>
              <i>Areas</i>
              <i>Contact</i>
            </Zone>
            <Zone z="headings" className="wd-anat__h1" tag="H1">
              Drain Cleaning in [City]
            </Zone>
            <Zone z="content" className="wd-anat__copy" tag="Content">
              <i style={{ '--w': '92%' } as CSSProperties} />
              <i style={{ '--w': '78%' } as CSSProperties} />
              <i style={{ '--w': '85%' } as CSSProperties} />
            </Zone>
            <div className="wd-anat__row">
              <Zone z="image" className="wd-anat__img" tag="Image">
                <span>alt=&quot;Technician clearing a kitchen drain&quot;</span>
              </Zone>
              <div className="wd-anat__col">
                <Zone z="headings" className="wd-anat__h2" tag="H2">
                  How it works
                </Zone>
                <Zone z="links" className="wd-anat__inline" tag="Link">
                  <i style={{ '--w': '70%' } as CSSProperties} />
                  <span>→ Water heater repair</span>
                </Zone>
              </div>
            </div>
          </Zone>
          <Zone z="files" className="wd-anat__files" tag="Files">
            <span>/robots.txt</span>
            <span>/sitemap.xml</span>
          </Zone>
          <Zone z="crawl" className="wd-anat__crawl" tag="Crawler">
            <span>
              <Icon name="link" size={12} /> 200 OK · indexable · canonical
            </span>
          </Zone>
        </div>
        <figcaption>Illustration with a fictional business. The highlighted area is what the selected point affects.</figcaption>
      </figure>
    </div>
  )
}

function AeoPanel() {
  const [focus, setFocus] = useState(aeoPoints[0].id)
  const [sample, setSample] = useState(aeoSamples[0].id)
  const zone = aeoPoints.find((p) => p.id === focus)!.zone
  const s = aeoSamples.find((q) => q.id === sample)!
  return (
    <div className="wd-found__panel">
      <PointList label="AEO readiness" points={aeoPoints} value={focus} onChange={setFocus} />
      <figure className="wd-diagram">
        <div className="wd-samples" role="group" aria-label="Example questions">
          {aeoSamples.map((q) => (
            <button key={q.id} type="button" className="wd-chipbtn" aria-pressed={q.id === sample} onClick={() => setSample(q.id)}>
              {q.question}
            </button>
          ))}
        </div>
        <div className="wd-answer" data-zone={zone} key={sample}>
          <Zone z="question" className="wd-answer__q" tag="Question (H2)">
            {s.question}
          </Zone>
          <Zone z="answer" className="wd-answer__a" tag="Direct answer">
            {s.answer}
          </Zone>
          <Zone z="detail" className="wd-answer__d" tag="Supporting detail">
            <ul>
              {s.detail.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </Zone>
          <Zone z="entities" className="wd-answer__e" tag="Entities">
            {s.entities.map((e) => (
              <span key={e}>{e}</span>
            ))}
          </Zone>
        </div>
        <figcaption>Example answer block for a fictional business; bracketed text is a placeholder.</figcaption>
      </figure>
    </div>
  )
}

/* Hexagon around the page node (percent of the graph box). */
const NODE_POS = schemaTypes.map((_, i) => {
  const a = ((-90 + i * 60) * Math.PI) / 180
  return { x: 50 + Math.cos(a) * 36, y: 50 + Math.sin(a) * 38 }
})

function SchemaPanel() {
  const [sel, setSel] = useState(schemaTypes[2].id)
  const t = schemaTypes.find((x) => x.id === sel)!
  return (
    <div className="wd-found__panel wd-found__panel--schema">
      <div className="wd-schema">
        <div className="wd-schema__graph" role="group" aria-label="Schema types">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {NODE_POS.map((p, i) => (
              <line key={schemaTypes[i].id} x1="50" y1="50" x2={p.x} y2={p.y} data-on={schemaTypes[i].id === sel} pathLength={1} />
            ))}
          </svg>
          <div className="wd-schema__page" aria-hidden="true">
            <Icon name="document" size={20} />
            <span>Web page</span>
            <small>&lt;script type=&quot;application/ld+json&quot;&gt;</small>
          </div>
          {schemaTypes.map((s, i) => (
            <button
              key={s.id}
              type="button"
              className="wd-schema__node"
              style={{ left: `${NODE_POS[i].x}%`, top: `${NODE_POS[i].y}%` } as CSSProperties}
              aria-pressed={s.id === sel}
              onClick={() => setSel(s.id)}
            >
              {s.type}
            </button>
          ))}
        </div>
        <div className="wd-schema__detail" aria-live="polite">
          <h3 className="wd-schema__type">{t.type}</h3>
          <dl>
            <div>
              <dt>Describes</dt>
              <dd>{t.describes}</dd>
            </div>
            <div>
              <dt>Use it when</dt>
              <dd>{t.useWhen}</dd>
            </div>
          </dl>
          <pre className="wd-code" tabIndex={0} aria-label={`Example ${t.type} JSON-LD`}>
            <code>{t.sample}</code>
          </pre>
        </div>
      </div>
      <p className="wd-found__fine">
        Types are chosen page by page; not every site needs every type, and the markup must match what the page shows. Examples use placeholder values. Markup is checked with Google’s Rich Results Test and the Schema Markup Validator.
      </p>
    </div>
  )
}

export function SeoAeoSection() {
  const [area, setArea] = useState<AreaId>('seo')
  return (
    <WdSection id={ids.found} atmos="stack" tone="panel" labelledBy="wd-found-title" className="wd-found">
      <WdHeading id="wd-found-title" eyebrow={foundIntro.eyebrow} title={foundIntro.title} intro={foundIntro.intro} />
      <Tabs
        idBase={BASE}
        label="Search foundations"
        className="wd-found__tabs"
        value={area}
        onChange={(id) => setArea(id as AreaId)}
        items={AREAS.map((a) => ({
          id: a.id,
          label: (
            <>
              <span className="wd-found__tab-icon" aria-hidden="true">
                <Icon name={a.icon} size={20} />
              </span>
              <span className="wd-found__tab-text">
                <strong>{a.title}</strong>
                <small>{a.line}</small>
              </span>
            </>
          ),
        }))}
      />
      {AREAS.map((a) => (
        <div key={a.id} role="tabpanel" id={panelId(BASE, a.id)} aria-labelledby={tabId(BASE, a.id)} hidden={a.id !== area} tabIndex={0} className="wd-found__tabpanel">
          {/* All three are in the HTML (hidden when inactive), and keep their state between tabs. */}
          {a.id === 'seo' && <SeoPanel />}
          {a.id === 'aeo' && <AeoPanel />}
          {a.id === 'schema' && <SchemaPanel />}
        </div>
      ))}
      <p className="wd-found__note">
        <Icon name="shield" size={16} />
        {foundIntro.note}
      </p>
    </WdSection>
  )
}
