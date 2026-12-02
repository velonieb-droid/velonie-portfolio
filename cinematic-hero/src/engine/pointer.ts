/**
 * Single shared pointer tracker for every interactive layer (WebGL wave,
 * particles, parallax, pointer light). Mouse only. On touch devices and with
 * reduced motion it never activates, so mobile has no pointer-dependent motion.
 *
 * Consumers read the raw values in their own animation frame and smooth them
 * themselves; nothing here triggers React renders.
 */
const DESKTOP_POINTER = '(hover: hover) and (pointer: fine)'

export interface PointerSnapshot {
  /** Viewport coordinates of the last mouse position. */
  clientX: number
  clientY: number
  /** True while the mouse is over the hero and interaction is allowed. */
  active: boolean
  /** Smoothed speed in px/s (decays when the mouse stops). */
  speed: number
  /** performance.now() of the last move. */
  lastMove: number
}

const state: PointerSnapshot = { clientX: 0, clientY: 0, active: false, speed: 0, lastMove: 0 }
let enabled = true
let attachedTo: HTMLElement | null = null
let lastT = 0

const onMove = (e: PointerEvent) => {
  if (e.pointerType !== 'mouse' || !enabled) return
  const now = performance.now()
  const dt = Math.max(1, now - lastT)
  const dist = Math.hypot(e.clientX - state.clientX, e.clientY - state.clientY)
  const inst = state.active ? (dist / dt) * 1000 : 0
  state.speed = state.speed * 0.8 + inst * 0.2
  state.clientX = e.clientX
  state.clientY = e.clientY
  state.active = true
  state.lastMove = now
  lastT = now
}

const onLeave = () => {
  state.active = false
}

export const pointer = {
  /** Start listening on the hero. Returns a detach function. */
  attach(el: HTMLElement) {
    if (attachedTo) pointer.detach()
    if (!window.matchMedia(DESKTOP_POINTER).matches) return () => {}
    attachedTo = el
    el.addEventListener('pointermove', onMove, { passive: true })
    el.addEventListener('pointerleave', onLeave)
    return () => pointer.detach()
  },
  detach() {
    attachedTo?.removeEventListener('pointermove', onMove)
    attachedTo?.removeEventListener('pointerleave', onLeave)
    attachedTo = null
    state.active = false
  },
  setEnabled(v: boolean) {
    enabled = v
    if (!v) state.active = false
  },
  /** Live (mutable) state: read inside a frame, do not store. */
  read(): Readonly<PointerSnapshot> {
    // Speed decays while the mouse rests.
    const idle = performance.now() - state.lastMove
    if (idle > 60) state.speed *= Math.exp(-idle / 400)
    return state
  },
}
