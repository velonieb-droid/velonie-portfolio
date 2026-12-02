import { useSyncExternalStore } from 'react'
import { useMotionPaused } from '../engine/motionPreference'

const QUERY = '(prefers-reduced-motion: reduce)'

const subscribe = (onChange: () => void) => {
  const mq = window.matchMedia(QUERY)
  mq.addEventListener('change', onChange)
  return () => mq.removeEventListener('change', onChange)
}

const getSnapshot = () => window.matchMedia(QUERY).matches

/** OS `prefers-reduced-motion: reduce` only. */
export function useSystemReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, () => false)
}

/**
 * True when motion should be reduced: either the OS setting or the visitor
 * paused decorative motion with the on-page MotionControl.
 */
export function useReducedMotion(): boolean {
  const system = useSystemReducedMotion()
  const paused = useMotionPaused()
  return system || paused
}
