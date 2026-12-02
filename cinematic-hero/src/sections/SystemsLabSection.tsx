import { useState, type CSSProperties } from 'react'
import { isExternal, sectionIds } from '../config/links'
import { labProblems, systemsLab } from '../content/systemsLab'
import { FlowDiagram } from '../components/motion/FlowDiagram'
import { Icon } from '../components/ui/Icon'
import { MediaPlayer } from '../components/ui/MediaPlayer'
import { Chip, PrimaryButton, SectionContainer, SectionHeading } from '../components/ui/primitives'
import { RevealOnScroll } from '../components/ui/RevealOnScroll'
import { Tabs } from '../components/ui/Tabs'
import { panelId, tabId } from '../components/ui/tabIds'
import { track } from '../lib/analytics'
import './styles/systems-lab.css'

const ID = 'lab'

/**
 * How I Solve It, as an interactive Systems Lab. All six live problems with
 * their exact copy, videos (on demand, captioned) and links. The workflow
 * diagram is labelled illustrative: it explains the approach, not live data.
 */
export function SystemsLabSection() {
  const [current, setCurrent] = useState(labProblems[0].id)
  const p = labProblems.find((x) => x.id === current) ?? labProblems[0]

  const select = (id: string) => {
    setCurrent(id)
    track('how_i_solve_it_tab', { tab: labProblems.find((x) => x.id === id)?.tab ?? id })
  }

  return (
    <SectionContainer id={sectionIds.howISolveIt} labelledBy="his-title" tone="deep" className="lab">
      <RevealOnScroll variant="clip">
        <SectionHeading id="his-title" eyebrow={systemsLab.eyebrow} title={systemsLab.title} intro={systemsLab.intro} align="split" />
      </RevealOnScroll>

      <div className="lab__console">
        <Tabs
          idBase={ID}
          label="Business problems"
          items={labProblems.map((x, i) => ({
            id: x.id,
            label: (
              <>
                <span className="lab__tab-index">{String(i + 1).padStart(2, '0')}</span>
                <span>{x.tab}</span>
              </>
            ),
          }))}
          value={current}
          onChange={select}
          className="lab__tabs"
        />

        {labProblems.map((x) => (
          <div
            key={x.id}
            role="tabpanel"
            id={panelId(ID, x.id)}
            aria-labelledby={tabId(ID, x.id)}
            hidden={x.id !== current}
            tabIndex={0}
            className="lab__panel"
          >
            {x.id === current && (
              <>
                <div className="lab__flow-wrap">
                  <FlowDiagram
                    key={p.id}
                    variant="lab"
                    nodes={p.flow.map((f) => ({ stage: f.stage, label: f.label }))}
                    label={`Illustrative workflow for ${p.tab}`}
                    note="Illustrative workflow: shows the approach, not live data or a client result."
                  />
                </div>

                <div className="lab__grid">
                  <div className="lab__story">
                    <h3 className="lab__title">{p.tab}</h3>
                    <p className="lab__problem">{p.problem}</p>

                    <div className="lab__block">
                      <h4>Why it matters</h4>
                      <p>{p.whyItMatters}</p>
                    </div>

                    <div className="lab__block">
                      <h4>How I solve it</h4>
                      <ol className="lab__steps">
                        {p.howISolveIt.map((step, i) => (
                          <li key={step} style={{ '--i': i } as CSSProperties}>
                            <span className="lab__step-n" aria-hidden="true">
                              {i + 1}
                            </span>
                            {step}
                          </li>
                        ))}
                      </ol>
                    </div>

                    <div className="lab__tech" aria-label="Technologies involved">
                      {p.technologies.map((t) => (
                        <Chip key={t}>{t}</Chip>
                      ))}
                    </div>

                    <p className="lab__outcome">
                      <Icon name="spark" size={16} />
                      <span>
                        <strong>Intended improvement:</strong> {p.improvement}
                      </span>
                    </p>
                  </div>

                  <figure className="lab__media">
                    <MediaPlayer
                      key={p.id}
                      video={p.video}
                      label={p.videoLabel}
                      title={p.tab}
                      meta="30-second explainer"
                      downloadName={p.videoName}
                      aspect="4/3"
                      analytics={{ title: p.id, context: 'how_i_solve_it', playEvent: { name: 'how_i_solve_it_video_play', params: { video: p.id } } }}
                    />
                    <figcaption>{systemsLab.videoCaption}</figcaption>
                    <ul className="lab__links">
                      {p.links.map((l) => (
                        <li key={l.href + l.label}>
                          <a className="text-link" href={l.href} {...(isExternal(l.href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                            <span>{l.label}</span>
                            <Icon name="arrowRight" size={16} className="btn__icon" />
                            {isExternal(l.href) && <span className="visually-hidden"> (opens in a new tab)</span>}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </figure>
                </div>

                <div className="lab__cta">
                  <PrimaryButton href="#book" event={{ name: 'booking_intent', params: { location: 'systems_lab', problem: p.id } }}>
                    Discuss this problem on a call
                  </PrimaryButton>
                </div>
              </>
            )}
          </div>
        ))}
      </div>

      <p className="lab__disclaimer">{systemsLab.disclaimer}</p>
    </SectionContainer>
  )
}
