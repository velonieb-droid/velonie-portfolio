import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './styles/variables.css'
import './styles/hero.css'
import './styles/stage.css'
import './styles/animations.css'
import './styles/responsive.css'
import './styles/site.css'
import './design-system/pages.css'
import App from './App'
import { installLinkTracking } from './analytics'
import { Router } from './app/router'
import { matchRoute, routeById } from './app/routes'
import { applyHead, headFor } from './seo/head'

/**
 * Client entry. Every route is prerendered to real HTML at build time, so the
 * page is hydrated (not re-rendered) here. The current route's module is loaded
 * before hydration, so the first client render matches the static HTML.
 */
const container = document.getElementById('root')!
const route = matchRoute(window.location.pathname) ?? routeById('home')

installLinkTracking()

route.load().then((mod) => {
  const app = (
    <StrictMode>
      <Router initial={{ route, Page: mod.default }}>{(loaded) => <App loaded={loaded} />}</Router>
    </StrictMode>
  )
  if (container.firstElementChild) {
    hydrateRoot(container, app, {
      // Surface the component stack of any hydration mismatch (QA treats console errors as failures).
      onRecoverableError: (error, info) => console.error('[hydration]', error instanceof Error ? error.message : error, info.componentStack ?? ''),
    })
    document.documentElement.dataset.hydrated = ''
  }
  else {
    // Development server (no prerendered HTML): apply the route's <head> here.
    applyHead(headFor(route.id))
    createRoot(container).render(app)
  }
})
