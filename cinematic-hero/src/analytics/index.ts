import { SITE_MODE } from '../app/siteMode'

/**
 * Analytics for the whole site. ONE module, ONE GA4 initialization.
 *
 * Production (`VITE_SITE_MODE=production`): the prerendered HTML carries the
 * same gtag snippet as the live pages (G-WBC8SXEGR3, automatic page_view on
 * load). Client-side navigation sends one manual page_view per route change.
 *
 * Preview (default): gtag is never loaded and nothing leaves the browser.
 * Events are only recorded in `window.__previewEvents` for QA.
 *
 * Event names and parameters match the live site (see docs/SEO-MIGRATION-MAP.md):
 *   resume_request_click · contact_click · booking_intent · service_interest_click
 *   free_tools_click · hero_cta_click · how_i_solve_it_tab · how_i_solve_it_video_play
 *   portfolio_video_start · generate_lead · tool_open · tool_generate · tool_analyze
 *   tool_print · tool_copy · tool_download · page_view (client navigation only)
 * Added in this app: web_studio_click (links to Velonie Web Studio).
 */
export const GA4_ID = 'G-WBC8SXEGR3'

export type PreviewEvent = { name: string; params: Record<string, unknown>; at: number }

declare global {
  interface Window {
    __previewEvents?: PreviewEvent[]
    gtag?: (...args: unknown[]) => void
    __vabLinkTracking?: boolean
  }
}

export function track(name: string, params: Record<string, unknown> = {}) {
  if (typeof window === 'undefined') return
  try {
    if (SITE_MODE === 'production') {
      if (typeof window.gtag === 'function') window.gtag('event', name, params)
      return
    }
    const list = (window.__previewEvents ??= [])
    list.push({ name, params, at: Date.now() })
    if (list.length > 300) list.shift()
  } catch {
    /* analytics must never break the page */
  }
}

/** One page_view per client-side route change (the initial load is counted by gtag config). */
export function trackPageView() {
  track('page_view', { page_location: window.location.href, page_path: window.location.pathname, page_title: document.title })
}

/** The gtag snippet the live pages carry, for the production build's <head>. */
export const GA4_HEAD_SNIPPET = `<script async src="https://www.googletagmanager.com/gtag/js?id=${GA4_ID}"></script>
    <script>
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', '${GA4_ID}');
    </script>`

/* ── Link intent events: the live site's delegated click classifier, ported once ── */

const SERVICE_PATH = /^(?:\.\.\/|\/)?(?:go-highlevel-automation-specialist|ghl-crm-setup|ghl-workflow-automation|n8n-go-highlevel-integration|ghl-systems-audit)\/?(?:index\.html)?(?:#.*)?$/i
const BOOK_HREF = /^(?:\.\.\/|\/)?#book$/

/** Marks a booking call-to-action (live homepage rule: only marked links send booking_intent). */
export const BOOKING_CTA_ATTR = 'data-booking-cta'
/** Extra event parameters for a link (JSON), merged into its link event by the click listener. */
export const TRACK_PARAMS_ATTR = 'data-track-params'

/** Marks a link to Velonie Web Studio; its value is the placement, sent as `location`. */
export const WEB_STUDIO_ATTR = 'data-web-studio'
export type WebStudioLocation = 'navigation' | 'service_card' | 'website_development' | 'footer' | 'homepage_section'

/** True for links to the homepage booking section (/#book, #book, ../#book). */
export const isBookingHref = (href: string) => BOOK_HREF.test(href)

/**
 * The event a link click sends, by the live site's rules, or null.
 * resume email → resume_request_click, other email and WhatsApp → contact_click,
 * links marked as booking CTAs → booking_intent, the five service pages → service_interest_click.
 */
export function classifyLink(href: string, bookingCta: boolean): { name: string; channel: string } | null {
  if (/^mailto:/i.test(href) && /[?&]subject=Resume(%20|\+| )Request/i.test(href)) return { name: 'resume_request_click', channel: 'resume' }
  if (/^mailto:/i.test(href)) return { name: 'contact_click', channel: 'email' }
  if (/^(https?:\/\/)?(wa\.me|api\.whatsapp\.com)\//i.test(href)) return { name: 'contact_click', channel: 'whatsapp' }
  if (bookingCta) return { name: 'booking_intent', channel: 'booking' }
  if (SERVICE_PATH.test(href)) return { name: 'service_interest_click', channel: 'service_page' }
  return null
}

const linkParams = (link: Element): Record<string, unknown> => {
  const raw = link.getAttribute(TRACK_PARAMS_ATTR)
  if (!raw) return {}
  try {
    const parsed: unknown = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {}
  } catch {
    return {}
  }
}

/**
 * Installs the document-level click listener once per page load, however many
 * routes the visitor opens. It is the ONLY sender of link events (one event per
 * click), with the live site's rules (classifyLink): only trusted clicks count,
 * booking_intent only for links marked as booking CTAs, and a 1 s double-click
 * guard on resume requests. Also the live homepage's data-attribute signals:
 * [data-ft-loc] → free_tools_click, [data-hero-cta] → hero_cta_click; and
 * [data-web-studio] → web_studio_click (same 1 s guard, only `location` is sent).
 */
export function installLinkTracking() {
  if (typeof document === 'undefined' || window.__vabLinkTracking) return
  window.__vabLinkTracking = true
  let lastResumeRequest = 0
  let lastStudioClick = 0
  document.addEventListener('click', (event) => {
    const target = event.target as Element | null
    if (!target?.closest) return

    const tools = target.closest<HTMLElement>('[data-ft-loc]')
    if (tools) {
      const params: Record<string, unknown> = { source_page: window.location.pathname, link_location: tools.dataset.ftLoc }
      if (tools.dataset.ftTool) params.tool_id = tools.dataset.ftTool
      track('free_tools_click', params)
    }
    const cta = target.closest<HTMLElement>('[data-hero-cta]')
    if (cta) track('hero_cta_click', { source_page: window.location.pathname, cta_name: cta.dataset.heroCta })

    // Scripted clicks are not visitor intent (live rule).
    if (!event.isTrusted) return
    const link = target.closest('a[href]')
    if (!link) return
    const studio = link.getAttribute(WEB_STUDIO_ATTR)
    if (studio) {
      const now = Date.now()
      if (now - lastStudioClick < 1000) return
      lastStudioClick = now
      track('web_studio_click', { location: studio })
      return
    }
    const href = link.getAttribute('href') || ''
    const kind = classifyLink(href, link.hasAttribute(BOOKING_CTA_ATTR))
    if (!kind) return
    if (kind.name === 'resume_request_click') {
      const now = Date.now()
      if (now - lastResumeRequest < 1000) return
      lastResumeRequest = now
    }
    const label = (link.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 80)
    track(kind.name, { ...linkParams(link), interaction_channel: kind.channel, source_page: window.location.pathname, link_label: label })
  })
}

/* ── portfolio_video_start: once per video element per page view ── */
const countedVideos = new WeakSet<HTMLVideoElement>()
export function trackVideoStart(video: HTMLVideoElement, title: string, context: string) {
  if (countedVideos.has(video)) return
  countedVideos.add(video)
  track('portfolio_video_start', { video_title: title, video_provider: 'html5', video_context: context, source_page: window.location.pathname })
}

/** Free-tool events: only the tool id is ever sent, never anything the visitor typed. */
export function createToolTracker(toolId: string) {
  let generated = false
  const send = (name: string, extra: Record<string, unknown> = {}) => track(name, { tool_id: toolId, ...extra })
  return {
    open: () => send('tool_open'),
    generate: () => {
      if (!generated) {
        generated = true
        send('tool_generate')
      }
    },
    analyze: (source: 'url' | 'paste' | 'file') => send('tool_analyze', { analyze_source: source }),
    print: () => send('tool_print'),
    copy: () => send('tool_copy'),
    download: () => send('tool_download'),
  }
}
export type ToolTracker = ReturnType<typeof createToolTracker>
