import { BOOKING_SUCCESS_EVENT, createBookingSuccessHandler, type SendEvent } from '../analytics/bookingConversion.ts'

/**
 * Cal.com inline embed, loaded only on explicit request (never on page load).
 * A successful booking is reported to analytics as generate_lead (src/analytics/bookingConversion.ts).
 */
type CalFn = ((...args: unknown[]) => void) & { loaded?: boolean; ns?: Record<string, unknown>; q?: unknown[] }

declare global {
  interface Window {
    Cal?: CalFn
    __vabBookingTracking?: boolean
  }
}

const EMBED_SRC = 'https://app.cal.com/embed/embed.js'

function installLoader() {
  if (window.Cal) return
  const push = (api: CalFn, args: unknown[]) => (api.q = api.q || []).push(args)
  const cal: CalFn = function (...args: unknown[]) {
    const self = window.Cal!
    if (!self.loaded) {
      self.ns = {}
      self.q = self.q || []
      const s = document.createElement('script')
      s.src = EMBED_SRC
      s.async = true
      document.head.appendChild(s)
      self.loaded = true
    }
    push(self, args)
  }
  window.Cal = cal
}

export function mountCalInline(selector: string, calLink: string, send: SendEvent) {
  installLoader()
  const Cal = window.Cal!
  Cal('init', { origin: 'https://cal.com' })
  Cal('inline', { elementOrSelector: selector, calLink, layout: 'month_view' })
  Cal('ui', { theme: 'dark', styles: { branding: { brandColor: '#086EFF' } }, hideEventTypeDetails: false })

  // window.Cal outlives this component (client navigation, remounts): listen once per page load.
  if (window.__vabBookingTracking) return
  window.__vabBookingTracking = true
  Cal('on', { action: BOOKING_SUCCESS_EVENT, callback: createBookingSuccessHandler(send) })
}
