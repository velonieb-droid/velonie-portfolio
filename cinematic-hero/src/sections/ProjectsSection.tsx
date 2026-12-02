import { useId, useState, type CSSProperties } from 'react'
import { sectionIds } from '../config/links'
import { projectFilters, projects, projectsIntro, statusKinds, type Project, type ProjectCategory } from '../content/evidence'
import { FlowDiagram } from '../components/motion/FlowDiagram'
import { Icon } from '../components/ui/Icon'
import { Chip, PrimaryButton, SectionContainer, SectionHeading } from '../components/ui/primitives'
import { RevealOnScroll } from '../components/ui/RevealOnScroll'
import './styles/projects.css'

/**
 * Project work: nine detailed summaries as a filterable index + featured view.
 * Status is always shown exactly as published, and each status kind keeps
 * research, audits, staged configuration and built systems visibly distinct.
 */
export function ProjectsSection() {
  const [filter, setFilter] = useState<'all' | ProjectCategory>('all')
  const visible = filter === 'all' ? projects : projects.filter((p) => p.category === filter)
  const [selectedId, setSelectedId] = useState(projects[0].id)
  const selected: Project = visible.find((p) => p.id === selectedId) ?? visible[0]
  const detailId = useId()

  const choose = (f: 'all' | ProjectCategory) => {
    setFilter(f)
    const list = f === 'all' ? projects : projects.filter((p) => p.category === f)
    if (!list.some((p) => p.id === selectedId)) setSelectedId(list[0].id)
  }

  return (
    <SectionContainer id={sectionIds.projects} labelledBy="projects-title" tone="base" className="projects">
      <RevealOnScroll variant="clip">
        <SectionHeading id="projects-title" eyebrow={projectsIntro.eyebrow} title={projectsIntro.title} intro={projectsIntro.intro} align="split" />
      </RevealOnScroll>

      <div className="projects__filters" role="group" aria-label="Filter projects">
        {projectFilters.map((f) => {
          const count = f.id === 'all' ? projects.length : projects.filter((p) => p.category === f.id).length
          return (
            <button key={f.id} type="button" className="filter" aria-pressed={filter === f.id} onClick={() => choose(f.id)}>
              {f.label}
              <span className="filter__count">{count}</span>
            </button>
          )
        })}
      </div>
      <p className="visually-hidden" role="status">
        {visible.length} projects shown
      </p>

      <div className="projects__explorer">
        <ul className="projects__index" aria-label="Projects">
          {visible.map((p, i) => (
            <li key={p.id} style={{ '--i': i } as CSSProperties}>
              <button
                type="button"
                className="pindex"
                aria-pressed={p.id === selected.id}
                aria-controls={detailId}
                onClick={() => setSelectedId(p.id)}
              >
                <span className="pindex__client">{p.client}</span>
                <span className="pindex__title">{p.title}</span>
                <span className={`pindex__status pindex__status--${p.kind}`}>{statusKinds[p.kind]}</span>
              </button>
            </li>
          ))}
        </ul>

        <article id={detailId} className="pdetail" aria-live="polite" key={selected.id}>
          <p className="pdetail__client">{selected.client}</p>
          <h3 className="pdetail__title">{selected.title}</h3>
          <p className="pdetail__summary">{selected.summary}</p>

          <div className="pdetail__tech" aria-label="Technologies">
            {selected.technologies.map((t) => (
              <Chip key={t}>{t}</Chip>
            ))}
          </div>

          <FlowDiagram variant="mini" nodes={selected.flow.map((label) => ({ label }))} label={`System flow: ${selected.flow.join(', then ')}`} />

          <details className="pdetail__more" open>
            <summary>
              <Icon name="layers" size={16} />
              Technical details
            </summary>
            <ul className="pdetail__list">
              {selected.details.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </details>

          <div className={`pdetail__status pdetail__status--${selected.kind}`}>
            <p className="pdetail__status-label">{selected.statusLabel}</p>
            <p>{selected.statusNote}</p>
          </div>

          {selected.caseStudy && (
            <PrimaryButton href={selected.caseStudy.href} event={{ name: 'service_interest_click', params: { project: selected.id } }}>
              {selected.caseStudy.label}
            </PrimaryButton>
          )}
        </article>
      </div>
    </SectionContainer>
  )
}
