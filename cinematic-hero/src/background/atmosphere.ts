/**
 * Section-aware atmosphere: one numeric state per homepage area. The render
 * loop eases every value toward the active section's state, so lighting and
 * motion change gradually; there are no separate background images.
 *
 * Values are multipliers on the approved hero look (hero = reference).
 */
export interface Atmosphere {
  /** Grid line / dot brightness. */
  waveGain: number
  /** Wave displacement. */
  waveAmp: number
  /** Grid cell size in world units (smaller = finer grid). */
  cell: number
  /** Extra camera height / pitch: more pronounced spatial depth. */
  depth: number
  /** Field particle brightness. */
  particleAlpha: number
  /** Fraction of field particles shown (0–1). */
  particleDensity: number
  /** Network links between nearby particles. */
  links: number
  /** Ambient particle drift speed. */
  drift: number
  /** Ambient speed of the cyan bands travelling along the grid. */
  flow: number
  /** Brightness of those bands. */
  flowGlow: number
  /** Sparse luminous grid nodes. */
  nodes: number
  /** Page-level energy ribbons (the hero has its own DOM ribbons). */
  trailA: number
  trailB: number
  /** Page-level lens-flare sprite, kept to the margins. */
  flare: number
  /** Horizon haze and floor glow. */
  haze: number
  /** Highlight colour: 0 electric blue … 1 cyan. */
  tint: number
  /** Readability: how strongly activity is suppressed in the central text column. */
  calm: number
}

export type AtmosphereKey = 'hero' | 'tools' | 'lab' | 'cases' | 'projects' | 'services' | 'process' | 'stack' | 'about' | 'faq' | 'closing' | 'default' | 'page' | 'pageHero' | 'utility'

const BASE: Atmosphere = {
  waveGain: 0.62,
  waveAmp: 0.85,
  cell: 0.55,
  depth: 0,
  particleAlpha: 0.75,
  particleDensity: 0.7,
  links: 0.35,
  drift: 1,
  flow: 0.04,
  flowGlow: 0.35,
  nodes: 0.15,
  trailA: 0.4,
  trailB: 0.3,
  flare: 0,
  haze: 0.7,
  tint: 0.35,
  calm: 1,
}

const make = (o: Partial<Atmosphere>): Atmosphere => ({ ...BASE, ...o })

export const ATMOSPHERES: Record<AtmosphereKey, Atmosphere> = {
  // Reference look: the approved hero. Page-level ribbons/flare are off because the hero has its own.
  hero: make({ waveGain: 1, waveAmp: 1, particleAlpha: 1, particleDensity: 0.55, links: 0.25, trailA: 0, trailB: 0, haze: 1, tint: 0.3, calm: 0, nodes: 0 }),
  // Cleaner digital grid, subtle cyan particle movement.
  tools: make({ waveGain: 0.7, waveAmp: 0.55, cell: 0.5, particleDensity: 0.55, drift: 1.25, tint: 0.7, links: 0.15, nodes: 0.1, trailA: 0.3, trailB: 0.15 }),
  // Flowing data particles and network-like connections.
  lab: make({ waveGain: 0.6, particleAlpha: 0.95, particleDensity: 0.95, links: 1, drift: 1.6, flow: 0.08, flowGlow: 0.55, tint: 0.55, trailA: 0.35, trailB: 0.35 }),
  // Deeper navy, restrained movement.
  cases: make({ waveGain: 0.42, waveAmp: 0.6, particleAlpha: 0.55, particleDensity: 0.45, links: 0.2, drift: 0.6, flow: 0.02, flowGlow: 0.2, haze: 0.45, tint: 0.2, trailA: 0.22, trailB: 0.18, nodes: 0.05 }),
  // More spatial depth, moving blue highlights.
  projects: make({ waveGain: 0.66, depth: 1, flow: 0.07, flowGlow: 0.6, tint: 0.15, trailA: 0.38, trailB: 0.32 }),
  // Connected wave patterns, controlled luminous nodes.
  services: make({ waveGain: 0.7, waveAmp: 1, nodes: 0.85, links: 0.55, flowGlow: 0.45, tint: 0.4, trailA: 0.45, trailB: 0.3 }),
  // Flowing directional energy: faster bands progressing along the floor.
  process: make({ waveGain: 0.66, flow: 0.22, flowGlow: 0.85, drift: 1.4, tint: 0.6, trailA: 0.5, trailB: 0.25 }),
  // Fine grid and network atmosphere.
  stack: make({ waveGain: 0.62, cell: 0.36, waveAmp: 0.7, links: 0.9, particleDensity: 0.8, nodes: 0.45, tint: 0.5, trailA: 0.3, trailB: 0.25 }),
  // Softer lighting, fewer particles.
  about: make({ waveGain: 0.45, waveAmp: 0.6, particleAlpha: 0.6, particleDensity: 0.35, links: 0.12, drift: 0.7, flowGlow: 0.2, haze: 0.55, tint: 0.25, trailA: 0.3, trailB: 0.22, nodes: 0.05 }),
  // Calm.
  faq: make({ waveGain: 0.4, waveAmp: 0.5, particleAlpha: 0.55, particleDensity: 0.4, links: 0.1, drift: 0.55, flow: 0.015, flowGlow: 0.15, haze: 0.5, trailA: 0.2, trailB: 0.15, nodes: 0 }),
  // Stronger blue illumination near the closing CTA, clean surface behind the copy.
  closing: make({ waveGain: 0.78, waveAmp: 0.9, particleAlpha: 0.85, particleDensity: 0.6, haze: 1.25, tint: 0.2, trailA: 0.55, trailB: 0.45, flare: 0.55, flowGlow: 0.5 }),
  default: BASE,
  // ── Pages other than the homepage (lower intensity: content first) ──
  // Article-style pages (services, case studies, hire me): restrained, calm text column.
  page: make({ waveGain: 0.46, waveAmp: 0.62, particleAlpha: 0.55, particleDensity: 0.42, links: 0.18, drift: 0.7, flow: 0.025, flowGlow: 0.25, haze: 0.55, tint: 0.3, trailA: 0.24, trailB: 0.18, nodes: 0.06 }),
  // The opening band of a page (its title area): a little more light and depth.
  pageHero: make({ waveGain: 0.62, waveAmp: 0.8, particleAlpha: 0.7, particleDensity: 0.5, links: 0.25, drift: 0.9, flow: 0.05, flowGlow: 0.45, haze: 0.85, tint: 0.4, trailA: 0.4, trailB: 0.3, nodes: 0.12 }),
  // Tools and legal text: the environment stays present but nearly still behind forms.
  utility: make({ waveGain: 0.3, waveAmp: 0.4, particleAlpha: 0.35, particleDensity: 0.25, links: 0.06, drift: 0.45, flow: 0.012, flowGlow: 0.12, haze: 0.4, tint: 0.2, trailA: 0.12, trailB: 0.1, nodes: 0 }),
}

/** Real homepage section ids (see src/config/links.ts) → atmosphere. */
export const SECTION_ATMOSPHERE: Record<string, AtmosphereKey> = {
  top: 'hero',
  'free-tools': 'tools',
  'how-i-solve-it': 'lab',
  'featured-work': 'cases',
  'intro-video': 'cases',
  pathways: 'default',
  projects: 'projects',
  'sample-works': 'projects',
  works: 'projects',
  'web-studio': 'cases',
  roles: 'services',
  'marketing-analytics': 'services',
  why: 'default',
  process: 'process',
  packages: 'services',
  stack: 'stack',
  about: 'about',
  background: 'about',
  faq: 'faq',
  book: 'closing',
  contact: 'closing',
}

export const ATMOSPHERE_KEYS = Object.keys(BASE) as (keyof Atmosphere)[]

/** Mutable working copy, eased by the render loop. */
export function cloneAtmosphere(a: Atmosphere): Atmosphere {
  return { ...a }
}

/** Exponential ease of every field toward `target` (frame-rate independent). */
export function easeAtmosphere(current: Atmosphere, target: Atmosphere, dt: number, tau: number) {
  const k = tau <= 0 ? 1 : 1 - Math.exp(-dt / tau)
  for (const key of ATMOSPHERE_KEYS) current[key] += (target[key] - current[key]) * k
}

/* ── Active section ── */

let activeSection = 'top'
let activeKey: AtmosphereKey = 'hero'
let pageDefault: AtmosphereKey = 'default'
const sectionListeners = new Set<(id: string) => void>()

const isKey = (k: string | undefined): k is AtmosphereKey => !!k && k in ATMOSPHERES

export const activeSectionStore = {
  get: () => activeSection,
  key: (): AtmosphereKey => activeKey,
  subscribe(l: (id: string) => void) {
    sectionListeners.add(l)
    return () => {
      sectionListeners.delete(l)
    }
  },
}

function setActive(id: string, key: AtmosphereKey) {
  if (id === activeSection && key === activeKey) return
  activeSection = id
  activeKey = key
  sectionListeners.forEach((l) => l(activeSection))
}

/** Atmosphere of one observed element: explicit data-atmos, homepage id map, or the page default. */
const keyOf = (el: HTMLElement): AtmosphereKey => {
  const explicit = el.dataset.atmos
  if (isKey(explicit)) return explicit
  return SECTION_ATMOSPHERE[el.id] ?? pageDefault
}

/**
 * Watches the current page's sections with one IntersectionObserver over a thin
 * band 45 % down the viewport. Only writes when the active section changes.
 *
 * Homepage sections map by id (SECTION_ATMOSPHERE). On other pages a section
 * may name its atmosphere with data-atmos; everything else uses `fallback`
 * (the page profile's default). Call again after every route change.
 */
export function observeSections(fallback: AtmosphereKey = 'default'): () => void {
  pageDefault = fallback
  const main = document.getElementById('main') ?? document.body
  const els = Array.from(main.querySelectorAll<HTMLElement>('section[id], [data-atmos]')).filter((el) => !el.parentElement?.closest('[data-atmos], section[id]'))
  // Start in the first section's state (the page top), so a new page never inherits the last one.
  if (els.length) setActive(els[0].id || 'page', keyOf(els[0]))
  else setActive('page', fallback)
  if (!els.length || typeof IntersectionObserver === 'undefined') return () => {}

  const visible = new Set<HTMLElement>()
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target as HTMLElement)
        else visible.delete(e.target as HTMLElement)
      }
      const first = els.find((el) => visible.has(el))
      // Between sections (or over the footer) keep the last state rather than flicker.
      if (first) setActive(first.id || 'page', keyOf(first))
    },
    { rootMargin: '-45% 0px -54% 0px', threshold: 0 },
  )
  els.forEach((el) => io.observe(el))
  return () => io.disconnect()
}
