/**
 * Page scroll input for the background.
 *
 * The passive listeners only record the latest position (and a wheel impulse
 * at the top and bottom of the page, where the wheel cannot scroll). Velocity,
 * direction and progress are derived once per rendered frame in `sample()`,
 * so nothing runs per scroll event and nothing triggers a React render.
 */
const MAX_SPEED = 6000 // px/s: anchor jumps and fling spikes are clamped to this
const DIRECTION_THRESHOLD = 40 // px/s of hysteresis before the direction flips

let y = typeof window === 'undefined' ? 0 : window.scrollY
let lastY = y
let maxScroll = 1
let velocity = 0
let direction: -1 | 0 | 1 = 0
let impulse = 0
let attached = 0
const listeners = new Set<() => void>()

const onScroll = () => {
  y = window.scrollY
  listeners.forEach((l) => l())
}

const onWheel = (e: WheelEvent) => {
  // Only where the page cannot move: lets the wheel still nudge the field at either end.
  const atTop = y <= 0 && e.deltaY < 0
  const atBottom = y >= maxScroll - 1 && e.deltaY > 0
  if (atTop || atBottom) impulse = Math.max(-1, Math.min(1, impulse + e.deltaY / 600))
}

const measure = () => {
  maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
}

let ro: ResizeObserver | null = null

export interface ScrollSample {
  /** Current scroll offset in px. */
  y: number
  /** 0 at the top of the page, 1 at the bottom. */
  progress: number
  /** Smoothed signed velocity in px/s (positive = scrolling down). */
  velocity: number
  /** Last confirmed direction (hysteresis): 1 down, -1 up, 0 not yet scrolled. */
  direction: -1 | 0 | 1
  /** Decaying wheel impulse at the page ends (-1…1). */
  impulse: number
  /** px scrolled since the previous sample. */
  delta: number
}

const sample: ScrollSample = { y: 0, progress: 0, velocity: 0, direction: 0, impulse: 0, delta: 0 }

export const scrollInput = {
  attach() {
    if (attached++ === 0) {
      y = lastY = window.scrollY
      window.addEventListener('scroll', onScroll, { passive: true })
      window.addEventListener('wheel', onWheel, { passive: true })
      window.addEventListener('resize', measure, { passive: true })
      ro = new ResizeObserver(measure)
      ro.observe(document.body)
      measure()
    }
    return () => {
      if (--attached > 0) return
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('resize', measure)
      ro?.disconnect()
      ro = null
    }
  },

  /** Called on scroll events (for still-frame re-renders while motion is paused). */
  subscribe(l: () => void) {
    listeners.add(l)
    return () => {
      listeners.delete(l)
    }
  },

  /** Forget the motion since the last sample (after a pause, so resuming does not jump). */
  resync() {
    lastY = y
    velocity = 0
    impulse = 0
  },

  /** Advance the derived values by `dt` seconds. Call once per rendered frame. */
  sample(dt: number): Readonly<ScrollSample> {
    const delta = y - lastY
    lastY = y
    if (dt > 0) {
      const inst = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, delta / dt))
      // Rises quickly, settles over ~0.35 s once scrolling stops.
      const k = 1 - Math.exp(-dt * (Math.abs(inst) > Math.abs(velocity) ? 14 : 5))
      velocity += (inst - velocity) * k
      if (Math.abs(velocity) < 0.5) velocity = 0
      impulse *= Math.exp(-dt * 3.5)
    }
    if (velocity > DIRECTION_THRESHOLD) direction = 1
    else if (velocity < -DIRECTION_THRESHOLD) direction = -1
    sample.y = y
    sample.progress = Math.min(1, Math.max(0, y / maxScroll))
    sample.velocity = velocity
    sample.direction = direction
    sample.impulse = impulse
    sample.delta = delta
    return sample
  },

  /** Latest raw scroll offset (no smoothing). */
  y: () => y,
}
