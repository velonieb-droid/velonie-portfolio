// Structured data guards: homepage FAQ and offers, service-page breadcrumbs, one LinkedIn URL (no build needed).
// Run from cinematic-hero/:  node --test tests/structured-data.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8')
const head = { ...JSON.parse(read('../src/seo/legacyHead.json')), ...JSON.parse(read('../src/seo/pageHead.json')) }
const SITE = 'https://velonieautomation.com'

/** Every JSON-LD node of a page (top-level nodes and @graph members). */
const nodes = (id) => head[id].jsonLd.flatMap((n) => n['@graph'] ?? [n])
const walk = (o, f) => {
  if (Array.isArray(o)) return o.forEach((x) => walk(x, f))
  if (o && typeof o === 'object') {
    f(o)
    Object.values(o).forEach((x) => walk(x, f))
  }
}

/** The homepage FAQ as rendered (src/content/profile.ts), with single- or double-quoted strings. */
const visibleHomeFaq = () => {
  const src = read('../src/content/profile.ts')
  const block = src.slice(src.indexOf('export const faqs'), src.indexOf('/* ───────── Book'))
  const str = String.raw`(?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)")`
  const unq = (a, b) => (a ?? b).replace(/\\(.)/g, '$1')
  return [...block.matchAll(new RegExp(String.raw`q: ${str},\s*a: ${str}`, 'g'))].map((m) => ({ q: unq(m[1], m[2]), a: unq(m[3], m[4]) }))
}

test('homepage FAQPage JSON-LD matches the visible FAQ, question for question', () => {
  const faq = nodes('home').find((n) => n['@type'] === 'FAQPage')
  const visible = visibleHomeFaq()
  assert.ok(visible.length >= 3, `found ${visible.length} visible FAQ items`)
  assert.deepEqual(
    faq.mainEntity.map((e) => ({ q: e.name, a: e.acceptedAnswer.text })),
    visible,
  )
})

test('homepage offers use the names of the pages they link to', () => {
  const person = nodes('home').find((n) => n['@type'] === 'Person')
  const offered = person.makesOffer.map((o) => o.itemOffered)
  const urls = offered.filter((s) => s.url).map((s) => s.url)
  assert.equal(new Set(urls).size, urls.length, 'one offer per page')
  const expected = {
    '/ghl-crm-setup/': 'GoHighLevel CRM Setup & Configuration',
    '/ghl-workflow-automation/': 'GoHighLevel Workflow Automation',
    '/ghl-systems-audit/': 'GoHighLevel CRM Audit & Account Cleanup',
    '/go-highlevel-automation-specialist/': 'GoHighLevel Automation Specialist',
    '/n8n-go-highlevel-integration/': 'n8n and GoHighLevel Integration',
    '/website-development/': 'Website Development',
  }
  for (const [path, name] of Object.entries(expected)) {
    const s = offered.find((o) => o.url === SITE + path)
    assert.ok(s, `offer for ${path}`)
    assert.equal(s.name, name)
    assert.deepEqual(s.provider, { '@id': `${SITE}/#person` })
    assert.deepEqual(s.areaServed, { '@type': 'Country', name: 'United States' })
  }
})

const SERVICE_PAGES = {
  ghlCrmSetup: ['/ghl-crm-setup/', 'GoHighLevel CRM Setup'],
  ghlWorkflowAutomation: ['/ghl-workflow-automation/', 'GoHighLevel Workflow Automation'],
  ghlSystemsAudit: ['/ghl-systems-audit/', 'GoHighLevel Systems Audit'],
  ghlSpecialist: ['/go-highlevel-automation-specialist/', 'GoHighLevel CRM & Automation Specialist'],
  n8nGhlIntegration: ['/n8n-go-highlevel-integration/', 'n8n + GoHighLevel Integration'],
}

for (const [id, [path, name]] of Object.entries(SERVICE_PAGES)) {
  test(`${path}: BreadcrumbList Home → page, named as the page's hero shows it`, () => {
    const crumbs = nodes(id).filter((n) => n['@type'] === 'BreadcrumbList')
    assert.equal(crumbs.length, 1)
    assert.equal(crumbs[0]['@id'], `${SITE}${path}#breadcrumb`)
    assert.deepEqual(crumbs[0].itemListElement, [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name, item: `${SITE}${path}` },
    ])
    const eyebrow = read(`../src/pages/Services/content/${id}.ts`).match(/hero: \{[\s\S]*?eyebrow: '([^']+)'/)[1]
    assert.equal(name, eyebrow, 'breadcrumb name is the visible hero label')
  })
}

test('every sameAs uses the LinkedIn URL the site links to', () => {
  const linkedin = read('../src/config/links.ts').match(/linkedin: '([^']+)'/)[1]
  for (const id of Object.keys(head)) {
    walk(head[id].jsonLd, (o) => {
      for (const u of o.sameAs ?? []) if (u.includes('linkedin.com')) assert.equal(u, linkedin, id)
    })
  }
})

test('no JSON-LD headline or name has doubled spaces', () => {
  for (const id of Object.keys(head)) {
    walk(head[id].jsonLd, (o) => {
      for (const k of ['headline', 'name']) if (typeof o[k] === 'string') assert.ok(!/ {2}/.test(o[k]), `${id} ${k}: "${o[k]}"`)
    })
  }
})
