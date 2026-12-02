import { useRef } from 'react'

/** Scroll-snap carousel with prev/next controls (no library, native scrolling). */
export function useSnapCarousel() {
  const trackRef = useRef<HTMLUListElement>(null)
  const scrollBy = (dir: 1 | -1) => {
    const el = trackRef.current
    if (!el) return
    const card = el.querySelector('li')
    const step = card ? card.getBoundingClientRect().width + 24 : el.clientWidth * 0.8
    el.scrollBy({ left: dir * step, behavior: 'smooth' })
  }
  return { trackRef, prev: () => scrollBy(-1), next: () => scrollBy(1) }
}
