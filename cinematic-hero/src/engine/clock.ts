/**
 * One clock for the whole hero, so WebGL reveals, Web Animations and CSS
 * entrance delays all share the same timeline (seconds since the hero mounted).
 */
let start = typeof performance !== 'undefined' ? performance.now() : 0

/*
 * Entrance hold. While <html data-hero-hold> is present (set before first paint when the
 * VAB logo intro covers the hero), the timeline stands still at 0: CSS entrances are paused
 * (VABLogoIntro.css), Web Animations stay paused (visibility.ts) and the WebGL reveals wait.
 * Removing the attribute, by heroClock.release() or by the index.html failsafe, starts the
 * whole entrance from the beginning.
 */
const HOLD_ATTR = 'data-hero-hold'
const root = typeof document !== 'undefined' ? document.documentElement : null
let heldAt: number | null = root?.hasAttribute(HOLD_ATTR) ? 0 : null
const releaseListeners = new Set<() => void>()

const resume = () => {
  if (heldAt === null) return
  start = performance.now() - heldAt * 1000
  heldAt = null
  releaseListeners.forEach((l) => l())
}

if (root && heldAt !== null && typeof MutationObserver !== 'undefined') {
  const mo = new MutationObserver(() => {
    if (!root.hasAttribute(HOLD_ATTR)) {
      mo.disconnect()
      resume()
    }
  })
  mo.observe(root, { attributes: true, attributeFilter: [HOLD_ATTR] })
}

export const heroClock = {
  /** Reset when the hero mounts. */
  reset() {
    start = performance.now()
    if (heldAt !== null) heldAt = 0
  },
  /** Seconds since the hero mounted (stands still while the entrance is held). */
  now() {
    return heldAt ?? (performance.now() - start) / 1000
  },
  /** True while the entrance is held (see above). */
  held() {
    return heldAt !== null
  },
  /** Starts the held entrance. Safe to call more than once. */
  release() {
    root?.removeAttribute(HOLD_ATTR)
    resume()
  },
  /** Called once when a held entrance starts. Returns an unsubscribe function. */
  onRelease(listener: () => void) {
    releaseListeners.add(listener)
    return () => releaseListeners.delete(listener)
  },
  /** Delay (s) from "now" until an absolute timeline mark. Negative = already passed. */
  until(mark: number) {
    return mark - this.now()
  },
}

/** Entrance timeline marks in seconds (see README "Entrance timeline"). */
export const TIMELINE = {
  waveReveal: [0.1, 1.1],
  particlesReveal: [0.55, 1.35],
  trailASweep: 0.6,
  founder: 1.2,
  platformLight: 1.45,
  panelsStart: 1.65,
  panelsStagger: 0.14,
  connectors: 2.25,
  flareSweep: 2.0,
  trailB: 2.2,
  settled: 3.2,
} as const

/** Smoothstep for timeline ramps. */
export const ramp = (t: number, a: number, b: number) => {
  const x = Math.min(1, Math.max(0, (t - a) / (b - a)))
  return x * x * (3 - 2 * x)
}
