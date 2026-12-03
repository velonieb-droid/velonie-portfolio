// Website Development page: head metadata and structured data checks (no build needed).
// Run from cinematic-hero/:  node --test tests/website-development.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { websiteDevelopmentFaq } from '../src/pages/WebsiteDevelopment/data/faq.ts'

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'))
const pageHead = read('../src/seo/pageHead.json')
const legacyHead = read('../src/seo/legacyHead.json')
const manifest = readFileSync(new URL('../src/app/routeManifest.ts', import.meta.url), 'utf8')

const ORIGIN = 'https://velonieautomation.com'
const URL_ = `${ORIGIN}/website-development/`
const page = pageHead.websiteDevelopment
const graph = page.jsonLd[0]['@graph']
const byType = (t) => graph.find((n) => n['@type'] === t)

test('the route exists in the manifest with its head entry', () => {
  assert.match(manifest, /\{ id: 'websiteDevelopment', path: '\/website-development\/', file: 'website-development\/index.html'/)
  assert.ok(page, 'pageHead.json has websiteDevelopment')
})

test('pages created in this app never shadow an original page', () => {
  for (const id of Object.keys(pageHead)) assert.equal(legacyHead[id], undefined, id)
})

test('title, description, canonical and social tags are page-specific', () => {
  assert.equal(page.title, 'Website Development | SEO, AEO & Analytics | Velonie Automation')
  const meta = Object.fromEntries(page.meta.map((m) => [m.name ?? m.property, m.content]))
  assert.ok(meta.description.length >= 70 && meta.description.length <= 160, `description length ${meta.description.length}`)
  assert.equal(meta['og:url'], URL_)
  assert.equal(page.links.find((l) => l.rel === 'canonical').href, URL_)
  for (const key of ['og:type', 'og:title', 'og:description', 'og:image', 'twitter:card', 'twitter:title', 'twitter:description', 'twitter:image']) assert.ok(meta[key], key)
  // No other page uses the same description.
  for (const [id, other] of Object.entries(legacyHead)) {
    const d = other.meta.find((m) => m.name === 'description')?.content
    assert.notEqual(d, meta.description, id)
  }
})

test('FAQPage JSON-LD matches the visible FAQ exactly', () => {
  const faq = byType('FAQPage')
  assert.equal(faq.mainEntity.length, websiteDevelopmentFaq.length)
  faq.mainEntity.forEach((q, i) => {
    assert.equal(q['@type'], 'Question')
    assert.equal(q.name, websiteDevelopmentFaq[i].question)
    assert.equal(q.acceptedAnswer.text, websiteDevelopmentFaq[i].answer)
  })
})

test('structured data references the site entities instead of redefining them', () => {
  const homeIds = legacyHead.home.jsonLd.flatMap((b) => b['@graph'] ?? [b]).map((n) => n['@id']).filter(Boolean)
  assert.ok(homeIds.includes(`${ORIGIN}/#person`) && homeIds.includes(`${ORIGIN}/#website`))
  assert.equal(byType('WebPage').isPartOf['@id'], `${ORIGIN}/#website`)
  assert.equal(byType('Service').provider['@id'], `${ORIGIN}/#person`)
  // Every @id defined on this page belongs to this page.
  for (const n of graph) if (n['@id']) assert.ok(n['@id'].startsWith(URL_), n['@id'])
})

test('breadcrumb matches the visible trail (Home → Website Development)', () => {
  const items = byType('BreadcrumbList').itemListElement
  assert.deepEqual(
    items.map((i) => [i.position, i.name, i.item]),
    [
      [1, 'Home', `${ORIGIN}/`],
      [2, 'Website Development', URL_],
    ],
  )
})

test('FAQ copy makes no pricing claims or guarantees', () => {
  for (const f of websiteDevelopmentFaq) {
    // "no one can guarantee …" is the only allowed use of the word.
    const text = `${f.question} ${f.answer}`.replace(/no one can guarantee/gi, '')
    assert.doesNotMatch(text, /\$\s?\d|\bprice|\bpricing|\bcosts? \d|guarantee/i, f.id)
  }
})
