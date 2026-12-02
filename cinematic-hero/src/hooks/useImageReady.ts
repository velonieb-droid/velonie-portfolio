import { useCallback, useEffect, useRef, type RefObject } from 'react'

/**
 * Calls `onReady` exactly once, when the image has loaded (or failed).
 *
 * The site is prerendered: an <img> in the static HTML can finish loading
 * before React hydrates and attaches onLoad, so the load event would be missed.
 * The returned handler goes on onLoad/onError, and the mount check covers the
 * already-loaded case. The once-guard prevents double counting when both happen.
 */
export function useImageReady(onReady: (() => void) | undefined): { ref: RefObject<HTMLImageElement | null>; onDone: () => void } {
  const ref = useRef<HTMLImageElement>(null)
  const fired = useRef(false)
  const latest = useRef(onReady)
  useEffect(() => {
    latest.current = onReady
  })
  const onDone = useCallback(() => {
    if (fired.current) return
    fired.current = true
    latest.current?.()
  }, [])
  useEffect(() => {
    if (ref.current?.complete) onDone()
  }, [onDone])
  return { ref, onDone }
}
