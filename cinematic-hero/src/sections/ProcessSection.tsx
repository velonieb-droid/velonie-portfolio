import { useEffect, useRef } from 'react'
import { sectionIds } from '../config/links'
import { processIntro, processSteps } from '../content/services'
import { SectionContainer, SectionHeading } from '../components/ui/primitives'
import { RevealOnScroll } from '../components/ui/RevealOnScroll'
import { useReducedMotion } from '../hooks/useReducedMotion'
import './styles/process.css'

/**
 * How I work: an illuminated timeline driven by scroll position. The rail
 * fills as the reader moves through the steps and each node lights when
 * reached. It only reads scroll position (one passive listener, rAF-throttled,
 * active only while the section is near the viewport); it never takes over
 * scrolling. Under reduced motion every step is lit.
 */
export function ProcessSection() {
  const railRef = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    const rail = railRef.current
    if (!rail) return
    const steps = [...rail.querySelectorAll<HTMLElement>('.step')]
    if (reduced) {
      rail.style.setProperty('--progress', '1')
      steps.forEach((s) => (s.dataset.lit = 'true'))
      return
    }

    let raf = 0
    let near = false
    const update = () => {
      raf = 0
      const r = rail.getBoundingClientRect()
      const focus = window.innerHeight * 0.6
      const progress = Math.min(1, Math.max(0, (focus - r.top) / r.height))
      rail.style.setProperty('--progress', progress.toFixed(4))
      steps.forEach((s) => {
        const sr = s.getBoundingClientRect()
        s.dataset.lit = sr.top + 24 < focus ? 'true' : 'false'
      })
    }
    const onScroll = () => {
      if (near && !raf) raf = requestAnimationFrame(update)
    }
    const io = new IntersectionObserver(([e]) => {
      near = e.isIntersecting
      if (near) onScroll()
    }, { rootMargin: '200px 0px' })
    io.observe(rail)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    update()
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [reduced])

  return (
    <SectionContainer id={sectionIds.process} labelledBy="process-title" tone="deep" className="process">
      <div className="process__layout">
        <div className="process__intro">
          <RevealOnScroll variant="clip">
            <SectionHeading id="process-title" eyebrow={processIntro.eyebrow} title={processIntro.title} intro={processIntro.intro} />
          </RevealOnScroll>
        </div>
        <div ref={railRef} className="process__rail">
          <span className="process__track" aria-hidden="true">
            <span className="process__fill" />
          </span>
          <ol className="process__steps">
          {processSteps.map((s) => (
            <li key={s.n} className="step" data-lit="false">
              <span className="step__node" aria-hidden="true">
                {s.n}
              </span>
              <div className="step__card">
                <p className="step__n">Step {s.n}</p>
                <h3 className="step__title">{s.title}</h3>
                <p className="step__body">{s.body}</p>
              </div>
            </li>
          ))}
          </ol>
        </div>
      </div>
    </SectionContainer>
  )
}
