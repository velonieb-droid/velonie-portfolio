// Static site build for GitHub Pages (no server at runtime).
//
//   npm run build              → preview build (noindex everywhere, no analytics, robots.txt disallows all)
//   npm run build:production   → production build (original robots/sitemap, GA4, chat widget)
//
// Steps:
//   1. client bundle (Vite)            → dist/ (bundles in dist/static/)
//   2. server bundle (Vite SSR)        → dist-ssr/ (build-time only, deleted afterwards)
//   3. prerender every route           → dist/<exact live path> (real HTML + page-specific head)
//   4. copy the live site's own files  → dist/ (assets/, PDFs, CNAME, legacy pages …) unchanged
//
// It never writes outside cinematic-hero/.
import { execFileSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const production = process.argv.includes('--production')
// --debug: unminified development React (full hydration messages). Never deploy a debug build.
const debug = process.argv.includes('--debug')
process.env.VITE_SITE_MODE = production ? 'production' : 'preview'

const here = dirname(fileURLToPath(import.meta.url))
const app = resolve(here, '..')
const repo = resolve(app, '..')
const dist = resolve(app, 'dist')
const ssrOut = resolve(app, 'dist-ssr')

const { build } = await import('vite')
const t0 = Date.now()
const log = (m) => console.log(`[build:${process.env.VITE_SITE_MODE}] ${m}`)

if (!process.argv.includes('--skip-typecheck')) {
  log('type-check')
  execFileSync(process.execPath, [resolve(app, 'node_modules/typescript/bin/tsc'), '-b'], { cwd: app, stdio: 'inherit' })
}

log('client bundle')
await build({ root: app, logLevel: 'warn', ...(debug ? { mode: 'development' } : {}), build: { manifest: true, emptyOutDir: true, minify: !debug } })

log('server bundle')
await build({ root: app, logLevel: 'warn', ...(debug ? { mode: 'development' } : {}), build: { ssr: 'src/entry-server.tsx', outDir: ssrOut, emptyOutDir: true, manifest: false } })

/* ── Prerender ── */
const manifest = JSON.parse(readFileSync(resolve(dist, '.vite/manifest.json'), 'utf8'))
const template = readFileSync(resolve(dist, 'index.html'), 'utf8')
const server = await import(pathToFileURL(resolve(ssrOut, 'entry-server.js')).href)

/** JS + CSS a page module needs (its chunk and everything it imports statically). */
function assetsFor(entry) {
  const css = new Set()
  const js = new Set()
  const seen = new Set()
  const walk = (key) => {
    if (seen.has(key) || !manifest[key]) return
    seen.add(key)
    const c = manifest[key]
    if (c.file?.endsWith('.js')) js.add(c.file)
    c.css?.forEach((f) => css.add(f))
    c.imports?.forEach(walk)
  }
  walk(entry)
  return { css: [...css], js: [...js] }
}
const mainAssets = assetsFor('index.html')

// The VAB logo intro's 3D scene and Three.js: the inline script in index.html preloads them
// on visits where the intro will play, so they are not queued behind the hero images.
const INTRO_SCENE = 'src/intro/VABLogoScene.ts'
if (!manifest[INTRO_SCENE]) throw new Error(`No build chunk for ${INTRO_SCENE}`)
const introModules = assetsFor(INTRO_SCENE).js.map((f) => `/${f}`)
if (!template.includes("'__VAB_INTRO_MODULES__'")) throw new Error('index.html: intro preload placeholder missing')

const CHAT_LOADER = '<script src="/assets/js/easy-peasy-chat.js" defer></script>'
const written = []
for (const route of server.ROUTES) {
  if (!manifest[route.module]) throw new Error(`No build chunk for ${route.module} (route ${route.path})`)
  const { html, lang, headHtml, analyticsHtml } = await server.render(route)
  const page = assetsFor(route.module)
  const preload = [
    ...page.css.filter((f) => !mainAssets.css.includes(f)).map((f) => `<link rel="stylesheet" href="/${f}">`),
    ...page.js.filter((f) => !mainAssets.js.includes(f)).map((f) => `<link rel="modulepreload" href="/${f}">`),
  ].join('\n    ')
  const out = template
    .replace("'__VAB_INTRO_MODULES__'", `'${introModules.join(',')}'`)
    .replace('<html lang="en">', `<html lang="${lang}">`)
    .replace('<!--app-analytics-->', analyticsHtml)
    .replace('<!--app-head-->', `${headHtml}\n    ${preload}`)
    .replace('<!--app-html-->', html)
    .replace('<!--app-body-end-->', production ? CHAT_LOADER : '')
  const file = resolve(dist, route.file)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, out)
  written.push(route.file)
}
log(`prerendered ${written.length} routes`)

/* ── The live site's own files (copied unchanged) ── */
const generated = new Set(written)
const tracked = execFileSync('git', ['ls-files', '-z'], { cwd: repo, encoding: 'utf8' }).split('\0').filter(Boolean)
// Never publish private personal documents, even if one is accidentally tracked by Git.
const isPrivateDocument = (file) =>
  /\.(?:pdf|docx?)$/i.test(file) &&
  /(?:resume|curriculum[ _-]?vitae|(?:^|[\\/_-])cv(?:[._-]|$))/i.test(file)
// Not part of the live site: the app sources, the hero asset pack (bundled into /static by Vite)
// and the deployment workflow.
const SKIP = (f) =>
  f.startsWith('cinematic-hero/') ||
  f.startsWith('assets/vab-cinematic-hero/') ||
  f.startsWith('.github/') ||
  f.startsWith('tests/') ||
  isPrivateDocument(f) ||
  f === 'README.md' ||
  f === '.gitignore' ||
  generated.has(f)
let copied = 0
for (const f of tracked) {
  if (SKIP(f)) continue
  const target = resolve(dist, f)
  mkdirSync(dirname(target), { recursive: true })
  copyFileSync(resolve(repo, f), target)
  copied++
}
log(`copied ${copied} original files unchanged (assets/, legacy pages, documents, CNAME, robots.txt, sitemap.xml)`)

if (!production) {
  // A preview build must never be indexable, even if it is served somewhere by mistake.
  writeFileSync(resolve(dist, 'robots.txt'), 'User-agent: *\nDisallow: /\n')
}

rmSync(resolve(dist, '.vite'), { recursive: true, force: true })
rmSync(ssrOut, { recursive: true, force: true })
if (!existsSync(resolve(dist, 'index.html'))) throw new Error('index.html missing')
log(`done in ${((Date.now() - t0) / 1000).toFixed(1)} s → ${dist}`)
