import { heroClock } from './clock'

/**
 * Whether the hero is on-screen and the tab is visible. WebGL loops stop and
 * registered Web Animations pause while it is false, so nothing renders off-screen.
 */
let heroInView = true
let tabVisible = typeof document === 'undefined' ? true : document.visibilityState !== 'hidden'
const listeners = new Set<(visible: boolean) => void>()
const animations = new Set<Animation>()

// Held entrance (the VAB logo intro covers the hero): Web Animations wait at their start.
const isVisible = () => heroInView && tabVisible && !heroClock.held()

const notify = () => {
  const v = isVisible()
  animations.forEach((a) => (v ? a.playState === 'paused' && a.play() : a.playState === 'running' && a.pause()))
  listeners.forEach((l) => l(v))
}
heroClock.onRelease(notify)

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    tabVisible = document.visibilityState !== 'hidden'
    notify()
  })
}

export const heroVisibility = {
  isVisible,
  setHeroInView(v: boolean) {
    if (heroInView === v) return
    heroInView = v
    notify()
  },
  subscribe(l: (visible: boolean) => void) {
    listeners.add(l)
    return () => listeners.delete(l)
  },
  /** Track an ambient Web Animation so it pauses with the hero. Returns an untrack fn. */
  track(a: Animation) {
    animations.add(a)
    if (!isVisible()) a.pause()
    return () => animations.delete(a)
  },
}
