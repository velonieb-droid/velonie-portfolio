// Homepage images: the registry describes the real files, and the prerendered HTML lets each
// screen download one suitable size. A wrong width descriptor would show no error in the
// browser, only a blurred or oversized image.
// Run from cinematic-hero/:  node --test tests/hero-images.test.mjs
import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { basename } from 'node:path'
import { createServer } from 'vite'

let vite
let heroAssets
let home
let head
before(async () => {
  vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, logLevel: 'error', optimizeDeps: { noDiscovery: true } })
  ;({ heroAssets } = await vite.ssrLoadModule('/src/assets/heroAssets.ts'))
  const { render, ROUTES } = await vite.ssrLoadModule('/src/entry-server.tsx')
  home = (await render(ROUTES.find((r) => r.path === '/'))).html
  const { headFor } = await vite.ssrLoadModule('/src/seo/head.ts')
  head = headFor('home')
})
after(() => vite.close())

// '/@fs/D:/x' is 'D:/x' on Windows; '/@fs/home/x' is '/home/x' on Linux, where CI runs.
const file = (src) => src.replace(/^.*\/@fs\/(?=[a-z]:)|^.*\/@fs(?=\/)/i, '').replace(/\?.*$/, '')

function size(path) {
  const b = readFileSync(path)
  if (b.toString('latin1', 1, 4) === 'PNG') return [b.readUInt32BE(16), b.readUInt32BE(20)]
  const chunk = b.toString('latin1', 12, 16)
  if (chunk === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)]
  if (chunk === 'VP8L') return [1 + (b.readUInt32LE(21) & 0x3fff), 1 + ((b.readUInt32LE(21) >> 14) & 0x3fff)]
  return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff]
}

const images = (o) => Object.values(o).flatMap((v) => (typeof v !== 'object' ? [] : 'src' in v ? [v] : images(v)))

test('every registered image declares its real pixel size', () => {
  const all = images(heroAssets)
  assert.ok(all.length > 18)
  for (const i of all) assert.deepEqual([i.width, i.height], size(file(i.src)), basename(i.src))
})

test('every srcset width matches its file, in the same shape as the main image', () => {
  const responsive = images(heroAssets).filter((i) => i.srcSet)
  assert.equal(responsive.length, 12) // founder, platform, 4 effects, 6 panels
  for (const i of responsive) {
    for (const c of i.srcSet.split(', ')) {
      const [src, w] = c.split(' ')
      const [width, height] = size(file(src))
      assert.equal(w, `${width}w`)
      assert.ok(Math.abs(height - (width * i.height) / i.width) < 1, `${basename(src)} shape`)
    }
  }
})

test('no homepage image is one of the multi-hundred-kilobyte originals', () => {
  for (const i of images(heroAssets)) assert.ok(statSync(file(i.src)).size < 250 * 1024, basename(i.src))
})

test('hero images with several sizes always tell the browser how wide they are shown', () => {
  const tags = [...home.matchAll(/<img[^>]*srcset="[^"]*"[^>]*>/gi)].map((m) => m[0])
  assert.ok(tags.length >= 12)
  for (const t of tags) assert.match(t, /sizes="[^"]+"/)
})

test('phones are offered an empty image for the two panels they never show', () => {
  const panel = (id) => home.slice(home.indexOf(`data-panel="${id}"`)).split('glass-panel__edge')[0]
  for (const id of ['ai', 'booking']) assert.match(panel(id), /<source media="\(max-width: 600px\)" srcset="data:image/i)
  for (const id of ['website', 'crm', 'automation', 'analytics']) assert.doesNotMatch(panel(id), /<source/)
})

test('the tab icon is a small copy of the logo, not the full-size file', () => {
  const icon = head.tags.find((t) => t.attrs.rel === 'icon')
  assert.equal(icon.attrs.href, '/tab-icon.png')
  assert.ok(statSync('public/tab-icon.png').size < 30 * 1024)
})
