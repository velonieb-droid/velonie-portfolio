import { useEffect, useRef, useState } from 'react'
import { useInView } from '../../hooks/useInView'
import { useReducedMotion } from '../../hooks/useReducedMotion'

interface CountUpProps {
  /** Final value exactly as published (e.g. "6+"). Rendered for assistive tech and as the end state. */
  value: string
  /** Numeric target, only when the published value is a number. */
  count?: number
  suffix?: string
  durationMs?: number
}

/**
 * Counts up to a published figure the first time it is seen. Shows the final
 * value immediately under reduced motion, and screen readers always get the
 * final value (the animated digits are aria-hidden).
 */
export function CountUp({ value, count, suffix = '', durationMs = 1100 }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const seen = useInView(ref, { once: true, threshold: 0.6 })
  const reduced = useReducedMotion()
  const [n, setN] = useState(0)
  const animate = count !== undefined && !reduced

  useEffect(() => {
    if (!animate || !seen) return
    let raf = 0
    const t0 = performance.now()
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / durationMs)
      setN(Math.round(count * (1 - (1 - p) ** 3)))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [animate, seen, count, durationMs])

  if (!animate) return <span ref={ref}>{value}</span>
  return (
    <span ref={ref}>
      <span className="visually-hidden">{value}</span>
      <span aria-hidden="true">
        {seen ? n : 0}
        {suffix}
      </span>
    </span>
  )
}
