import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import App from './App'
import { Router } from './app/router'
import { PASSTHROUGH_FILES, ROUTES, type RouteDef } from './app/routes'
import { SITE_MODE } from './app/siteMode'
import { GA4_HEAD_SNIPPET } from './analytics'
import { headFor, renderHeadHtml } from './seo/head'

/**
 * Build-time renderer (used only by scripts/prerender.mjs, never shipped).
 * Renders one route to HTML with its page-specific <head>.
 */
export async function render(route: RouteDef) {
  const mod = await route.load()
  const html = renderToString(
    <StrictMode>
      <Router initial={{ route, Page: mod.default }}>{(loaded) => <App loaded={loaded} />}</Router>
    </StrictMode>,
  )
  const head = headFor(route.id)
  return {
    html,
    lang: head.lang,
    headHtml: renderHeadHtml(head),
    analyticsHtml: SITE_MODE === 'production' ? GA4_HEAD_SNIPPET : '',
  }
}

export { PASSTHROUGH_FILES, ROUTES, SITE_MODE }
