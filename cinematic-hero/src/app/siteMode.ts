/**
 * Build mode.
 *
 * - `preview` (default for `npm run dev`, `npm run build`): noindex on every
 *   page, analytics recorded in memory only, no third-party chat widget.
 * - `production` (`npm run build:production`, sets VITE_SITE_MODE=production):
 *   original robots directives, GA4 (G-WBC8SXEGR3) and the Easy-Peasy chat
 *   loader, exactly as on the live site.
 */
export type SiteMode = 'preview' | 'production'

export const SITE_MODE: SiteMode = import.meta.env.VITE_SITE_MODE === 'production' ? 'production' : 'preview'

export const SITE_ORIGIN = 'https://velonieautomation.com'
