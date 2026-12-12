import type { PreviewServer } from 'vite'

/**
 * Scripts a locally served build may load. A production build carries the real
 * GA4 tag and the chat widget loader; opened on this computer (by a person, a
 * screenshot run or a test) they would add visits to the live property. The
 * browser refuses them here, so no script has to remember to block them.
 * Cal.com stays allowed: the calendar loads only when the visitor asks for it.
 */
const CSP = "script-src 'self' 'unsafe-inline' https://app.cal.com; object-src 'none'"

/** `vite preview` only: the built files are unchanged, and the live site is not affected. */
export function localPreviewGuard() {
  return {
    name: 'vab-local-preview-guard',
    configurePreviewServer(server: PreviewServer) {
      server.middlewares.use((_req, res, next) => {
        res.setHeader('Content-Security-Policy', CSP)
        next()
      })
    },
  }
}
