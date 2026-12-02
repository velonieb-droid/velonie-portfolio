import { BufferAttribute, BufferGeometry, Color, ExtrudeGeometry, Shape, Vector2 } from 'three'
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js'
import type { LetterId } from './VABLogoAnimation'

/*
 * Official VAB symbol → independent 3D letters.
 *
 * The SVG master (assets/vab-cinematic-hero/brand/vab-logo/vab-symbol.svg) is parsed
 * with THREE.SVGLoader. Nothing is redrawn: every outline point comes from the SVG's
 * own paths (straight edges stay single segments, the B's Béziers are sampled finely).
 *
 * Coordinates: 1 unit = 1 SVG unit. Each letter's geometry is centred on its measured
 * pivot (the group's data-pivot) with y flipped to Three.js's y-up, so a letter can
 * move and rotate on its own and returns to the SVG arrangement at offset zero.
 * The front face lies on z = 0; the extrusion goes back into −z.
 */

/** Points per cubic Bézier segment of the B (14 segments → 336 outline points). */
const CURVE_DIVISIONS = 24

export const EXTRUDE = {
  depth: 62,
  bevelThickness: 6,
  /** The bevel grows outward by bevelSize, so the shape is inset by the same amount:
   *  the widest outline (the silhouette seen from the front) is exactly the SVG outline. */
  bevelSize: 3,
  bevelSegments: 3,
} as const

export interface ParsedGradient {
  y1: number
  y2: number
  stops: { offset: number; color: string }[]
}

export interface LetterPart {
  id: string
  geometry: ExtrudeGeometry
  /** Closed outline (front plane) with a 0–1 arc-length attribute `aProgress`, for the energy trace. */
  outline: BufferGeometry
  /** Flat fill colour (working colour space), used when there is no gradient. */
  color: Color
  /** Vertical gradient in SVG user space, or null. */
  gradient: ParsedGradient | null
}

export interface LetterData {
  id: LetterId
  /** Measured pivot in SVG coordinates (from data-pivot). */
  pivot: { x: number; y: number }
  /** Pivot relative to the logo centre, y up: the letter's final position. */
  final: { x: number; y: number }
  parts: LetterPart[]
}

export interface LogoData {
  letters: Record<LetterId, LetterData>
  /** Bounds of all outlines in SVG coordinates. */
  bounds: { minX: number; minY: number; maxX: number; maxY: number }
  /** Centre of the bounds (SVG coordinates): the logo's origin in the scene. */
  centre: { x: number; y: number }
  /** SVG viewBox size. */
  viewBox: { width: number; height: number }
}

const LETTER_IDS: Record<string, LetterId> = { 'logo-v': 'v', 'logo-a': 'a', 'logo-b': 'b' }

function outlineGeometry(points: Vector2[]): BufferGeometry {
  const n = points.length
  const pos = new Float32Array((n + 1) * 3)
  const prog = new Float32Array(n + 1)
  let total = 0
  const cum = [0]
  for (let i = 1; i <= n; i++) {
    total += points[i % n].distanceTo(points[i - 1])
    cum.push(total)
  }
  for (let i = 0; i <= n; i++) {
    const p = points[i % n]
    pos.set([p.x, p.y, 0.6], i * 3) // just in front of the face, on the silhouette
    prog[i] = cum[i] / total
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(pos, 3))
  g.setAttribute('aProgress', new BufferAttribute(prog, 1))
  return g
}

/** Parses the official SVG text into three independent letters. Throws if the structure is not the verified one. */
export function buildLogoGeometry(svgText: string): LogoData {
  const data = new SVGLoader().parse(svgText)
  const svg = data.xml as unknown as Element
  const vb = (svg.getAttribute('viewBox') ?? '0 0 1774 887').split(/[\s,]+/).map(Number)

  const raw: Partial<Record<LetterId, { pivot: { x: number; y: number }; paths: typeof data.paths }>> = {}
  const bounds = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity }

  for (const path of data.paths) {
    const node = path.userData?.node as Element | undefined
    const group = node?.parentElement
    const letter = group ? LETTER_IDS[group.id] : undefined
    if (!letter || !group) throw new Error(`VAB SVG: path ${node?.id ?? '?'} is outside the letter groups`)
    const [px, py] = (group.getAttribute('data-pivot') ?? '').split(/[\s,]+/).map(Number)
    if (!Number.isFinite(px) || !Number.isFinite(py)) throw new Error(`VAB SVG: ${group.id} has no data-pivot`)
    ;(raw[letter] ??= { pivot: { x: px, y: py }, paths: [] }).paths.push(path)
    for (const sp of path.subPaths) {
      for (const p of sp.getPoints(CURVE_DIVISIONS)) {
        bounds.minX = Math.min(bounds.minX, p.x)
        bounds.maxX = Math.max(bounds.maxX, p.x)
        bounds.minY = Math.min(bounds.minY, p.y)
        bounds.maxY = Math.max(bounds.maxY, p.y)
      }
    }
  }
  if (!raw.v || !raw.a || !raw.b) throw new Error('VAB SVG: expected groups logo-v, logo-a and logo-b')

  const centre = { x: (bounds.minX + bounds.maxX) / 2, y: (bounds.minY + bounds.maxY) / 2 }
  const letters = {} as Record<LetterId, LetterData>

  for (const id of ['v', 'a', 'b'] as const) {
    const { pivot, paths } = raw[id]!
    const parts: LetterPart[] = paths.map((path) => {
      if (path.subPaths.length !== 1) throw new Error('VAB SVG: each path must be one closed outline')
      // SVG (y down) → letter-local (centred on the pivot, y up). Lines stay single segments.
      const pts = path.subPaths[0].getPoints(CURVE_DIVISIONS).map((p) => new Vector2(p.x - pivot.x, -(p.y - pivot.y)))
      if (pts.length > 2 && pts[0].distanceTo(pts[pts.length - 1]) < 1e-6) pts.pop()

      const geometry = new ExtrudeGeometry(new Shape(pts), {
        depth: EXTRUDE.depth,
        bevelEnabled: true,
        bevelThickness: EXTRUDE.bevelThickness,
        bevelSize: EXTRUDE.bevelSize,
        bevelOffset: -EXTRUDE.bevelSize,
        bevelSegments: EXTRUDE.bevelSegments,
        steps: 1,
      })
      // Front cap on z = 0 (ExtrudeGeometry builds from −bevelThickness to depth + bevelThickness).
      geometry.translate(0, 0, -(EXTRUDE.depth + EXTRUDE.bevelThickness))
      geometry.computeBoundingSphere()

      const style = path.userData?.style as { fill?: string } | undefined
      const ref = /url\(\s*#([^)\s]+)\s*\)/.exec(style?.fill ?? '')?.[1]
      const g = ref ? (path.userData?.gradients as Record<string, { type: string; y1: number; y2: number; stops: { offset: number; color: string }[] }> | undefined)?.[ref] : undefined
      const gradient = g && g.type === 'linearGradient' ? { y1: g.y1, y2: g.y2, stops: g.stops.map((s) => ({ offset: s.offset, color: s.color })) } : null

      return { id: (path.userData?.node as Element | undefined)?.id ?? id, geometry, outline: outlineGeometry(pts), color: path.color.clone(), gradient }
    })
    letters[id] = { id, pivot, final: { x: pivot.x - centre.x, y: -(pivot.y - centre.y) }, parts }
  }

  return { letters, bounds, centre, viewBox: { width: vb[2] || 1774, height: vb[3] || 887 } }
}

export function disposeLogoGeometry(logo: LogoData) {
  for (const l of Object.values(logo.letters)) {
    for (const p of l.parts) {
      p.geometry.dispose()
      p.outline.dispose()
    }
  }
}
