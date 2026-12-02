import { useEffect, useState, type RefObject } from 'react'

/**
 * One IntersectionObserver per (rootMargin, threshold) pair, shared by every
 * element that asks, instead of one observer per component.
 */
type Callback = (entry: IntersectionObserverEntry) => void
const observers = new Map<string, { io: IntersectionObserver; callbacks: Map<Element, Callback> }>()

function observe(el: Element, cb: Callback, rootMargin: string, threshold: number) {
  const key = `${rootMargin}|${threshold}`
  let entry = observers.get(key)
  if (!entry) {
    const callbacks = new Map<Element, Callback>()
    const io = new IntersectionObserver((entries) => entries.forEach((e) => callbacks.get(e.target)?.(e)), { rootMargin, threshold })
    entry = { io, callbacks }
    observers.set(key, entry)
  }
  entry.callbacks.set(el, cb)
  entry.io.observe(el)
  return () => {
    entry.callbacks.delete(el)
    entry.io.unobserve(el)
  }
}

interface Options {
  rootMargin?: string
  threshold?: number
  /** Stop observing after the first time the element enters (reveals). */
  once?: boolean
}

/**
 * Whether the element is in (or near) the viewport. Also mirrors the state on
 * the element as `data-inview`, which CSS uses to pause decorative loops while
 * a section is off-screen.
 */
export function useInView<T extends Element>(ref: RefObject<T | null>, { rootMargin = '0px', threshold = 0, once = false }: Options = {}) {
  // Starts false on the server and the client alike (prerendered HTML must match
  // the first client render). Without IntersectionObserver (very old browsers)
  // everything counts as in view once mounted.
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true)
      return
    }
    const stop = observe(
      el,
      (e) => {
        const visible = e.isIntersecting
        ;(el as unknown as HTMLElement).dataset.inview = visible ? 'true' : 'false'
        setInView(visible)
        if (visible && once) stop()
      },
      rootMargin,
      threshold,
    )
    return stop
  }, [ref, rootMargin, threshold, once])

  return inView
}
