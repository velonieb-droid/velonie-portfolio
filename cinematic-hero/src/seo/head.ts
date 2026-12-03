import legacyHead from './legacyHead.json'
import { SITE_MODE } from '../app/siteMode'

/**
 * Per-route <head> metadata, taken verbatim from the original live pages
 * (src/seo/legacyHead.json, produced by scripts/extract-seo.mjs).
 *
 * - The static build writes these tags into every prerendered HTML file.
 * - On client-side navigation, applyHead() swaps them, so a page never keeps the
 *   previous page's title, canonical or JSON-LD (no duplicate schema).
 * - Preview builds (the default) force `noindex, nofollow`; only the production
 *   build keeps the original robots directives.
 */
interface LegacyPage {
  source: string
  lang: string
  title: string
  meta: ({ name: string; content: string } | { property: string; content: string })[]
  links: Record<string, string>[]
  jsonLd: unknown[]
}

const PAGES = legacyHead as Record<string, LegacyPage>

export interface HeadTag {
  tag: 'meta' | 'link' | 'script'
  attrs: Record<string, string>
  /** Text content (JSON-LD only). */
  text?: string
}

export interface HeadData {
  lang: string
  title: string
  tags: HeadTag[]
}

/** Relative icon paths in the originals (assets/…, ../assets/…) → root-relative. */
const rootRelative = (href: string) => (/^(https?:)?\/\//.test(href) || href.startsWith('/') ? href : '/' + href.replace(/^(\.\.\/)+|^\.\//g, ''))

const PREVIEW_ROBOTS = 'noindex, nofollow'

/**
 * Link previews (Messenger, Facebook, WhatsApp, LinkedIn …): the share image's size, type and
 * description, added right after its og:image. Without a declared size, Facebook and Messenger
 * can show a link shared for the first time without its image. Values match the file in assets/
 * (scripts/check-site.mjs reads the JPEG and compares).
 */
const SHARE_IMAGES: Record<string, { width: number; height: number; type: string; alt: string }> = {
  'https://velonieautomation.com/assets/automation-portfolio-hero-og.jpg': {
    width: 1200,
    height: 658,
    type: 'image/jpeg',
    alt: 'Velonie Automation: a glass dashboard of connected CRM workflows, pipeline stages and analytics above a desk.',
  },
}

export function headFor(routeId: string): HeadData {
  const page = PAGES[routeId]
  if (!page) throw new Error(`No head metadata for route "${routeId}"`)
  const tags: HeadTag[] = []
  let robotsSeen = false
  for (const m of page.meta) {
    if ('name' in m && m.name.toLowerCase() === 'robots') {
      robotsSeen = true
      tags.push({ tag: 'meta', attrs: { name: 'robots', content: SITE_MODE === 'production' ? m.content : PREVIEW_ROBOTS } })
      continue
    }
    tags.push({ tag: 'meta', attrs: { ...m } as Record<string, string> })
    const image = 'property' in m && m.property === 'og:image' ? SHARE_IMAGES[m.content] : undefined
    if (image) {
      tags.push({ tag: 'meta', attrs: { property: 'og:image:width', content: String(image.width) } })
      tags.push({ tag: 'meta', attrs: { property: 'og:image:height', content: String(image.height) } })
      tags.push({ tag: 'meta', attrs: { property: 'og:image:type', content: image.type } })
      tags.push({ tag: 'meta', attrs: { property: 'og:image:alt', content: image.alt } })
    }
  }
  if (!robotsSeen && SITE_MODE !== 'production') tags.push({ tag: 'meta', attrs: { name: 'robots', content: PREVIEW_ROBOTS } })
  for (const l of page.links) tags.push({ tag: 'link', attrs: { ...l, href: rootRelative(l.href) } })
  for (const ld of page.jsonLd) tags.push({ tag: 'script', attrs: { type: 'application/ld+json' }, text: JSON.stringify(ld) })
  return { lang: page.lang, title: page.title, tags }
}

/** JSON-LD objects for a route (QA and structured-data checks). */
export const jsonLdFor = (routeId: string) => PAGES[routeId]?.jsonLd ?? []

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
/** `</script>` can never appear inside the JSON-LD text. */
const safeJson = (s: string) => s.replace(/</g, '\\u003c')

/** Serialized tags for the static build (each marked data-head so the client can replace them). */
export function renderHeadHtml(head: HeadData): string {
  const out = [`<title>${esc(head.title)}</title>`]
  for (const t of head.tags) {
    const a = Object.entries(t.attrs)
      .map(([k, v]) => `${k}="${esc(v)}"`)
      .join(' ')
    if (t.tag === 'script') out.push(`<script ${a} data-head>${safeJson(t.text ?? '')}</script>`)
    else out.push(`<${t.tag} ${a} data-head>`)
  }
  return out.join('\n    ')
}

/** Client-side navigation: replace the previous route's tags with this route's. */
export function applyHead(head: HeadData) {
  document.title = head.title
  document.documentElement.lang = head.lang
  document.head.querySelectorAll('[data-head]').forEach((el) => el.remove())
  const frag = document.createDocumentFragment()
  for (const t of head.tags) {
    const el = document.createElement(t.tag)
    for (const [k, v] of Object.entries(t.attrs)) el.setAttribute(k, v)
    el.setAttribute('data-head', '')
    if (t.text) el.textContent = t.text
    frag.appendChild(el)
  }
  document.head.appendChild(frag)
}
