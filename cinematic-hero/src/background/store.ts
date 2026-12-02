import { useSyncExternalStore } from 'react'

/*
 * Small external stores shared by the global background, the hero and the
 * dev-only debug panel. None of them is written per scroll event or per frame
 * through React: the render loop writes `diagnostics` (a plain mutable
 * object) and the debug panel polls it a few times per second.
 */

function createStore<T>(initial: T) {
  let value = initial
  const listeners = new Set<() => void>()
  return {
    get: () => value,
    set(next: T) {
      if (Object.is(next, value)) return
      value = next
      listeners.forEach((l) => l())
    },
    subscribe(l: () => void) {
      listeners.add(l)
      return () => {
        listeners.delete(l)
      }
    },
  }
}

/* ── WebGL status (the hero shows its static wave-grid fallback when 'off') ── */
export type WebglStatus = 'pending' | 'on' | 'off' | 'lost'
export const webglStatus = createStore<WebglStatus>('pending')

export function useWebglStatus(): WebglStatus {
  return useSyncExternalStore(webglStatus.subscribe, webglStatus.get, webglStatus.get)
}

/* ── Hero backdrop photo readiness (drives the hero's entrance gating) ── */
export const heroBackdropReady = createStore(false)

export function useHeroBackdropReady(): boolean {
  return useSyncExternalStore(heroBackdropReady.subscribe, heroBackdropReady.get, heroBackdropReady.get)
}

/* ── Debug-tunable settings (?debug=background). Defaults are the shipped look. ── */
export interface BackgroundSettings {
  wave: boolean
  particles: boolean
  trails: boolean
  mouse: boolean
  scroll: boolean
  /** Wave displacement and grid brightness multiplier. */
  waveIntensity: number
  /** Multiplier on scroll velocity before it reaches the scene. */
  scrollSensitivity: number
  /** Fraction of the allocated field particles drawn (0–1). */
  particleDensity: number
  /** Ambient lighting multiplier (horizon haze, ribbons, flare, CSS glows). */
  ambient: number
}

export const DEFAULT_SETTINGS: BackgroundSettings = {
  wave: true,
  particles: true,
  trails: true,
  mouse: true,
  scroll: true,
  waveIntensity: 1,
  scrollSensitivity: 1,
  particleDensity: 0.8,
  ambient: 1,
}

export const backgroundSettings = createStore<BackgroundSettings>(DEFAULT_SETTINGS)

export function useBackgroundSettings(): BackgroundSettings {
  return useSyncExternalStore(backgroundSettings.subscribe, backgroundSettings.get, backgroundSettings.get)
}

export function updateBackgroundSettings(patch: Partial<BackgroundSettings>) {
  backgroundSettings.set({ ...backgroundSettings.get(), ...patch })
}

/* ── Live diagnostics: written by the render loop, read by the debug panel ── */
export const diagnostics = {
  scrollDirection: 0 as -1 | 0 | 1,
  scrollVelocity: 0, // px/s, smoothed
  pointerX: 0, // viewport NDC, smoothed
  pointerY: 0,
  pointerActive: false,
  section: 'top',
  atmosphere: 'hero',
  fps: 0,
  frameMs: 0,
  dpr: 1,
  mode: 'live' as 'live' | 'paused' | 'reduced',
  running: false,
  heroMix: 1,
  /** Scene time, wave travel and band flow (continuity checks across pause / resume). */
  sceneTime: 0,
  travel: 0,
  flow: 0,
  /** Rendered frames since start (still frames included). */
  frames: 0,
}
