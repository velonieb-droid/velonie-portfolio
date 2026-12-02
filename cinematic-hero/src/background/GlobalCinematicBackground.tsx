import { lazy, Suspense, useEffect, useRef, useState, type CSSProperties } from 'react'
import { useFxFlags } from '../engine/fxFlags'
import { motionPreference, useMotionPaused } from '../engine/motionPreference'
import { pointer } from '../engine/pointer'
import { isWebGLAvailable } from '../engine/webglSupport'
import { useSystemReducedMotion } from '../hooks/useReducedMotion'
import { HeroBackground } from '../components/HeroEffects'
import type { BackgroundProfile } from '../app/routeManifest'
import { activeSectionStore, observeSections, type AtmosphereKey } from './atmosphere'
import type { EngineHandle, EngineMode } from './engine'
import { backgroundSettings, diagnostics, heroBackdropReady, updateBackgroundSettings, useBackgroundSettings, useHeroBackdropReady, useWebglStatus, webglStatus } from './store'
import './background.css'

/* Dev-only panel (?debug=background). Removed from production builds entirely. */
const BackgroundDebugPanel = import.meta.env.DEV ? lazy(() => import('./BackgroundDebugPanel')) : null
const debugRequested = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('debug') === 'background'

/** Default atmosphere of each page profile (sections can still choose their own via data-atmos). */
const PROFILE_ATMOSPHERE: Record<BackgroundProfile, AtmosphereKey> = { home: 'default', content: 'page', utility: 'utility' }

interface Props {
  /** Changes on every route change (the engine re-measures, sections are re-observed). */
  routeKey: string
  profile: BackgroundProfile
  /** Only the homepage has the cinematic hero (backdrop photo + hero framing). */
  hasHero: boolean
}

/**
 * One continuous cinematic environment behind every page. It is mounted once by
 * the app shell, so the single WebGL renderer survives client-side navigation.
 *
 * Paint order (all behind the page content, never receiving pointer events):
 *   1. hero backdrop photo: document-anchored, so it scrolls with the hero
 *   2. section light: CSS gradients whose opacity follows the active section
 *   3. the single WebGL canvas (fixed): wave floor, ribbons, particles, flare
 *
 * The hero's own lighting, stage and copy still paint above the canvas, so the
 * approved composition keeps its order: backdrop → wave → lighting → content.
 */
export function GlobalCinematicBackground({ routeKey, profile, hasHero }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const backdropRef = useRef<HTMLDivElement>(null)
  const engineRef = useRef<EngineHandle | null>(null)

  const system = useSystemReducedMotion()
  const paused = useMotionPaused()
  const mode: EngineMode = system ? 'reduced' : paused ? 'paused' : 'live'
  const modeRef = useRef(mode)
  const settings = useBackgroundSettings()
  const flags = useFxFlags()
  const status = useWebglStatus()
  const backdropReady = useHeroBackdropReady()
  // Decided after mount, so the prerendered HTML and the first client render agree.
  const [supported, setSupported] = useState<boolean | null>(null)
  useEffect(() => setSupported(isWebGLAvailable()), [])

  // Engine: Three.js loads as a separate chunk, off the critical path.
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || supported === null) return
    if (!supported) {
      webglStatus.set('off')
      return
    }
    let cancelled = false
    import('./engine').then(({ createEngine }) => {
      if (cancelled) return
      engineRef.current = createEngine(canvas, modeRef.current)
    })
    return () => {
      cancelled = true
      engineRef.current?.dispose()
      engineRef.current = null
    }
  }, [supported])

  useEffect(() => {
    modeRef.current = mode
    engineRef.current?.setMode(mode)
  }, [mode])

  // Route change: re-measure the page and snap the engine to its framing.
  useEffect(() => {
    engineRef.current?.relayout()
  }, [routeKey])

  // Section atmosphere for the CSS light layers: a data attribute, written only on change.
  // While the visitor has paused motion the lighting holds; it catches up on resume.
  // Re-observed on every route change (each page has its own sections).
  useEffect(() => {
    const stop = observeSections(PROFILE_ATMOSPHERE[profile])
    engineRef.current?.relayout()
    const apply = () => {
      const el = rootRef.current
      if (el && !(motionPreference.get() && !window.matchMedia('(prefers-reduced-motion: reduce)').matches)) el.dataset.atmos = activeSectionStore.key()
    }
    // Pause freezes a light fade that is mid-transition (no jump); resume continues it.
    const onMotion = () => {
      const el = rootRef.current
      el?.getAnimations({ subtree: true }).forEach((an) => (motionPreference.get() ? an.pause() : an.play()))
      apply()
    }
    apply()
    const offSection = activeSectionStore.subscribe(apply)
    const offMotion = motionPreference.subscribe(onMotion)
    return () => {
      stop()
      offSection()
      offMotion()
    }
  }, [routeKey, profile])

  // The backdrop spans exactly the hero's height.
  useEffect(() => {
    const hero = document.getElementById('top')
    const el = backdropRef.current
    if (!hasHero || !hero || !el) return
    const ro = new ResizeObserver(() => el.style.setProperty('--hero-h', `${hero.offsetHeight}px`))
    ro.observe(hero)
    return () => ro.disconnect()
  }, [hasHero, routeKey])

  // Page-wide mouse input (desktop mouse only; never on touch, paused or reduced motion).
  const interactive = mode === 'live' && settings.mouse && flags.mouse
  useEffect(() => {
    if (!interactive) return
    pointer.setEnabled(true)
    const detach = pointer.attach(document.documentElement)
    return () => {
      detach()
      pointer.setEnabled(false)
    }
  }, [interactive])

  // QA hook in development only.
  useEffect(() => {
    if (import.meta.env.DEV) {
      ;(window as unknown as { __bg: unknown }).__bg = { settings: backgroundSettings, update: updateBackgroundSettings, diagnostics, section: activeSectionStore }
    }
  }, [])

  const webgl = supported !== false && status !== 'off' && status !== 'lost'
  useEffect(() => {
    document.documentElement.dataset.bgWebgl = webgl ? 'on' : 'off'
  }, [webgl])

  return (
    <>
      {hasHero && (
        <div ref={backdropRef} className="gcb-hero" data-ready={backdropReady} aria-hidden="true">
          <HeroBackground onLoad={() => heroBackdropReady.set(true)} />
        </div>
      )}
      <div
        ref={rootRef}
        className="gcb"
        data-profile={profile}
        data-webgl={webgl ? 'on' : 'off'}
        style={{ '--bg-ambient': settings.ambient } as CSSProperties}
        aria-hidden="true"
      >
        <div className="gcb__light gcb__light--key" />
        <div className="gcb__light gcb__light--floor" />
        <div className="gcb__light gcb__light--cta" />
        <canvas ref={canvasRef} className="gcb__canvas" />
        {/* A veil above the canvas: deepens the navy where a section asks for restraint. */}
        <div className="gcb__light gcb__light--deep" />
      </div>
      {BackgroundDebugPanel && debugRequested && (
        <Suspense fallback={null}>
          <BackgroundDebugPanel webgl={webgl} />
        </Suspense>
      )}
    </>
  )
}
