// A locally served build must never run the GA4 tag or the chat widget, whatever opens it.
// Run from cinematic-hero/:  node --test tests/local-preview-guard.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { localPreviewGuard } from '../scripts/localPreviewGuard.ts'

/** Headers the preview server sends for a request. */
const headers = () => {
  const handlers = []
  localPreviewGuard().configurePreviewServer({ middlewares: { use: (fn) => handlers.push(fn) } })
  const sent = {}
  let passedOn = 0
  for (const fn of handlers) fn({ url: '/' }, { setHeader: (k, v) => (sent[k.toLowerCase()] = v) }, () => passedOn++)
  assert.equal(passedOn, handlers.length)
  return sent
}
const scripts = () => /script-src ([^;]+)/.exec(headers()['content-security-policy'])[1].split(' ')

test('only this site and the booking calendar may load scripts', () => {
  assert.deepEqual(scripts(), ["'self'", "'unsafe-inline'", 'https://app.cal.com'])
})

test('the guard exists only in the local preview server: it adds nothing to a build', () => {
  assert.deepEqual(Object.keys(localPreviewGuard()).sort(), ['configurePreviewServer', 'name'])
})
