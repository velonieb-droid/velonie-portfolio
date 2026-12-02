import { useEffect, useRef } from 'react'
import logoUrl from '@hero-assets/brand/vab-logo/vab-symbol.svg'
import { heroClock } from '../engine/clock'
import { motionPreference } from '../engine/motionPreference'
import { isWebGLAvailable } from '../engine/webglSupport'
import type { IntroFrameInfo, IntroSceneHandle } from './VABLogoScene'
import './VABLogoIntro.css'

/*
 * VAB magnetic logo intro: a layer ABOVE the approved hero, never instead of it.
 *
 * The hero is rendered (and prerendered) underneath from the start, so the headline,
 * navigation and links are in the DOM and accessible the whole time. Its entrance animation
 * is held at its first frame (<html data-hero-hold>, see engine/clock.ts) and starts from
 * the beginning when the intro hands over: as the intro fades out, or when it is skipped. Whether the intro
 * runs is decided before first paint by the inline script in index.html, which sets
 * <html data-intro="pending"> on a direct homepage visit (once per browser session;
 * `?intro=1` forces it, `?intro=0` disables it) unless the visitor prefers reduced motion
 * or has paused motion. Without that attribute this component renders nothing visible.
 *
 * States on <html data-intro>:
 *   pending  → navy layer while the 3D scene chunk loads
 *   playing  → 3D intro running (WebGL)
 *   static   → no WebGL: the official SVG fades in and out (no movement)
 *   leaving  → skipped: short fade-out
 *   done     → layer hidden, scene disposed
 *
 * The intro never holds the page: the Skip control, Escape, Tab or any other key, wheel,
 * touch-scroll or a tap ends it; if the 3D scene is not ready LATE_MS after navigation it
 * is skipped; a CSS failsafe hides the layer if JavaScript never takes over.
 *
 * "Seen for this session" means the visitor saw it: it played, or they skipped it. When it
 * is skipped automatically (too slow to start, lost WebGL context) it is tried again on the
 * next homepage visit, at most MAX_MISSED times per session, so a slow device does not wait
 * on every visit.
 */

type IntroState = 'pending' | 'playing' | 'static' | 'leaving' | 'done'

const SEEN_KEY = 'vab-intro-seen'
const MISSED_KEY = 'vab-intro-missed'
const MAX_MISSED = 2
/** If the 3D scene is not ready by this time (ms since navigation start), the intro is skipped instead of delaying the homepage. */
const LATE_MS = 3000
const STATIC_MS = 2000
/** Static fallback: the hero entrance starts as the layer begins to fade (VABLogoIntro.css, 1.55 s). */
const STATIC_RELEASE_MS = 1500
const SKIP_FADE_MS = 280

const readState = () => document.documentElement.dataset.intro as IntroState | undefined
const writeState = (s: IntroState) => {
  document.documentElement.dataset.intro = s
}

/** Development QA only: ?intro=1&introAt=2.5 renders and holds the frame at 2.5 s. */
const devFreezeAt = (): number | null => {
  if (!import.meta.env.DEV) return null
  const v = new URLSearchParams(window.location.search).get('introAt')
  return v !== null && v !== '' && Number.isFinite(Number(v)) ? Number(v) : null
}

interface IntroController {
  root: HTMLElement
  skip(): void
  destroy(): void
}

/** One intro per page load. Kept outside React so StrictMode's double effects cannot restart it. */
let active: IntroController | null = null

/**
 * The scene chunk (Three.js is shared with the background engine). Fetched as soon as this
 * module runs on a page where the intro is pending, i.e. before hydration, so setup can
 * start the moment the component mounts.
 */
let scenePromise: Promise<typeof import('./VABLogoScene')> | null = null
const loadScene = () => (scenePromise ??= import('./VABLogoScene'))

function runIntro(root: HTMLElement, canvas: HTMLCanvasElement, img: HTMLImageElement): IntroController {
  let scene: IntroSceneHandle | null = null
  let finished = false
  let destroyed = false
  let timer = 0
  let watchdog = 0
  const reduceMq = window.matchMedia('(prefers-reduced-motion: reduce)')

  const markSeen = () => {
    try {
      sessionStorage.setItem(SEEN_KEY, '1')
    } catch {
      /* storage unavailable: the intro may play again on the next visit */
    }
  }
  /** Skipped without the visitor seeing it: retry next visit, up to MAX_MISSED times per session. */
  const markMissed = () => {
    try {
      const missed = Number(sessionStorage.getItem(MISSED_KEY) ?? 0) + 1
      sessionStorage.setItem(MISSED_KEY, String(missed))
      if (missed >= MAX_MISSED) markSeen()
    } catch {
      /* storage unavailable */
    }
  }
  const releaseScene = () => {
    scene?.dispose()
    scene = null
  }

  const done = () => {
    window.clearTimeout(timer)
    window.clearTimeout(watchdog)
    heroClock.release()
    writeState('done')
    releaseScene()
    removeListeners()
    // Keyboard and screen-reader users who used the Skip control continue at the page content.
    if (root.contains(document.activeElement)) document.getElementById('main')?.focus({ preventScroll: true })
  }

  /**
   * Ends the intro early with a short fade. `byVisitor`: they skipped it (counts as seen);
   * false for automatic exits (late start, lost context, setup failure), which retry.
   */
  const leave = (ms = SKIP_FADE_MS, byVisitor = true) => {
    if (finished) return
    finished = true
    if (byVisitor) markSeen()
    else markMissed()
    releaseScene()
    heroClock.release() // the hero entrance plays as the layer fades
    root.style.setProperty('--vab-leave-ms', `${ms}ms`)
    root.style.pointerEvents = 'none'
    writeState('leaving')
    window.clearTimeout(timer)
    timer = window.setTimeout(done, ms + 40)
  }

  /* ── Skip triggers ── */
  const onKey = (e: KeyboardEvent) => {
    // Enter/Space on the Skip button arrive as its click. Every other key ends the intro and
    // keeps its normal effect (Tab moves focus, arrows and Page Down scroll).
    if ((e.key === 'Enter' || e.key === ' ') && e.target instanceof Node && root.contains(e.target)) return
    leave()
  }
  const onScrollIntent = () => leave()
  const onPointer = () => leave()
  const onMotionPaused = () => {
    if (motionPreference.get()) leave(0)
  }
  const onReduced = () => {
    if (reduceMq.matches) leave(0)
  }
  window.addEventListener('keydown', onKey, true)
  window.addEventListener('wheel', onScrollIntent, { passive: true })
  window.addEventListener('touchmove', onScrollIntent, { passive: true })
  root.addEventListener('pointerdown', onPointer)
  const offMotion = motionPreference.subscribe(onMotionPaused)
  reduceMq.addEventListener('change', onReduced)
  function removeListeners() {
    window.removeEventListener('keydown', onKey, true)
    window.removeEventListener('wheel', onScrollIntent)
    window.removeEventListener('touchmove', onScrollIntent)
    root.removeEventListener('pointerdown', onPointer)
    offMotion()
    reduceMq.removeEventListener('change', onReduced)
  }

  const controller: IntroController = {
    root,
    skip: () => leave(),
    destroy() {
      if (destroyed) return
      destroyed = true
      finished = true
      done()
    },
  }

  /* ── Static fallback: no WebGL ── */
  const runStatic = () => {
    if (finished) return
    finished = true
    markSeen()
    writeState('static') // CSS: the official SVG fades in, holds, the layer fades out
    window.clearTimeout(watchdog)
    watchdog = window.setTimeout(() => heroClock.release(), STATIC_RELEASE_MS)
    timer = window.setTimeout(done, STATIC_MS)
  }

  if (motionPreference.get() || reduceMq.matches) {
    leave(0)
    return controller
  }
  if (!isWebGLAvailable()) {
    runStatic()
    return controller
  }

  /* ── 3D intro: Three.js and the scene load as their own chunk (prefetched, see loadScene) ── */
  const freezeAt = devFreezeAt()
  // Never keep the homepage waiting on a scene that does not arrive.
  if (freezeAt === null) {
    watchdog = window.setTimeout(() => {
      if (readState() === 'pending') leave(SKIP_FADE_MS, false)
    }, Math.max(0, LATE_MS + 300 - performance.now()))
  }
  loadScene()
    .then(({ createVABLogoScene }) => {
      if (finished) return null
      if (readState() !== 'pending') {
        // Skipped before the app took over (index.html's pre-hydration handler): just clean up.
        finished = true
        done()
        return null
      }
      return createVABLogoScene(canvas, root, img, () => leave(SKIP_FADE_MS, false), () => finished || destroyed)
    })
    .then((created) => {
      if (!created) return
      if (finished || destroyed) return created.dispose()
      // Ready too late: go straight to the homepage rather than delay it.
      if (freezeAt === null && performance.now() > LATE_MS) {
        created.dispose()
        return leave(SKIP_FADE_MS, false)
      }
      scene = created
      root.dataset.rendered = ''
      writeState('playing')
      const onFrame = (f: IntroFrameInfo) => {
        img.style.opacity = String(f.svg)
        root.style.opacity = String(f.overlay)
        if (f.overlay < 1) {
          root.style.pointerEvents = 'none' // the hero is interactive as soon as it shows
          heroClock.release() // and its entrance starts as the intro fades out
        }
      }
      if (import.meta.env.DEV) {
        ;(window as unknown as { __vabIntro?: unknown }).__vabIntro = { stats: created.stats, seek: (t: number) => onFrame(created.seek(t)) }
      }
      if (freezeAt !== null) {
        onFrame(created.seek(freezeAt))
        return
      }
      created.play(onFrame, () => {
        finished = true
        markSeen()
        done()
      })
    })
    .catch((err) => {
      if (import.meta.env.DEV) console.warn('[vab-intro] 3D scene unavailable', err)
      // The scene could not be built (for example a WebGL failure): show the static logo instead.
      if (!finished && readState() === 'pending') runStatic()
      else leave(SKIP_FADE_MS, false)
    })

  return controller
}

/*
 * Early start. On the prerendered homepage the intro layer is already in the HTML, so the
 * intro starts as soon as this module runs (before hydration, and before the background
 * engine initialises its own shaders on the same GPU process). Hydration keeps these DOM
 * nodes; the component below recognises the running controller. In development (no
 * prerendered HTML) the component starts it on mount instead.
 */
if (typeof document !== 'undefined' && readState() === 'pending') {
  loadScene().catch(() => undefined)
  const root = document.querySelector<HTMLElement>('.vab-intro')
  const canvas = root?.querySelector<HTMLCanvasElement>('.vab-intro__canvas')
  const img = root?.querySelector<HTMLImageElement>('.vab-intro__logo')
  if (root && canvas && img) active = runIntro(root, canvas, img)
}

export function VABLogoIntro() {
  const rootRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)

  useEffect(() => {
    const root = rootRef.current
    const canvas = canvasRef.current
    const img = imgRef.current
    if (!root || !canvas || !img) return
    if (!active || active.root !== root) {
      if (readState() !== 'pending') return
      active = runIntro(root, canvas, img)
    }
    const ctl = active
    return () => {
      // Torn down only when the layer really leaves the page (not on StrictMode's re-run).
      window.setTimeout(() => {
        if (!root.isConnected) {
          ctl.destroy()
          if (active === ctl) active = null
        }
      }, 0)
    }
  }, [])

  return (
    <div ref={rootRef} className="vab-intro">
      <div className="vab-intro__stage" aria-hidden="true">
        <canvas ref={canvasRef} className="vab-intro__canvas" />
        <img ref={imgRef} className="vab-intro__logo" src={logoUrl} width={1774} height={887} alt="" loading="lazy" decoding="async" draggable={false} />
      </div>
      <button type="button" className="vab-intro__skip" data-intro-skip="" onClick={() => active?.skip()}>
        Skip intro
      </button>
    </div>
  )
}
