// Static checks on the built site (dist/). No server needed.
//   node scripts/check-site.mjs [--production]
//
// For every prerendered route (and the pass-through pages it links to):
//   - the file exists at the exact live path
//   - <title>, meta description, canonical, one <h1>, robots as expected
//   - original Open Graph / Twitter tags kept; the share image's declared size matches the file
//   - JSON-LD blocks parse and match the originals (count, no duplicates)
//   - unique ids, no empty hrefs
//   - every internal link / image / video / script / stylesheet resolves to a file in dist/
//   - every #anchor exists in the target page
//   - a production page shows no preview-only wording
// And for the sitemap: every indexable route's canonical URL is listed exactly once, and nothing is listed
// that is not a page in dist/.
// Exit code 1 on any failure.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const app = resolve(here, '..')
const dist = resolve(app, 'dist')
const production = process.argv.includes('--production')
// Expected head per route: the originals, plus pages created in this app (src/seo/pageHead.json).
const legacy = {
  ...JSON.parse(readFileSync(resolve(app, 'src/seo/legacyHead.json'), 'utf8')),
  ...JSON.parse(readFileSync(resolve(app, 'src/seo/pageHead.json'), 'utf8')),
}
const manifestSrc = readFileSync(resolve(app, 'src/app/routeManifest.ts'), 'utf8')
const routes = [...manifestSrc.matchAll(/\{ id: '(\w+)', path: '([^']+)', file: '([^']+)'/g)].map((m) => ({ id: m[1], path: m[2], file: m[3] }))

const failures = []
const fail = (route, msg) => failures.push(`${route}: ${msg}`)

// Guard the final public artifact against private resume/CV documents.
const isPrivateDocument = (file) =>
  /\.(?:pdf|docx?)$/i.test(file) &&
  /(?:resume|curriculum[ _-]?vitae|(?:^|[\\/_-])cv(?:[._-]|$))/i.test(file)
const listFiles = (dir, prefix = '') =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = prefix ? `${prefix}/${entry.name}` : entry.name
    return entry.isDirectory() ? listFiles(resolve(dir, entry.name), path) : [path]
  })
for (const file of listFiles(dist)) {
  if (isPrivateDocument(file)) fail('dist', `private personal document must not be published: ${file}`)
}
const fileFor = (pathname) => {
  let p = decodeURIComponent(pathname)
  if (p.endsWith('/')) p += 'index.html'
  return resolve(dist, '.' + p)
}
const idsCache = new Map()
const idsOf = (file) => {
  if (!idsCache.has(file)) idsCache.set(file, new Set([...readFileSync(file, 'utf8').matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])))
  return idsCache.get(file)
}

const SITE_ORIGIN = 'https://velonieautomation.com'
/** Pixel size from a JPEG's start-of-frame marker. */
const jpegSize = (file) => {
  const b = readFileSync(file)
  if (b[0] !== 0xff || b[1] !== 0xd8) return null
  for (let i = 2; i + 9 < b.length; ) {
    if (b[i] !== 0xff) return null
    const marker = b[i + 1]
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return { height: b.readUInt16BE(i + 5), width: b.readUInt16BE(i + 7) }
    i += 2 + b.readUInt16BE(i + 2)
  }
  return null
}

const descriptions = new Map()
let linksChecked = 0
for (const r of routes) {
  const file = resolve(dist, r.file)
  if (!existsSync(file)) {
    fail(r.path, `missing output file ${r.file}`)
    continue
  }
  const html = readFileSync(file, 'utf8')
  const head = html.slice(0, html.indexOf('</head>'))
  const body = html.slice(html.indexOf('<body'))
  const orig = legacy[r.id]

  const title = head.match(/<title>([^<]*)<\/title>/)?.[1]
  if (!title) fail(r.path, 'no <title>')
  else if (title.replace(/&amp;/g, '&') !== orig.title) fail(r.path, `title differs from original: "${title}"`)
  const desc = head.match(/<meta name="description" content="([^"]*)"/)?.[1]
  if (!desc) fail(r.path, 'no meta description')
  else {
    if (descriptions.has(desc)) fail(r.path, `duplicate description with ${descriptions.get(desc)}`)
    descriptions.set(desc, r.path)
  }
  const canonical = head.match(/<link rel="canonical" href="([^"]*)"/)?.[1]
  const expectedCanonical = orig.links.find((l) => l.rel === 'canonical')?.href
  if (canonical !== expectedCanonical) fail(r.path, `canonical ${canonical} ≠ original ${expectedCanonical}`)
  const robots = [...head.matchAll(/<meta name="robots" content="([^"]*)"/g)].map((m) => m[1])
  if (robots.length > 1) fail(r.path, 'more than one robots meta')
  if (!production && robots[0] !== 'noindex, nofollow') fail(r.path, `preview robots is "${robots[0]}"`)
  // The original Open Graph tags, plus (for link previews) the share image's og:image:* details.
  const og = (head.match(/property="og:(?!image:)/g) ?? []).length
  const origOg = orig.meta.filter((m) => m.property?.startsWith('og:')).length
  if (og !== origOg) fail(r.path, `og tags ${og} ≠ original ${origOg}`)
  const ogImage = head.match(/<meta property="og:image" content="([^"]*)"/)?.[1]
  if (ogImage) {
    const declared = ['width', 'height'].map((k) => Number(head.match(new RegExp(`<meta property="og:image:${k}" content="(\\d+)"`))?.[1]))
    if (!/<meta property="og:image:alt" content="[^"]+"/.test(head)) fail(r.path, 'og:image without og:image:alt')
    const local = ogImage.startsWith(SITE_ORIGIN + '/') ? fileFor(ogImage.slice(SITE_ORIGIN.length)) : null
    if (!local || !existsSync(local)) fail(r.path, `og:image is not a file in dist/: ${ogImage}`)
    else {
      const actual = jpegSize(local)
      if (!actual) fail(r.path, `og:image is not a readable JPEG: ${ogImage}`)
      else if (actual.width !== declared[0] || actual.height !== declared[1]) fail(r.path, `og:image is ${actual.width}×${actual.height}, declared ${declared[0]}×${declared[1]}`)
    }
  }
  const tw = (head.match(/name="twitter:/g) ?? []).length
  const origTw = orig.meta.filter((m) => m.name?.startsWith('twitter:')).length
  if (tw !== origTw) fail(r.path, `twitter tags ${tw} ≠ original ${origTw}`)

  const ld = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1])
  if (ld.length !== orig.jsonLd.length) fail(r.path, `JSON-LD blocks ${ld.length} ≠ original ${orig.jsonLd.length}`)
  ld.forEach((t, i) => {
    try {
      const parsed = JSON.parse(t)
      if (JSON.stringify(parsed) !== JSON.stringify(orig.jsonLd[i])) fail(r.path, `JSON-LD block ${i} differs from the original`)
    } catch {
      fail(r.path, `JSON-LD block ${i} does not parse`)
    }
  })
  if (production && !head.includes('googletagmanager.com/gtag/js?id=G-WBC8SXEGR3')) fail(r.path, 'production build without GA4 snippet')
  if (!production && /googletagmanager|gtag\(/.test(html)) fail(r.path, 'preview build contains GA4')

  if (production && /\b(?:this|local) preview\b/i.test(body)) fail(r.path, 'preview-only wording on a production page')

  const h1 = (body.match(/<h1[\s>]/g) ?? []).length
  if (h1 !== 1) fail(r.path, `${h1} <h1> elements`)
  const ids = [...body.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])
  const dup = ids.filter((id, i) => ids.indexOf(id) !== i)
  if (dup.length) fail(r.path, `duplicate ids: ${[...new Set(dup)].join(', ')}`)
  if (/\shref=""/.test(body)) fail(r.path, 'empty href')
  // GA4: every link to the booking section is a marked booking CTA (one booking_intent per click).
  for (const [tag] of body.matchAll(/<a\s[^>]*href="(?:\.\.\/|\/)?#book"[^>]*>/g)) {
    if (!/\sdata-booking-cta[=\s>]/.test(tag)) fail(r.path, `booking link without data-booking-cta: ${tag.slice(0, 120)}`)
  }

  // References
  const refs = [...html.matchAll(/\s(?:href|src|poster)="([^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, '&'))
  for (const ref of refs) {
    if (/^(https?:|mailto:|tel:|data:|blob:|javascript:)/.test(ref) || ref.startsWith('//')) continue
    linksChecked++
    const url = new URL(ref, `https://site.test${r.path}`)
    const target = fileFor(url.pathname)
    const exists = existsSync(target) && statSync(target).isFile()
    if (!exists) {
      fail(r.path, `broken reference ${ref}`)
      continue
    }
    if (url.hash && url.hash.length > 1 && target.endsWith('.html')) {
      const id = decodeURIComponent(url.hash.slice(1))
      if (!idsOf(target).has(id)) fail(r.path, `missing anchor ${ref}`)
    }
  }
}

// The sitemap is maintained by hand in the repository root (the build copies it), so a new route can be forgotten.
const sitemapFile = resolve(dist, 'sitemap.xml')
const sitemap = existsSync(sitemapFile) ? readFileSync(sitemapFile, 'utf8') : ''
if (!sitemap) fail('sitemap.xml', 'missing')
const listed = [...sitemap.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1].trim())
for (const url of new Set(listed.filter((u, i) => listed.indexOf(u) !== i))) fail('sitemap.xml', `duplicate entry ${url}`)
for (const r of routes) {
  const orig = legacy[r.id]
  if (orig.meta.some((m) => m.name === 'robots' && /noindex/i.test(m.content))) continue
  const canonical = orig.links.find((l) => l.rel === 'canonical')?.href
  if (!listed.includes(canonical)) fail('sitemap.xml', `no entry for ${canonical}`)
}
for (const url of listed) {
  if (!url.startsWith(SITE_ORIGIN + '/') || !existsSync(fileFor(url.slice(SITE_ORIGIN.length)))) fail('sitemap.xml', `entry is not a page in dist/: ${url}`)
}
for (const [, date] of sitemap.matchAll(/<lastmod>([^<]*)<\/lastmod>/g)) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) fail('sitemap.xml', `invalid lastmod "${date}"`)
}

console.log(`Checked ${routes.length} routes, ${linksChecked} internal references.`)
if (failures.length) {
  console.log(`\n${failures.length} problem(s):`)
  failures.forEach((f) => console.log('  ✗ ' + f))
  process.exit(1)
}
console.log('All checks passed.')
