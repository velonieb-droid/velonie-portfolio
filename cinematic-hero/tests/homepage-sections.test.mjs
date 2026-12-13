// Homepage section order, and no link anywhere on the site to a section that is not there.
// A link to a missing #section shows no error in the browser: the page just stays where it is.
// Run from cinematic-hero/:  node --test tests/homepage-sections.test.mjs
import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'

const REMOVED = ['featured-work', 'roles', 'marketing-analytics', 'background']

let vite
let pages
let home
before(async () => {
  vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, logLevel: 'error', optimizeDeps: { noDiscovery: true } })
  const { render, ROUTES } = await vite.ssrLoadModule('/src/entry-server.tsx')
  pages = new Map()
  for (const r of ROUTES) pages.set(r.path, (await render(r)).html)
  home = pages.get('/')
})
after(() => vite?.close())

test('sections appear in the approved order', () => {
  const ids = [...home.matchAll(/<section id="([^"]+)"/g)].map((m) => m[1])
  assert.deepEqual(ids, [
    'free-tools', 'intro-video', 'web-studio', 'how-i-solve-it', 'pathways', 'projects', 'sample-works', 'works',
    'why', 'process', 'packages', 'stack', 'about', 'faq', 'book', 'contact',
  ])
})

test('the removed sections leave no trace on the homepage', () => {
  for (const id of REMOVED) assert.ok(!home.includes(`id="${id}"`), id)
  for (const label of ['Featured evidence', 'SEO, Search &amp; Marketing Analytics', 'Career story', 'case studies above']) assert.ok(!home.includes(label), label)
  assert.doesNotMatch(home, />What I do</)
})

test('every link to a homepage section, from any page, has a section to land on', () => {
  const ids = new Set([...home.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]))
  for (const [path, html] of pages) {
    for (const [, href] of html.matchAll(path === '/' ? /href="\/?#([^"]+)"/g : /href="\/#([^"]+)"/g)) assert.ok(ids.has(href), `${path} links to #${href}`)
  }
})

test('For Employers is not in the desktop or mobile menu; the footer and the recruiter card still lead there', () => {
  for (const [path, html] of pages) {
    const header = /<header[^>]*class="site-nav[\s\S]*?<\/header>/.exec(html)?.[0]
    assert.ok(header, `${path} has the site navigation`)
    assert.ok(!header.includes('/hire-me/') && !header.includes('For Employers'), path)
    assert.match(html.slice(html.lastIndexOf('<footer')), /href="\/hire-me\/"/, path)
  }
  assert.match(home, /href="\/hire-me\/"[^>]*>(?:<span[^>]*>)?View employer profile/)
})
