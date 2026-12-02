import { useEffect, useState } from 'react'

/**
 * Which of the given section ids is currently "active" for navigation:
 * the last section whose top has passed 35 % of the viewport height.
 * Uses one IntersectionObserver over thin bands; no scroll listeners.
 */
export function useActiveSection(ids: readonly string[]) {
  const [active, setActive] = useState<string | null>(null)

  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el)
    if (!els.length || typeof IntersectionObserver === 'undefined') return
    const visible = new Set<string>()
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.add(e.target.id)
          else visible.delete(e.target.id)
        }
        // Topmost visible in document order wins.
        const first = els.find((el) => visible.has(el.id))
        setActive(first ? first.id : null)
      },
      // A band 35–45 % down the viewport decides which section is "current".
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [ids])

  return active
}
