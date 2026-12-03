import { track } from '../../analytics'
import { links } from '../../config/links'

/*
 * Website Development page events, through the site's single analytics module
 * (src/analytics): preview builds and `npm run dev` only record them in
 * window.__previewEvents; production sends them to the existing GA4 tag.
 * Names follow the site's conventions (snake_case, source_page on every event,
 * portfolio_video_* for videos, booking_intent for booking links).
 */
const page = () => (typeof window === 'undefined' ? '' : window.location.pathname)

export const wdTrack = {
  industry: (industry: string) => track('portfolio_industry_select', { industry, source_page: page() }),
  device: (device: string, industry: string) => track('portfolio_device_select', { device, industry, source_page: page() }),
  card: (cardId: string, action: 'expand' | 'collapse') => track('service_card_interaction', { card_id: cardId, interaction: action, source_page: page() }),
  videoComplete: (title: string) => track('portfolio_video_complete', { video_title: title, video_provider: 'html5', video_context: 'website_development', source_page: page() }),
}

/** `event` for a "start a project" link (sent on click by the shared Action button). Built at render, so the path is the route constant, not window.location. */
export const projectCta = (location: string) => ({ name: 'project_cta_click', params: { cta_location: location, source_page: links.websiteDevelopment } })

/** Params merged into the booking_intent event the site-wide listener sends for /#book links. */
export const consultationCta = (location: string) => ({ name: 'booking_intent', params: { cta_name: 'book_consultation', cta_location: location } })
