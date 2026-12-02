import { createContext, useCallback, useContext, useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react'
import { trackPageView } from '../analytics'
import { applyHead, headFor } from '../seo/head'
import { matchRoute, type RouteDef } from './routes'

/**
 * Minimal client router (no dependency): plain <a href> links to known routes
 * are intercepted and rendered without a full page load. Every route is also a
 * real prerendered HTML file, so direct visits and refreshes never depend on it.
 *
 * On each navigation: the route's module is loaded first (lazy chunk), then the
 * page renders, the <head> is swapped, scroll moves to the hash target or the
 * top, focus moves to <main>, a polite announcement is made and one page_view
 * is recorded. Back/forward restore the previous scroll position.
 */
export interface LoadedRoute {
  route: RouteDef
  Page: ComponentType
}

interface RouterValue {
  route: RouteDef
  navigate: (href: string, opts?: { replace?: boolean }) => boolean
}

const RouterContext = createContext<RouterValue | null>(null)

export function useRoute(): RouterValue {
  const v = useContext(RouterContext)
  if (!v) throw new Error('useRoute outside <Router>')
  return v
}

/** Route change event for non-React listeners (the background engine). */
export const ROUTE_EVENT = 'vab:routechange'

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function scrollToHash(hash: string): boolean {
  if (!hash || hash === '#') return false
  const el = document.getElementById(decodeURIComponent(hash.slice(1)))
  if (!el) return false
  el.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' })
  return true
}

export function Router({ initial, children }: { initial: LoadedRoute; children: (loaded: LoadedRoute) => ReactNode }) {
  const [loaded, setLoaded] = useState(initial)
  const pending = useRef(0)
  const afterRender = useRef<null | (() => void)>(null)
  const [announcement, setAnnouncement] = useState('')

  const go = useCallback(async (url: URL, { replace = false, pop = false, scrollY }: { replace?: boolean; pop?: boolean; scrollY?: number } = {}) => {
    const route = matchRoute(url.pathname)
    if (!route) {
      window.location.assign(url.href)
      return
    }
    const token = ++pending.current
    let mod
    try {
      mod = await route.load()
    } catch {
      window.location.assign(url.href) // chunk failed (e.g. after a deploy): fall back to a full load
      return
    }
    if (token !== pending.current) return
    if (!pop) {
      history.replaceState({ ...(history.state ?? {}), scrollY: window.scrollY }, '')
      const next = url.pathname + url.search + url.hash
      if (replace) history.replaceState({ scrollY: 0 }, '', next)
      else history.pushState({ scrollY: 0 }, '', next)
    }
    afterRender.current = () => {
      const head = headFor(route.id)
      applyHead(head)
      if (pop && typeof scrollY === 'number') window.scrollTo(0, scrollY)
      else if (!scrollToHash(url.hash)) window.scrollTo(0, 0)
      document.getElementById('main')?.focus({ preventScroll: true })
      setAnnouncement(head.title)
      trackPageView()
      window.dispatchEvent(new CustomEvent(ROUTE_EVENT, { detail: route }))
    }
    setLoaded({ route, Page: mod.default })
  }, [])

  // Runs after the new page has committed.
  useEffect(() => {
    const fn = afterRender.current
    afterRender.current = null
    if (fn) requestAnimationFrame(fn)
  }, [loaded])

  const navigate = useCallback(
    (href: string, opts: { replace?: boolean } = {}) => {
      const url = new URL(href, window.location.href)
      if (url.origin !== window.location.origin || !matchRoute(url.pathname)) return false
      const samePage = matchRoute(url.pathname) === loaded.route
      if (samePage) {
        // In-page anchor: let the hash move without re-rendering the page.
        if (url.hash) {
          history.pushState(history.state, '', url.pathname + url.search + url.hash)
          scrollToHash(url.hash)
        } else {
          window.scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' })
          if (url.pathname + url.search !== window.location.pathname + window.location.search) history.pushState(history.state, '', url.pathname + url.search)
        }
        return true
      }
      void go(url, opts)
      return true
    },
    [go, loaded.route],
  )

  // Intercept same-origin clicks on links to known routes.
  useEffect(() => {
    history.scrollRestoration = 'manual'
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
      if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download') || a.dataset.fullLoad !== undefined) return
      const href = a.getAttribute('href') || ''
      if (/^(mailto:|tel:|javascript:)/i.test(href)) return
      if (navigate(a.href)) e.preventDefault()
    }
    const onPop = (e: PopStateEvent) => {
      const url = new URL(window.location.href)
      const route = matchRoute(url.pathname)
      if (route && route === loaded.route) {
        if (!scrollToHash(url.hash) && typeof e.state?.scrollY === 'number') window.scrollTo(0, e.state.scrollY)
        return
      }
      void go(url, { pop: true, scrollY: e.state?.scrollY })
    }
    document.addEventListener('click', onClick)
    window.addEventListener('popstate', onPop)
    return () => {
      document.removeEventListener('click', onClick)
      window.removeEventListener('popstate', onPop)
    }
  }, [navigate, go, loaded.route])

  return (
    <RouterContext.Provider value={{ route: loaded.route, navigate }}>
      {children(loaded)}
      <p className="visually-hidden" role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </p>
    </RouterContext.Provider>
  )
}
