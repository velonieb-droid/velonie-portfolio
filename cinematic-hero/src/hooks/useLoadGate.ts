import { useCallback, useEffect, useRef, useState } from 'react'
import { heroClock } from '../engine/clock'

/**
 * Resolves once `count` images have reported load (or after `fallbackMs`, so a
 * slow or failed image never blocks the reveal). Returns `readyAt`: the hero
 * clock time (s) at that moment, or null while waiting. The staged entrance
 * subtracts it so delays land on absolute timeline marks.
 */
export function useLoadGate(count: number, fallbackMs = 2500) {
  const [readyAt, setReadyAt] = useState<number | null>(null)
  const loaded = useRef(0)

  const settle = useCallback(() => setReadyAt((prev) => prev ?? heroClock.now()), [])

  const markLoaded = useCallback(() => {
    loaded.current += 1
    if (loaded.current >= count) settle()
  }, [count, settle])

  useEffect(() => {
    const t = window.setTimeout(settle, fallbackMs)
    return () => window.clearTimeout(t)
  }, [fallbackMs, settle])

  return { readyAt, markLoaded }
}
