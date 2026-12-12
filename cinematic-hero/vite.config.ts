import react from '@vitejs/plugin-react'
import { createReadStream, existsSync, statSync } from 'node:fs'
import { extname, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, type Plugin } from 'vite'
import { localPreviewGuard } from './scripts/localPreviewGuard.ts'
import { normalizePath, PASSTHROUGH_FILES, ROUTE_MANIFEST } from './src/app/routeManifest.ts'

/**
 * The Velonie Automation website (React + Vite + static prerendering).
 *
 *   @hero-assets → ../assets/vab-cinematic-hero   (approved cinematic hero assets, bundled)
 *   /assets/*    → ../assets                      (existing portfolio media, served at the
 *                                                  live URLs; copied unchanged by the build)
 *
 * Vite's own bundles go to /static/ so they never mix with the site's /assets/ URLs.
 */
const appRoot = fileURLToPath(new URL('.', import.meta.url))
const repoRoot = fileURLToPath(new URL('..', import.meta.url))
const heroAssetsDir = fileURLToPath(new URL('../assets/vab-cinematic-hero', import.meta.url))
const siteAssetsDir = fileURLToPath(new URL('../assets', import.meta.url))

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.vtt': 'text/vtt; charset=utf-8',
  '.pdf': 'application/pdf',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
}

const routePaths = new Set(ROUTE_MANIFEST.map((r) => r.path))
const passthrough = new Map<string, string>(PASSTHROUGH_FILES.map((p) => [p.path, p.file]))

/** Read-only file response with byte-range support (video seeking). */
function sendFile(file: string, req: import('node:http').IncomingMessage, res: import('node:http').ServerResponse) {
  const size = statSync(file).size
  res.setHeader('Content-Type', MIME[extname(file).toLowerCase()] ?? 'application/octet-stream')
  res.setHeader('Accept-Ranges', 'bytes')
  const range = /bytes=(\d*)-(\d*)/.exec(req.headers.range ?? '')
  if (range) {
    const start = range[1] ? Number(range[1]) : 0
    const end = range[2] ? Math.min(Number(range[2]), size - 1) : size - 1
    res.statusCode = 206
    res.setHeader('Content-Range', `bytes ${start}-${end}/${size}`)
    res.setHeader('Content-Length', end - start + 1)
    createReadStream(file, { start, end }).pipe(res)
  } else {
    res.setHeader('Content-Length', size)
    createReadStream(file).pipe(res)
  }
}

/**
 * Development server: every live URL opens directly (and on refresh), exactly
 * like the static build. Directory routes without the trailing slash redirect,
 * as GitHub Pages does. Legacy pass-through pages and /assets/* are served
 * read-only from the repository.
 */
function sitePages(): Plugin {
  return {
    name: 'vab-site-pages',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.method !== 'GET' && req.method !== 'HEAD') return next()
        const url = new URL(req.url ?? '/', 'http://localhost')
        const path = decodeURIComponent(url.pathname)

        const legacy = passthrough.get(path)
        if (legacy) return sendFile(resolve(repoRoot, legacy), req, res)

        if (path.startsWith('/assets/')) {
          const file = resolve(siteAssetsDir, '.' + path.slice('/assets'.length))
          if (file.startsWith(siteAssetsDir + sep) && existsSync(file) && statSync(file).isFile()) return sendFile(file, req, res)
          res.statusCode = 404
          return res.end('Not found')
        }

        const normalized = normalizePath(path)
        if (routePaths.has(normalized)) {
          if (normalized !== path && !path.endsWith('index.html')) {
            res.statusCode = 301
            res.setHeader('Location', normalized + url.search)
            return res.end()
          }
          req.url = '/index.html' + url.search
        }
        next()
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), sitePages(), localPreviewGuard()],
  resolve: {
    alias: {
      '@hero-assets': heroAssetsDir,
      '@site': siteAssetsDir,
    },
  },
  define: {
    // 'production' only for `npm run build:production` (see src/app/siteMode.ts).
    'import.meta.env.VITE_SITE_MODE': JSON.stringify(process.env.VITE_SITE_MODE ?? 'preview'),
  },
  assetsInclude: ['**/*.vtt'],
  appType: 'mpa',
  server: {
    // Local preview only: never exposed on the network.
    host: '127.0.0.1',
    port: 5173,
    strictPort: false,
    fs: {
      strict: true,
      allow: [appRoot, siteAssetsDir],
      deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/*.md', '**/assets/js/**', '**/assets/tools/**', '**/assets/index.html'],
    },
  },
  preview: {
    host: '127.0.0.1',
    port: 4173,
  },
  build: {
    assetsDir: 'static',
    // Emit every image as its own file; nothing gets inlined as base64.
    assetsInlineLimit: 0,
    // The only chunk above Vite's 500 kB default is Three.js (lazy, off the critical path).
    chunkSizeWarningLimit: 600,
  },
})
