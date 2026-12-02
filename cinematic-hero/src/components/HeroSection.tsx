import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useHeroBackdropReady, useWebglStatus } from '../background/store'
import { heroClock } from '../engine/clock'
import { fxDataAttributes, fxFlags, useFxFlags } from '../engine/fxFlags'
import { isWebGLAvailable } from '../engine/webglSupport'
import { useParallax } from '../hooks/useParallax'
import { usePauseOffscreen } from '../hooks/usePauseOffscreen'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { PointerLight } from './CinematicLighting'
import { HeroContent } from './HeroContent'
import { AmbientLighting, FilmFinish, WaveGridFallback } from './HeroEffects'
import { HeroStage } from './HeroStage'

/*
 * The backdrop photo, the live wave floor and the particles are drawn behind the
 * hero by GlobalCinematicBackground (one WebGL renderer for the whole page). The
 * hero keeps its lighting, stage, copy and film finish above them, in the same order.
 */

/* Dev-only effects panel (?debug=1). `import.meta.env.DEV` is false in production
   builds, so the panel and its chunk are removed from the bundle entirely. */
const DebugPanel = import.meta.env.DEV ? lazy(() => import('./DebugPanel')) : null
const debugRequested = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('debug') === '1'

export function HeroSection() {
  const heroRef = useRef<HTMLElement>(null)
  const reducedMotion = useReducedMotion()
  const flags = useFxFlags()
  const bgReady = useHeroBackdropReady()
  const status = useWebglStatus()
  // null until mounted, so the prerendered HTML and the first client render agree.
  const [webglSupported, setWebglSupported] = useState<boolean | null>(null)
  useEffect(() => setWebglSupported(isWebGLAvailable()), [])
  useState(() => heroClock.reset()) // one shared timeline per mount

  const interactive = !reducedMotion && flags.mouse
  useParallax(heroRef, { enabled: interactive })
  usePauseOffscreen(heroRef)

  // QA hook in development only: window.__fx.set('trailA', false) etc.
  useEffect(() => {
    if (import.meta.env.DEV) (window as unknown as { __fx: typeof fxFlags }).__fx = fxFlags
  }, [])

  const webgl = webglSupported !== false && status !== 'off' && status !== 'lost'

  return (
    <section
      ref={heroRef}
      className="hero"
      id="top"
      aria-labelledby="hero-title"
      data-bg-ready={bgReady}
      data-webgl={webgl ? 'on' : 'off'}
      {...fxDataAttributes(flags)}
    >
      {/* Static wave-grid.png only when WebGL is unavailable or lost (the WebGL floor loads it as a texture). */}
      {!webgl && <WaveGridFallback />}
      <PointerLight />
      <AmbientLighting />

      <div className="hero__frame">
        {/* Site navigation is fixed at page level (SiteNavigation); this keeps the hero's nav row. */}
        <div className="hero-nav-spacer" aria-hidden="true" />
        <div className="hero__body">
          <HeroContent />
          <div className="hero__stage-slot">
            <HeroStage reducedMotion={reducedMotion} />
          </div>
        </div>
      </div>

      <FilmFinish />

      {DebugPanel && debugRequested && (
        <Suspense fallback={null}>
          <DebugPanel webgl={webgl} />
        </Suspense>
      )}
    </section>
  )
}
