/**
 * Cal.com inline embed, loaded only on explicit request (never on page load).
 * Same official loader and event as the live site; the brand colour follows the
 * new palette. No analytics hook is attached in the preview.
 */
type CalFn = ((...args: unknown[]) => void) & { loaded?: boolean; ns?: Record<string, unknown>; q?: unknown[] }

declare global {
  interface Window {
    Cal?: CalFn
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

export function mountCalInline(selector: string, calLink: string) {
  installLoader()
  const Cal = window.Cal!
  Cal('init', { origin: 'https://cal.com' })
  Cal('inline', { elementOrSelector: selector, calLink, layout: 'month_view' })
  Cal('ui', { theme: 'dark', styles: { branding: { brandColor: '#086EFF' } }, hideEventTypeDetails: false })
}
