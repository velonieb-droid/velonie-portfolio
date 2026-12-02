import { useEffect, type RefObject } from 'react'
import { heroVisibility } from '../engine/visibility'

/**
 * Tracks whether the hero is on-screen. Sets `data-paused` for CSS animations
 * and tells the shared visibility bus, which stops the WebGL loops and pauses
 * the Web Animations while the hero is scrolled away.
 */
export function usePauseOffscreen(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      ([entry]) => {
        el.dataset.paused = entry.isIntersecting ? 'false' : 'true'
        heroVisibility.setHeroInView(entry.isIntersecting)
      },
      { threshold: 0 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [ref])
}
