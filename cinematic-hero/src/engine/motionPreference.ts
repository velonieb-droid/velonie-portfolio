import { useSyncExternalStore } from 'react'

/**
 * Visitor's own choice to pause persistent decorative motion (MotionControl).
 * Combined with the OS `prefers-reduced-motion` setting by useReducedMotion, so
 * the hero WebGL, Web Animations and section loops all respect either one.
 * Persisted in localStorage; reflected on <html data-motion="paused">.
 */
const KEY = 'vab-motion-paused'
const listeners = new Set<() => void>()

const read = () => {
  try {
    return localStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

let paused = typeof window === 'undefined' ? false : read()

const apply = () => {
  if (typeof document !== 'undefined') document.documentElement.dataset.motion = paused ? 'paused' : 'on'
}
apply()

export const motionPreference = {
  get: () => paused,
  set(value: boolean) {
    if (paused === value) return
    paused = value
    try {
      localStorage.setItem(KEY, value ? '1' : '0')
    } catch {
      /* private mode: preference lasts for this page view */
    }
    apply()
    listeners.forEach((l) => l())
  },
  subscribe(l: () => void) {
    listeners.add(l)
    return () => listeners.delete(l)
  },
}

export function useMotionPaused(): boolean {
  return useSyncExternalStore(motionPreference.subscribe, motionPreference.get, () => false)
}
