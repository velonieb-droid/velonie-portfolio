import legacyHead from './legacyHead.json'
import pageHead from './pageHead.json'
import { SITE_MODE } from '../app/siteMode'

/**
 * Per-route <head> metadata, taken verbatim from the original live pages
 * (src/seo/legacyHead.json, produced by scripts/extract-seo.mjs). Pages that
 * have no original HTML (e.g. /website-development/) keep the same shape in
 * src/seo/pageHead.json, written by hand, so re-running extract-seo never
 * removes them.
 *
 * - The static build writes these tags into every prerendered HTML file.
 * - On client-side navigation, applyHead() swaps them, so a page never keeps the
 *   previous page's title, canonical or JSON-LD (no duplicate schema).
 * - Preview builds (the default) force `noindex, nofollow`; only the production
 *   build keeps the original robots directives.
 */
interface LegacyPage {
  /** The original HTML file, or null for a page created in this app. */
  source: string | null
  lang: string
  title: string
  meta: ({ name: string; content: string } | { property: string; content: string })[]
  links: Record<string, string>[]
  jsonLd: unknown[]
}

const PAGES = { ...(legacyHead as Record<string, LegacyPage>), ...(pageHead as Record<string, LegacyPage>) }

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

/**
 * The original pages use the full-size logo (144 KB) as the tab icon. The site shows the same artwork
 * at icon size; /assets/vab-logo.png stays online for structured data and older pages.
 */
const TAB_ICONS: Record<string, string> = { '/assets/vab-logo.png': '/tab-icon.png' }

const PREVIEW_ROBOTS = 'noindex, nofollow'

/**
 * Link previews (Messenger, Facebook, WhatsApp, LinkedIn …). The original pages share
 * automation-portfolio-hero-og.jpg; the site now shares the branded version of that artwork
 * (VAB logo and name, centred so a square crop keeps them) in og:image and twitter:image,
 * followed by its size, type and description. Without a declared size, Facebook and Messenger
 * can show a link shared for the first time without its image. Values match the file in
 * assets/ (scripts/check-site.mjs reads the JPEG and compares).
 */
const SHARE_IMAGES: Record<string, { url: string; width: number; height: number; type: string; alt: string }> = {
  'https://velonieautomation.com/assets/automation-portfolio-hero-og.jpg': {
    url: 'https://velonieautomation.com/assets/velonie-automation-share.jpg',
    width: 1200,
    height: 630,
    type: 'image/jpeg',
    alt: 'VAB logo, Velonie Automation: CRM systems, AI, automation and websites.',
  },
}
const IMAGE_TAGS = new Set(['og:image', 'twitter:image'])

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
    const key = 'property' in m ? m.property : m.name
    const image = IMAGE_TAGS.has(key) ? SHARE_IMAGES[m.content] : undefined
    tags.push({ tag: 'meta', attrs: { ...m, ...(image ? { content: image.url } : {}) } as Record<string, string> })
    if (image && key === 'og:image') {
      tags.push({ tag: 'meta', attrs: { property: 'og:image:width', content: String(image.width) } })
      tags.push({ tag: 'meta', attrs: { property: 'og:image:height', content: String(image.height) } })
      tags.push({ tag: 'meta', attrs: { property: 'og:image:type', content: image.type } })
      tags.push({ tag: 'meta', attrs: { property: 'og:image:alt', content: image.alt } })
    }
  }
  if (!robotsSeen && SITE_MODE !== 'production') tags.push({ tag: 'meta', attrs: { name: 'robots', content: PREVIEW_ROBOTS } })
  for (const l of page.links) {
    const href = rootRelative(l.href)
    tags.push({ tag: 'link', attrs: { ...l, href: (l.rel === 'icon' && TAB_ICONS[href]) || href } })
  }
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
