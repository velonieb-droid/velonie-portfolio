import { useRef, useState, type CSSProperties } from 'react'
import { sectionIds } from '../config/links'
import { reliability, reliabilityIntro } from '../content/services'
import { Icon, type IconName } from '../components/ui/Icon'
import { SectionContainer, SectionHeading } from '../components/ui/primitives'
import { RevealOnScroll } from '../components/ui/RevealOnScroll'
import { useInView } from '../hooks/useInView'
import './styles/reliability.css'

const ICONS: IconName[] = ['audit', 'link', 'document']

function Principle({ p, index }: { p: (typeof reliability)[number]; index: number }) {
  const ref = useRef<HTMLElement>(null)
  const seen = useInView(ref, { once: true, threshold: 0.4 })
  const [run, setRun] = useState(0)

  return (
    <article ref={ref} className="principle" data-run={seen ? 'go' : 'wait'} aria-labelledby={`principle-${p.id}`}>
      <div className="principle__head">
        <span className="principle__icon" aria-hidden="true">
          <Icon name={ICONS[index]} size={20} />
        </span>
        <h3 id={`principle-${p.id}`}>{p.title}</h3>
      </div>
      <p className="principle__body">{p.body}</p>
      <ol className="principle__checks" key={run} aria-label={`What gets checked: ${p.checks.join(', ')}`}>
        {p.checks.map((c, i) => (
          <li key={c} style={{ '--i': i } as CSSProperties}>
            <span className="principle__tick" aria-hidden="true">
              <Icon name="check" size={13} />
            </span>
            {c}
          </li>
        ))}
      </ol>
      <button type="button" className="principle__rerun" onClick={() => setRun((r) => r + 1)}>
        <Icon name="motion" size={14} />
        Run check again
      </button>
    </article>
  )
}

/** Why clients hire me: three principles shown as live verification sequences. */
export function ReliabilitySection() {
  return (
    <SectionContainer id={sectionIds.why} labelledBy="why-title" tone="panel" className="reliability">
      <RevealOnScroll variant="clip">
        <SectionHeading id="why-title" eyebrow={reliabilityIntro.eyebrow} title={reliabilityIntro.title} intro={reliabilityIntro.intro} align="center" />
      </RevealOnScroll>
      <div className="reliability__grid">
        {reliability.map((p, i) => (
          <RevealOnScroll key={p.id} variant="scale" delay={i * 0.08}>
            <Principle p={p} index={i} />
          </RevealOnScroll>
        ))}
      </div>
    </SectionContainer>
  )
}
