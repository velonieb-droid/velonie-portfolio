import type { LoadedRoute } from './app/router'
import { GlobalCinematicBackground } from './background/GlobalCinematicBackground'
import { SiteFooter, StickyCta } from './components/layout/SiteFooter'
import { SiteNavigation } from './components/layout/SiteNavigation'
import { useGlassPointer } from './design-system/useGlassPointer'

/**
 * The shell shared by every page: one cinematic background (one WebGL renderer
 * for the whole visit, never re-created on navigation), skip link, navigation,
 * the routed page, footer. Page-type hooks for CSS: <main data-page-kind>.
 */
export default function App({ loaded }: { loaded: LoadedRoute }) {
  const { route, Page } = loaded
  const isHome = route.kind === 'home'
  useGlassPointer()
  return (
    <>
      <GlobalCinematicBackground routeKey={route.path} profile={route.background} hasHero={isHome} />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <div id="nav-sentinel" aria-hidden="true" />
      <SiteNavigation />
      <main id="main" tabIndex={-1} data-page-kind={route.kind} key={route.path}>
        <Page />
      </main>
      <SiteFooter />
      {isHome && <StickyCta />}
    </>
  )
}
