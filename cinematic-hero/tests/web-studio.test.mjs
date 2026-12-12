// Velonie Web Studio links: placements, destination and the web_studio_click event.
// The real analytics listener and the real components run through Vite's SSR loader;
// document, window and gtag are mocked, so nothing is ever sent to GA4.
// Run from cinematic-hero/:  node --test tests/web-studio.test.mjs
import { after, before, beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { statSync } from 'node:fs'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { createServer } from 'vite'

const STUDIO = 'https://studio.velonieautomation.com/'
const LOCATIONS = ['navigation', 'service_card', 'website_development', 'footer', 'homepage_section']

let vite
let home
let websitePage
let serviceCard
before(async () => {
  vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, logLevel: 'error', optimizeDeps: { noDiscovery: true } })
  const { render, ROUTES } = await vite.ssrLoadModule('/src/entry-server.tsx')
  const page = async (path) => (await render(ROUTES.find((r) => r.path === path))).html
  home = await page('/')
  websitePage = await page('/website-development/')

  // The explorer renders the chosen service only, so the websites card is rendered on its own.
  const { ServiceExplorer } = await vite.ssrLoadModule('/src/sections/ServiceExplorer.tsx')
  const { roles } = await vite.ssrLoadModule('/src/content/services.ts')
  const services = roles.filter((s) => s.id === 'websites')
  serviceCard = renderToString(createElement(ServiceExplorer, { idBase: 't', services, icons: ['website'], diagram: 'flow', label: 'Services' }))
})
after(() => vite?.close())

/** Opening tag and text of every link to the studio in some HTML. */
const studioLinks = (html) =>
  [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)]
    .filter(([, attrs]) => attrs.includes('studio.velonieautomation.com'))
    .map(([, attrs, inner]) => ({
      attr: (name) => new RegExp(`\\b${name}="([^"]*)"`).exec(attrs)?.[1],
      text: inner.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<!--.*?-->/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
    }))
const at = (html, location) => studioLinks(html).filter((l) => l.attr('data-web-studio') === location)

/* ── Placements ── */

test('navigation: the desktop bar and the mobile menu each link to the studio once, on every page', () => {
  for (const html of [home, websitePage]) {
    const nav = at(html, 'navigation')
    assert.equal(nav.length, 2)
    for (const l of nav) assert.match(l.text, /Web Studio/)
  }
})

test('service card: the websites service gains the studio CTA and keeps its project examples', () => {
  const [cta, ...rest] = at(serviceCard, 'service_card')
  assert.equal(rest.length, 0)
  assert.match(cta.text, /^Explore Velonie Web Studio/)
  assert.match(serviceCard, /href="#projects"[^>]*><span>See conversion-focused work/)
})

test('website development page: one studio block with the primary CTA; other pages have none', () => {
  const [cta, ...rest] = at(websitePage, 'website_development')
  assert.equal(rest.length, 0)
  assert.match(cta.text, /^Explore Web Studio/)
  assert.match(cta.attr('class'), /btn--primary/)
  assert.equal(at(home, 'website_development').length, 0)
})

test('footer: one compact brand reference on every page', () => {
  for (const html of [home, websitePage]) {
    assert.equal(at(html, 'footer').length, 1)
    assert.match(html, /The website design and development division of Velonie Automation\./)
  }
})

test('every studio link goes to the plain homepage or its work section, in a new tab, announced, with a known location', () => {
  const all = [home, websitePage, serviceCard].flatMap(studioLinks)
  assert.ok(all.length >= 8, `found ${all.length}`)
  for (const l of all) {
    assert.ok([STUDIO, `${STUDIO}#work`].includes(l.attr('href')), l.attr('href')) // no utm_ or other query
    assert.equal(l.attr('target'), '_blank')
    assert.match(l.attr('rel'), /\bnoopener\b/)
    assert.match(l.text, /\(opens in a new tab\)$/)
    assert.ok(LOCATIONS.includes(l.attr('data-web-studio')), l.attr('data-web-studio'))
  }
})

/* ── Homepage section (#web-studio) ── */

/** The section's HTML. */
const section = () => /<section id="web-studio"[\s\S]*?<\/section>/.exec(home)?.[0] ?? ''

test('homepage section: between the live websites and the services, on the homepage only', () => {
  const ids = [...home.matchAll(/<section id="([^"]+)"/g)].map((m) => m[1])
  assert.deepEqual(ids.slice(ids.indexOf('works'), ids.indexOf('roles') + 1), ['works', 'web-studio', 'roles'])
})

test('homepage section: approved headline and both calls to action', () => {
  const h2 = /<h2[^>]*>([\s\S]*?)<\/h2>/.exec(section())[1].replace(/<[^>]+>/g, '')
  assert.equal(h2, 'More Than a Website. A Better Digital Experience.')
  const [primary, secondary, ...rest] = at(section(), 'homepage_section')
  assert.equal(rest.length, 0)
  assert.match(primary.text, /^Explore Web Studio/)
  assert.match(primary.attr('class'), /btn--primary/)
  assert.equal(primary.attr('href'), STUDIO)
  assert.match(secondary.text, /^View Website Showcase/)
  assert.equal(secondary.attr('href'), `${STUDIO}#work`)
})

test('homepage section: the chosen website has its own link to the real demonstration, apart from the selector', async () => {
  const { studioProjects } = await vite.ssrLoadModule('/src/content/webStudio.ts')
  for (const p of studioProjects) assert.match(p.demo, /^https:\/\/[a-z-]+\.netlify\.app\/$/)
  const [link] = /<a[^>]*class="[^"]*studio__demo[^"]*"[\s\S]*?<\/a>/.exec(section()) ?? ['']
  assert.ok(link.includes(`href="${studioProjects[0].demo}"`) && link.includes('target="_blank"') && link.includes('Café Delight'), link)
  assert.doesNotMatch(link, /data-web-studio/)
  assert.doesNotMatch(/role="tablist"[\s\S]*?<\/div>/.exec(section())[0], /<a /)
})

test('homepage section: three websites to choose from, Café Delight first and selected', () => {
  const tabs = [...section().matchAll(/<button[^>]*role="tab"[^>]*aria-selected="(true|false)"[^>]*>([\s\S]*?)<\/button>/g)]
  assert.deepEqual(tabs.map((t) => t[1]), ['true', 'false', 'false'])
  ;['Café Delight', 'Velora Coffee', 'Aveline Dental'].forEach((name, i) => assert.ok(tabs[i][2].includes(name), name))
})

test('homepage section: the page ships no video, and its images load lazily', () => {
  assert.doesNotMatch(section(), /<video|<source|rel="preload"/)
  const images = section().match(/<img[^>]*>/g)
  assert.ok(images.length >= 4)
  for (const img of images) assert.match(img, /loading="lazy"/)
})

test('homepage section: every recording and poster exists and is web-sized', async () => {
  const { studioProjects } = await vite.ssrLoadModule('/src/content/webStudio.ts')
  for (const p of studioProjects)
    for (const rec of [p.desktop, p.mobile])
      for (const [file, max] of [[rec.src, 3.6e6], [rec.av1, 2e6], [rec.poster, 1e5]]) {
        const { size } = statSync(new URL(`../public${file}`, import.meta.url))
        assert.ok(size > 0 && size <= max, `${file} ${size}`)
      }
})

/* ── web_studio_click ── */

let clickListeners
let analytics
beforeEach(async () => {
  clickListeners = []
  globalThis.window = { location: { pathname: '/' } }
  globalThis.document = { addEventListener: (type, fn) => type === 'click' && clickListeners.push(fn) }
  analytics = await vite.ssrLoadModule('/src/analytics/index.ts')
  analytics.installLinkTracking()
})
after(() => {
  delete globalThis.window
  delete globalThis.document
})

/** A link element with just what the listener reads. */
const link = (attrs, text = 'Explore Web Studio') => {
  const el = {
    textContent: text,
    dataset: {},
    getAttribute: (n) => attrs[n] ?? null,
    hasAttribute: (n) => n in attrs,
    closest: (sel) => (sel === 'a[href]' ? el : null),
  }
  return el
}
const studioLink = (location) => link({ href: STUDIO, 'data-web-studio': location })
const click = (el, isTrusted = true) => clickListeners.forEach((fn) => fn({ target: el, isTrusted }))
const events = () => (window.__previewEvents ?? []).map(({ name, params }) => ({ name, params }))

for (const location of LOCATIONS) {
  test(`a click in ${location} sends web_studio_click once, with the location and nothing else`, () => {
    click(studioLink(location))
    assert.deepEqual(events(), [{ name: 'web_studio_click', params: { location } }])
  })
}

test('a double click, or a second install of the listener, does not send the event twice', () => {
  analytics.installLinkTracking()
  const el = studioLink('navigation')
  click(el)
  click(el)
  assert.equal(events().length, 1)
})

test('a later click on another placement is counted', (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: 1_000_000 })
  click(studioLink('navigation'))
  t.mock.timers.tick(1500)
  click(studioLink('footer'))
  assert.deepEqual(events().map((e) => e.params.location), ['navigation', 'footer'])
})

test('scripted clicks are not counted', () => {
  click(studioLink('footer'), false)
  assert.deepEqual(events(), [])
})

test('existing link events are unchanged', () => {
  click(link({ href: '/#book', 'data-booking-cta': '' }, 'Book a call'))
  click(link({ href: '/ghl-crm-setup/' }, 'CRM setup'))
  click(link({ href: 'https://www.linkedin.com/in/velonie-baluarte' }, 'LinkedIn'))
  assert.deepEqual(events(), [
    { name: 'booking_intent', params: { interaction_channel: 'booking', source_page: '/', link_label: 'Book a call' } },
    { name: 'service_interest_click', params: { interaction_channel: 'service_page', source_page: '/', link_label: 'CRM setup' } },
  ])
})
