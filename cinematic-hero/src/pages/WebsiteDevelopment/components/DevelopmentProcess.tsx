import { useRef, useState, type CSSProperties } from 'react'
import { Icon } from '../../../components/ui/Icon'
import { Tabs } from '../../../components/ui/Tabs'
import { panelId, tabId } from '../../../components/ui/tabIds'
import { useInView } from '../../../hooks/useInView'
import { ids, processIntro, processSteps } from '../data/content'
import { WdHeading, WdSection } from './parts'

/*
 * Five-step process as a horizontal stepper (WAI-ARIA tabs). The rail fills
 * up to the selected step; the first time the section scrolls into view the
 * rail draws and the steps light up in order (CSS, skipped with reduced motion).
 */
const BASE = 'wd-process'

export function DevelopmentProcess() {
  const [step, setStep] = useState(processSteps[0].id)
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref, { rootMargin: '0px 0px -20% 0px', once: true })
  const index = processSteps.findIndex((s) => s.id === step)
  const current = processSteps[index]
  const go = (d: number) => setStep(processSteps[Math.min(processSteps.length - 1, Math.max(0, index + d))].id)

  return (
    <WdSection id={ids.process} atmos="process" labelledBy="wd-process-title" className="wd-process">
      <WdHeading id="wd-process-title" eyebrow={processIntro.eyebrow} title={processIntro.title} intro={processIntro.intro} align="center" />
      <div ref={ref} className="wd-stepper" data-seen={seen} style={{ '--progress': index / (processSteps.length - 1) } as CSSProperties}>
        <div className="wd-stepper__rail" aria-hidden="true">
          <span className="wd-stepper__fill" />
        </div>
        <Tabs
          idBase={BASE}
          label="Development process steps"
          className="wd-stepper__tabs"
          value={step}
          onChange={setStep}
          items={processSteps.map((s, i) => ({
            id: s.id,
            label: (
              <>
                <span className="wd-stepper__dot" data-done={i < index} style={{ '--i': i } as CSSProperties} aria-hidden="true">
                  {i < index ? <Icon name="check" size={14} /> : s.n}
                </span>
                <span className="wd-stepper__name">{s.title}</span>
              </>
            ),
          }))}
        />
      </div>
      <div className="wd-stepper__panel glass" role="tabpanel" id={panelId(BASE, current.id)} aria-labelledby={tabId(BASE, current.id)} tabIndex={0}>
        <div className="wd-stepper__copy wd-swap" key={current.id}>
          <p className="wd-stepper__count">
            Step {index + 1} of {processSteps.length}
          </p>
          <h3 className="wd-stepper__title">
            <span aria-hidden="true">{current.n}</span> {current.title}
          </h3>
          <p>{current.body}</p>
        </div>
        <div className="wd-stepper__deliver wd-swap" key={`${current.id}-d`}>
          <p className="wd-mini-label">Deliverables</p>
          <ul>
            {current.deliverables.map((d) => (
              <li key={d}>
                <Icon name="document" size={16} />
                {d}
              </li>
            ))}
          </ul>
          <div className="wd-stepper__nav">
            <button type="button" className="wd-btn-icon" onClick={() => go(-1)} disabled={index === 0}>
              <Icon name="arrowRight" size={16} className="flip-x" />
              <span>Previous</span>
            </button>
            <button type="button" className="wd-btn-icon" onClick={() => go(1)} disabled={index === processSteps.length - 1}>
              <span>Next step</span>
              <Icon name="arrowRight" size={16} />
            </button>
          </div>
        </div>
      </div>
    </WdSection>
  )
}
