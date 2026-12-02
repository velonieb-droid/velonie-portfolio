import { WebGLRenderer } from 'three'
import { heroClock, ramp, TIMELINE } from '../engine/clock'
import { fxFlags } from '../engine/fxFlags'
import { pointer } from '../engine/pointer'
import { activeSectionStore, ATMOSPHERES, cloneAtmosphere, easeAtmosphere } from './atmosphere'
import { createParticleField } from './scene/particleField'
import { createOverlays } from './scene/ribbons'
import type { FrameContext, SceneLayer, ViewRect } from './scene/types'
import { clamp, smoothstep } from './scene/util'
import { createWaveField } from './scene/waveField'
import { scrollInput } from './scrollInput'
import { backgroundSettings, diagnostics, webglStatus } from './store'

/*
 * The global background engine: ONE WebGLRenderer on ONE fixed canvas, ONE
 * requestAnimationFrame loop, drawing the wave floor, page ribbons, the
 * particle system and the margin flare in that order.
 *
 * Modes
 *   live     animates; scroll, pointer and section changes drive the scene.
 *   paused   (visitor's Pause motion) the loop stops on the current frame. Scene time
 *            is frozen and resumes from the same instant, so nothing jumps.
 *   reduced  (prefers-reduced-motion) still frames only: one at start, one per section
 *            change (state applied instantly) and re-renders so the hero floor stays
 *            attached to the hero while it scrolls.
 *
 * High-frequency inputs (scroll, pointer) are read inside the frame; nothing here
 * sets React state. The loop stops while the tab is hidden, caps mobile at ~30–45 fps,
 * drops to ~30 fps after a few idle seconds, lowers the pixel ratio if frames run
 * long, and rebuilds itself after a WebGL context loss.
 */

export type EngineMode = 'live' | 'paused' | 'reduced'

const STACKED_QUERY = '(max-width: 1023px), (max-aspect-ratio: 4/5)'
const COARSE_QUERY = '(pointer: coarse), (max-width: 767px)'
const IDLE_AFTER = 6 // s without scroll/pointer input → ambient frame rate
const ATMOSPHERE_TAU = 0.9 // s: section lighting transitions

interface Layout {
  heroDocTop: number
  heroHeight: number
  stageDoc: ViewRect | null
}

export interface EngineHandle {
  setMode(mode: EngineMode): void
  /** After a route change: re-measure the page (hero present or not) and snap the framing. */
  relayout(): void
  dispose(): void
}

export function createEngine(canvas: HTMLCanvasElement, initialMode: EngineMode): EngineHandle {
  let mode = initialMode
  let renderer: WebGLRenderer | null = null
  let layers: { wave: SceneLayer; ribbons: SceneLayer; particles: SceneLayer; flare: SceneLayer } | null = null
  let lost = false
  let disposed = false

  const stackedMq = window.matchMedia(STACKED_QUERY)
  const coarse = window.matchMedia(COARSE_QUERY).matches
  const maxDprCap = coarse ? 1.25 : 1.5
  let dprCap = maxDprCap
  const minFrameMs = coarse ? 1000 / 45 - 2 : 0 // mobile: every 2nd frame at 60 Hz, every 3rd at 120 Hz

  let vw = Math.max(1, window.innerWidth)
  let vh = Math.max(1, window.innerHeight)

  /* ── Scene state ── */
  let sceneT = heroClock.now() // ambient time; advances only while live
  let travel = 0
  let flow = 0
  let vel = 0
  let heroMix = 1
  let lastInput = performance.now()
  const atm = cloneAtmosphere(ATMOSPHERES[activeSectionStore.key()])
  const ptr = { active: false, x: 0, y: 0, clientX: 0, clientY: 0, speed: 0, idle: 99 }
  const layout: Layout = { heroDocTop: 0, heroHeight: vh, stageDoc: null }
  // Only the homepage has the cinematic hero; every other page uses the full-viewport framing.
  let hasHero = false

  const measure = () => {
    const sy = window.scrollY
    const hero = document.querySelector<HTMLElement>('#top.hero')
    hasHero = !!hero
    if (hero) {
      const r = hero.getBoundingClientRect()
      layout.heroDocTop = r.top + sy
      layout.heroHeight = r.height
    } else {
      layout.heroDocTop = 0
      layout.heroHeight = 0
    }
    const stage = document.querySelector<HTMLElement>('.hero .stage')
    layout.stageDoc = null
    if (stage) {
      const r = stage.getBoundingClientRect()
      // The particle area the hero used: 124 % × 112 % of the stage, offset −12 % / −8 %.
      layout.stageDoc = { left: r.left - r.width * 0.12, top: r.top + sy - r.height * 0.08, width: r.width * 1.24, height: r.height * 1.12 }
    }
  }

  /* ── Renderer lifecycle ── */
  const build = () => {
    try {
      // Own the context so a reused canvas never inherits stale pixel-store flags.
      const context = canvas.getContext('webgl2', {
        alpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        premultipliedAlpha: true,
        preserveDrawingBuffer: false,
        powerPreference: 'high-performance',
      })
      if (!context) throw new Error('WebGL2 unavailable')
      context.pixelStorei(context.UNPACK_FLIP_Y_WEBGL, false)
      context.pixelStorei(context.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
      renderer = new WebGLRenderer({ canvas, context, alpha: true, premultipliedAlpha: true })
    } catch {
      webglStatus.set('off')
      diagnostics.running = false
      return false
    }
    renderer.setClearColor(0x000000, 0)
    renderer.autoClear = false
    const fine = vw > 900
    const overlays = createOverlays(renderer)
    layers = { wave: createWaveField(renderer, fine), ribbons: overlays.ribbons, particles: createParticleField(renderer, vw), flare: overlays.flare }
    resize()
    webglStatus.set('on')
    return true
  }

  const teardown = () => {
    if (layers) Object.values(layers).forEach((l) => l.dispose())
    layers = null
    renderer?.dispose()
    renderer = null
  }

  const resize = () => {
    vw = Math.max(1, window.innerWidth)
    vh = Math.max(1, window.innerHeight)
    measure()
    if (!renderer || !layers) return
    const pr = Math.min(window.devicePixelRatio || 1, dprCap)
    renderer.setPixelRatio(pr)
    renderer.setSize(vw, vh, false)
    for (const l of Object.values(layers)) l.resize(vw, vh, pr)
    diagnostics.dpr = pr
    if (!running) requestStill()
  }

  /* ── Frame ── */
  const frameCtx = (dt: number, still: boolean): FrameContext => {
    const settings = backgroundSettings.get()
    const flags = fxFlags.get()
    const scroll = scrollInput.sample(still ? 0 : dt)
    const live = !still

    // Scroll → normalised velocity (sensitivity applied), travel and band flow.
    const scrollOn = settings.scroll && live
    const target = scrollOn ? clamp((scroll.velocity / 2600) * settings.scrollSensitivity + scroll.impulse, -1, 1) : 0
    vel += (target - vel) * (1 - Math.exp(-dt * 6))
    if (live) {
      travel += vel * 5.5 * dt
      flow += (atm.flow + vel * 0.8) * dt
      if (Math.abs(scroll.delta) > 0.5 || scroll.impulse !== 0) lastInput = performance.now()
    }

    // Hero framing follows the scroll through the hero (smoothed lightly).
    const heroTop = layout.heroDocTop - scroll.y
    const throughHero = clamp((scroll.y - layout.heroDocTop) / Math.max(1, layout.heroHeight * 0.9))
    let mixTarget = hasHero ? 1 - smoothstep(0, 1, throughHero) : 0
    if (mode === 'reduced') mixTarget = hasHero && activeSectionStore.key() === 'hero' ? 1 : 0
    // Paused keeps the framing it had (only page scroll moves the hero floor with the hero).
    if (live) heroMix += (mixTarget - heroMix) * (1 - Math.exp(-dt * 10))
    else if (mode === 'reduced') heroMix = mixTarget

    // Section atmosphere.
    if (live) easeAtmosphere(atm, ATMOSPHERES[activeSectionStore.key()], dt, ATMOSPHERE_TAU)
    else if (mode === 'reduced') easeAtmosphere(atm, ATMOSPHERES[activeSectionStore.key()], 1, 0)

    // Pointer (mouse only; smoothed so it never jitters).
    const p = pointer.read()
    const mouseOn = settings.mouse && flags.mouse && live && p.active
    if (mouseOn) {
      const nx = clamp((p.clientX / vw) * 2 - 1, -1, 1)
      const ny = clamp(-((p.clientY / vh) * 2 - 1), -1, 1)
      const k = ptr.active ? 1 - Math.exp(-dt * 8) : 1
      ptr.x += (nx - ptr.x) * k
      ptr.y += (ny - ptr.y) * k
      ptr.clientX = p.clientX
      ptr.clientY = p.clientY
      ptr.speed = p.speed
      ptr.idle = (performance.now() - p.lastMove) / 1000
      if (ptr.idle < 0.2) lastInput = performance.now()
    } else if (live) {
      ptr.x *= Math.exp(-dt * 3)
      ptr.y *= Math.exp(-dt * 3)
    }
    ptr.active = mouseOn

    const t = sceneT
    const stage = layout.stageDoc ? { ...layout.stageDoc, top: layout.stageDoc.top - scroll.y } : null
    const energy = clamp(Math.abs(vel) * 0.9 + (mouseOn ? clamp(p.speed / 2500) * 0.5 : 0))
    const sinceHero = heroClock.now()

    diagnostics.scrollDirection = scroll.direction
    diagnostics.scrollVelocity = Math.round(scroll.velocity)
    diagnostics.pointerX = +ptr.x.toFixed(3)
    diagnostics.pointerY = +ptr.y.toFixed(3)
    diagnostics.pointerActive = mouseOn
    diagnostics.section = activeSectionStore.get()
    diagnostics.atmosphere = activeSectionStore.key()
    diagnostics.heroMix = +heroMix.toFixed(3)
    diagnostics.sceneTime = sceneT
    diagnostics.travel = travel
    diagnostics.flow = flow
    diagnostics.frames++

    return {
      t,
      dt: live ? dt : 0,
      still,
      waveReveal: mode === 'live' ? ramp(sinceHero, TIMELINE.waveReveal[0], TIMELINE.waveReveal[1]) : 1,
      particleReveal: mode === 'live' ? ramp(sinceHero, TIMELINE.particlesReveal[0], TIMELINE.particlesReveal[1]) : 1,
      vw,
      vh,
      stacked: stackedMq.matches,
      scroll,
      vel,
      speed: Math.abs(vel),
      travel,
      flow,
      heroMix,
      hero: { left: 0, top: heroTop, width: vw, height: layout.heroHeight },
      heroWaveFrac: stackedMq.matches ? 0.58 : 0.72,
      stage,
      atm,
      settings,
      flags,
      pointer: ptr,
      energy,
    }
  }

  const draw = (dt: number, still: boolean) => {
    if (!renderer || !layers || lost) return
    const ctx = frameCtx(dt, still)
    renderer.clear()
    const { settings, flags } = ctx
    if (settings.wave && flags.wave) layers.wave.render(ctx)
    layers.ribbons.render(ctx)
    if (settings.particles && flags.particles) layers.particles.render(ctx)
    layers.flare.render(ctx)
  }

  /* ── Loop ── */
  let raf = 0
  let running = false
  let lastFrame = 0
  let lastRendered = 0
  let fpsFrames = 0
  let fpsStart = performance.now()
  let slowFrames = 0
  let stillRaf = 0

  const loop = (now: number) => {
    raf = requestAnimationFrame(loop)
    const idle = (now - lastInput) / 1000 > IDLE_AFTER
    const minMs = Math.max(minFrameMs, idle ? 1000 / 30 - 2 : 0)
    if (now - lastRendered < minMs) return
    const dt = Math.min(0.05, Math.max(0, (now - lastFrame) / 1000))
    lastFrame = now
    lastRendered = now
    if (!heroClock.held()) sceneT += dt // keeps the floor pulses in step with the held CSS entrance
    const t0 = performance.now()
    draw(dt, false)
    const cost = performance.now() - t0

    // Diagnostics and adaptive quality (only lowers the pixel ratio, never the frame rate target).
    fpsFrames++
    if (now - fpsStart >= 1000) {
      diagnostics.fps = Math.round((fpsFrames * 1000) / (now - fpsStart))
      fpsFrames = 0
      fpsStart = now
    }
    diagnostics.frameMs = +(diagnostics.frameMs * 0.9 + cost * 0.1).toFixed(2)
    if (dt > 0.028 && !idle && minFrameMs === 0) slowFrames++
    else slowFrames = Math.max(0, slowFrames - 1)
    if (slowFrames > 90 && dprCap > 1) {
      dprCap = Math.max(1, dprCap - 0.25)
      slowFrames = 0
      resize()
    }
  }

  const sync = () => {
    const shouldRun = mode === 'live' && !lost && !disposed && document.visibilityState !== 'hidden' && !!renderer
    diagnostics.running = shouldRun
    diagnostics.mode = mode
    if (shouldRun && !running) {
      running = true
      scrollInput.resync() // no catch-up jump after a pause or a hidden tab
      lastFrame = lastRendered = performance.now()
      raf = requestAnimationFrame(loop)
    } else if (!shouldRun && running) {
      running = false
      cancelAnimationFrame(raf)
      requestStill()
    }
  }

  /** One still frame on the next animation frame (coalesced). */
  function requestStill() {
    if (stillRaf || running || disposed) return
    stillRaf = requestAnimationFrame(() => {
      stillRaf = 0
      if (!running) draw(0, true)
    })
  }

  /* ── Wiring ── */
  if (!build()) return { setMode() {}, relayout() {}, dispose() {} }

  const detachScroll = scrollInput.attach()
  // Still modes: keep the hero floor attached to the hero while the page scrolls.
  const offScroll = scrollInput.subscribe(() => {
    if (!running && heroMix > 0.01) requestStill()
  })
  const offSection = activeSectionStore.subscribe(() => {
    if (mode === 'reduced') requestStill()
  })
  const offSettings = backgroundSettings.subscribe(() => requestStill())
  const offFlags = fxFlags.subscribe(() => requestStill())

  const ro = new ResizeObserver(() => resize())
  ro.observe(document.documentElement)
  const hero = document.getElementById('top')
  if (hero) ro.observe(hero)
  window.addEventListener('resize', resize, { passive: true })
  document.addEventListener('visibilitychange', sync)

  const onLost = (e: Event) => {
    e.preventDefault() // let the browser restore the context
    lost = true
    sync()
    // Release everything now: deletes on a lost context are no-ops, whereas deleting
    // the old objects after the restore would target a context they no longer belong to.
    teardown()
    webglStatus.set('lost')
  }
  const onRestored = () => {
    lost = false
    if (build()) sync()
  }
  canvas.addEventListener('webglcontextlost', onLost)
  canvas.addEventListener('webglcontextrestored', onRestored)

  sync()
  if (!running) requestStill()

  return {
    relayout() {
      measure()
      const y = window.scrollY
      heroMix = hasHero ? 1 - smoothstep(0, 1, clamp((y - layout.heroDocTop) / Math.max(1, layout.heroHeight * 0.9))) : 0
      easeAtmosphere(atm, ATMOSPHERES[activeSectionStore.key()], 1, 0)
      resize()
      if (!running) requestStill()
    },
    setMode(next) {
      if (next === mode) return
      mode = next
      if (mode === 'reduced') easeAtmosphere(atm, ATMOSPHERES[activeSectionStore.key()], 1, 0)
      sync()
      if (!running) requestStill()
    },
    dispose() {
      disposed = true
      running = false
      cancelAnimationFrame(raf)
      cancelAnimationFrame(stillRaf)
      detachScroll()
      offScroll()
      offSection()
      offSettings()
      offFlags()
      ro.disconnect()
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', sync)
      canvas.removeEventListener('webglcontextlost', onLost)
      canvas.removeEventListener('webglcontextrestored', onRestored)
      teardown()
      diagnostics.running = false
    },
  }
}
