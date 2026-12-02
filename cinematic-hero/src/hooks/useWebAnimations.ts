import { useEffect, type DependencyList, type RefObject } from 'react'
import { heroClock } from '../engine/clock'
import { heroVisibility } from '../engine/visibility'

/** Milliseconds until an absolute hero-timeline mark (negative = already passed, jumps in). */
export const delayUntil = (markSeconds: number) => heroClock.until(markSeconds) * 1000

/**
 * Runs Web Animations (transform/opacity only, so they stay on the compositor)
 * for one element. They are created only when `enabled` (false under
 * prefers-reduced-motion, so the element simply rests in its CSS state), pause
 * while the hero is off-screen, and are cancelled on unmount.
 */
export function useWebAnimations(
  ref: RefObject<HTMLElement | null>,
  build: (el: HTMLElement) => Animation[],
  enabled: boolean,
  deps: DependencyList = [],
) {
  useEffect(() => {
    const el = ref.current
    if (!el || !enabled || typeof el.animate !== 'function') return
    const anims = build(el)
    const untrack = anims.map((a) => heroVisibility.track(a))
    return () => {
      untrack.forEach((u) => u())
      anims.forEach((a) => a.cancel())
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, enabled, ...deps])
}
