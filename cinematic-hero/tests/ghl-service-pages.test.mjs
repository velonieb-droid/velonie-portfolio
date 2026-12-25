// GoHighLevel service pages: head metadata, H1 and structured data checks (no build needed).
// Run from cinematic-hero/:  node --test tests/ghl-service-pages.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8')
const head = JSON.parse(read('../src/seo/legacyHead.json'))

const PAGES = {
  ghlCrmSetup: { content: 'ghlCrmSetup.ts', path: '/ghl-crm-setup/', phrase: 'GoHighLevel CRM setup' },
  ghlWorkflowAutomation: { content: 'ghlWorkflowAutomation.ts', path: '/ghl-workflow-automation/', phrase: 'GoHighLevel workflow automation' },
  ghlSystemsAudit: { content: 'ghlSystemsAudit.ts', path: '/ghl-systems-audit/', phrase: 'GoHighLevel CRM audit' },
  ghlSpecialist: { content: 'ghlSpecialist.ts', path: '/go-highlevel-automation-specialist/', phrase: 'GoHighLevel automation specialist' },
}

const metaOf = (id) => Object.fromEntries(head[id].meta.map((m) => [m.name ?? m.property, m.content]))
const source = (id) => read(`../src/pages/Services/content/${PAGES[id].content}`)
/** Visible FAQ items in a content file (q/a pairs in single-quoted strings). */
const visibleFaq = (id) => [...source(id).matchAll(/q: '([^']+)',\s*a: '([^']+)'/g)].map((m) => ({ q: m[1], a: m[2] }))
const h1 = (id) => source(id).match(/hero: \{[\s\S]*?title: '([^']+)'/)[1]

for (const [id, page] of Object.entries(PAGES)) {
  test(`${page.path}: title and description match the page's own intent`, () => {
    const { title } = head[id]
    const meta = metaOf(id)
    assert.ok(title.length >= 50 && title.length <= 62, `title length ${title.length}`)
    assert.ok(meta.description.length >= 140 && meta.description.length <= 160, `description length ${meta.description.length}`)
    assert.ok(title.toLowerCase().includes(page.phrase.toLowerCase()), `title has "${page.phrase}"`)
    assert.ok(meta.description.toLowerCase().includes(page.phrase.toLowerCase()), `description has "${page.phrase}"`)
    assert.ok(h1(id).toLowerCase().includes(page.phrase.toLowerCase()), `H1 has "${page.phrase}"`)
    assert.equal(meta['og:title'], title)
    assert.equal(meta['twitter:title'], title)
    assert.equal(meta['og:url'], `https://velonieautomation.com${page.path}`)
  })

  test(`${page.path}: no other GHL page uses this primary phrase in its title`, () => {
    for (const [other, p] of Object.entries(PAGES)) {
      if (other === id) continue
      assert.ok(!head[other].title.toLowerCase().includes(page.phrase.toLowerCase()), `${p.path} title competes for "${page.phrase}"`)
    }
  })

  test(`${page.path}: FAQPage JSON-LD matches the visible FAQ`, () => {
    const graph = head[id].jsonLd[0]['@graph']
    const faq = graph.find((n) => n['@type'] === 'FAQPage')
    const visible = visibleFaq(id)
    assert.equal(visible.length, 5)
    assert.deepEqual(
      faq.mainEntity.map((e) => ({ q: e.name, a: e.acceptedAnswer.text })),
      visible,
    )
    const service = graph.find((n) => n['@type'] === 'Service')
    assert.equal(service.url, `https://velonieautomation.com${page.path}`)
  })

  test(`${page.path}: links to at least two of the other GHL pages`, () => {
    const src = source(id)
    const others = Object.entries(PAGES).filter(([other]) => other !== id)
    const linked = others.filter(([other, p]) => src.includes(`(${p.path})`) || src.includes(`links.${other}`))
    assert.ok(linked.length >= 2, `${linked.length} links`)
  })
}
