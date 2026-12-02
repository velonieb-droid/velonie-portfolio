/**
 * VAB intro timeline: pure functions of time (seconds), no Three.js and no DOM,
 * so the choreography can be unit-tested (tests/vab-intro.test.mjs).
 *
 *   0.0–0.4  Scene 01  activation: navy, particles, energy wave, centre light
 *   0.4–1.6  Scene 02  magnetic arrival: V from the left, A from above, B from the right
 *   1.6–2.2  Scene 03  magnetic assembly: accelerate, contact, small overshoot, settle exactly
 *   2.2–2.8  Scene 04  brand activation: reflections, light sweep, edge light, energy trace, flare
 *   2.8–3.3  Scene 05  final reveal: front-facing, energy dissipates, hand-off to the hero
 *
 * Letter poses are OFFSETS from the letter's exact place in the official SVG.
 * Every offset is exactly zero from SETTLED onwards, so the assembled logo is the SVG.
 */

export type LetterId = 'v' | 'a' | 'b'

/** Position (SVG units, y up) and rotation (radians) relative to the final pose. */
export interface Pose {
  x: number
  y: number
  z: number
  rx: number
  ry: number
  rz: number
}

export const ZERO_POSE: Pose = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0 }

export const INTRO_TIMING = {
  arrival: { v: 0.4, a: 0.5, b: 0.6 } as Record<LetterId, number>,
  /** End of the arrival glide; the magnetic pull starts here. */
  hover: 1.6,
  /** Moment each letter makes magnetic contact with its place (V, then A, then B). */
  contact: { v: 1.84, a: 1.88, b: 1.92 } as Record<LetterId, number>,
  /** All letter offsets are exactly zero from here. */
  settled: 2.2,
  /** The assembly energy pulse (last contact). */
  pulse: 1.92,
  /** Brand activation. */
  sweep: [2.24, 2.76] as const,
  trace: [2.2, 2.86] as const,
  flarePeak: 2.5,
  /** Final reveal. */
  frontFacing: [2.8, 2.98] as const,
  svgSwap: [2.95, 3.08] as const,
  fadeOut: [3.0, 3.3] as const,
  end: 3.3,
} as const

/** Fraction of the start offset still left when the arrival glide ends (position, rotation). */
const HOVER_POS = 0.1
const HOVER_ROT = 0.26
/** Overshoot past the final place at contact, in SVG units and radians. */
const OVERSHOOT_POS = 9
const OVERSHOOT_ROT = 0.018

export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x)
/** 0→1 between a and b, smoothstep. */
export const ramp = (t: number, a: number, b: number) => {
  const x = clamp01((t - a) / (b - a))
  return x * x * (3 - 2 * x)
}
const easeOutCubic = (x: number) => 1 - (1 - x) ** 3
const easeInOutSine = (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(x))
/** Smooth bell: 0 outside [a, b], 1 at the centre. */
const bell = (t: number, a: number, b: number) => (t <= a || t >= b ? 0 : Math.sin((Math.PI * (t - a)) / (b - a)) ** 2)

/**
 * How much of the start offset remains (1 = at the start pose, 0 = exactly in place,
 * negative = past the place, i.e. the overshoot) for position (`hover = HOVER_POS`)
 * or rotation (`hover = HOVER_ROT`).
 */
function remaining(t: number, letter: LetterId, hover: number): number {
  const t0 = INTRO_TIMING.arrival[letter]
  const tc = INTRO_TIMING.contact[letter]
  const th = INTRO_TIMING.hover
  if (t <= t0) return 1
  if (t < th) return 1 - (1 - hover) * easeOutCubic((t - t0) / (th - t0)) // decelerating glide
  if (t < tc) {
    const s = (t - th) / (tc - th)
    return hover * (1 - s * s) // magnetic pull: accelerates into contact
  }
  return 0
}

/** Damped overshoot after contact: 0 at contact, peaks past the place, settles to exactly 0. */
function overshoot(t: number, letter: LetterId): number {
  const tc = INTRO_TIMING.contact[letter]
  const { settled } = INTRO_TIMING
  if (t <= tc || t >= settled) return 0
  const tau = t - tc
  const span = settled - tc
  const osc = Math.sin((2 * Math.PI * tau) / 0.22) * Math.exp(-tau * 9)
  return osc * (1 - ramp(tau, span * 0.55, span))
}

/** Letter pose (offset from its final place) at time t. */
export function letterPose(t: number, letter: LetterId, start: Pose): Pose {
  const fp = remaining(t, letter, HOVER_POS)
  const fr = remaining(t, letter, HOVER_ROT)
  const o = overshoot(t, letter)
  const len = Math.hypot(start.x, start.y, start.z) || 1
  const rlen = Math.hypot(start.rx, start.ry, start.rz) || 1
  // Past the place along the arrival direction (−start), then back.
  return {
    x: start.x * fp - (start.x / len) * OVERSHOOT_POS * o,
    y: start.y * fp - (start.y / len) * OVERSHOOT_POS * o,
    z: start.z * fp - (start.z / len) * OVERSHOOT_POS * o,
    rx: start.rx * fr - (start.rx / rlen) * OVERSHOOT_ROT * o,
    ry: start.ry * fr - (start.ry / rlen) * OVERSHOOT_ROT * o,
    rz: start.rz * fr - (start.rz / rlen) * OVERSHOOT_ROT * o,
  }
}

/** Whole-logo framing: a gentle 3D tilt during the reveal that returns to exactly front-facing. */
export function logoFrame(t: number) {
  const [f0, f1] = INTRO_TIMING.frontFacing
  const front = 1 - easeInOutSine((t - f0) / (f1 - f0)) // 1 → 0 during the final reveal
  const drift = ramp(t, 0.4, 2.8) // slow turn while the letters assemble
  return {
    rx: (-0.07 + 0.025 * drift) * front,
    ry: (0.2 - 0.09 * drift) * front,
    /** Uniform push-in (preserves proportions); exactly 1 once front-facing. */
    scale: 1 - 0.045 * front,
    /** Extrusion depth: collapses to a flat face for the hand-off (no perspective slivers). */
    depth: 0.03 + 0.97 * front,
  }
}

/** Every effect level at time t (0–1 unless noted). */
export function effects(t: number) {
  const T = INTRO_TIMING
  const sinceLast = t - T.pulse
  const pulse = sinceLast < 0 ? 0 : clamp01(sinceLast / 0.75)
  const fade = 1 - ramp(t, 2.8, 3.15) // energy dissipates in the final reveal
  const [s0, s1] = T.sweep
  const [r0, r1] = T.trace
  const [w0, w1] = T.svgSwap
  const [o0, o1] = T.fadeOut
  return {
    particles: ramp(t, 0.05, 0.55) * (1 - ramp(t, 2.85, 3.25)),
    /** Particle field scale: drawn in (magnetic) until contact, then released outward. */
    particleSpread: 1 - 0.14 * ramp(t, 0.4, T.pulse) + 0.4 * ramp(t, T.pulse, 3.3),
    wave: ramp(t, 0.08, 0.5) * (1 - ramp(t, 2.6, 3.1)),
    centreLight: (0.5 * ramp(t, 0.12, 0.45) + 0.45 * Math.exp(-Math.max(0, sinceLast) * 5) * (sinceLast >= 0 ? 1 : 0)) * fade,
    /** Assembly pulse ring: radius progress 0→1 and its strength. */
    pulseProgress: pulse,
    pulseStrength: sinceLast < 0 ? 0 : (1 - pulse) ** 2.4 * 0.6,
    /** Front faces: 1 = exact brand colour, lower = more lit/reflective. */
    frontFlat: 0.74 - 0.22 * bell(t, 2.15, 2.95) + 0.26 * ramp(t, 2.8, 2.98),
    /** Sides and bevels take the face colour for the hand-off (front view = official artwork). */
    sideFace: ramp(t, INTRO_TIMING.frontFacing[0], INTRO_TIMING.frontFacing[1]),
    /** Metallic sides and bevels: reflection strength. */
    metal: 0.55 + 0.75 * ramp(t, 2.2, 2.45) - 0.35 * ramp(t, 2.6, 2.95),
    /** Edge light on bevels/sides (electric blue). */
    edge: 0.5 * Math.exp(-Math.max(0, sinceLast) * 6) * (sinceLast >= 0 ? 1 : 0) + 0.32 * bell(t, 2.22, 2.9),
    /** Light sweep across the front faces: position −1 (left) → 1 (right) and strength. */
    sweepPos: -1.15 + 2.3 * easeInOutSine((t - s0) / (s1 - s0)),
    sweepAmp: 0.55 * bell(t, s0, s1),
    /** Energy trace around the letter outlines: head position 0→1 and strength. */
    traceHead: easeInOutSine((t - r0) / (r1 - r0)),
    traceAmp: 0.95 * ramp(t, r0, r0 + 0.1) * (1 - ramp(t, r1 - 0.2, r1 + 0.04)),
    /** Brief, restrained lens flare. */
    flare: 0.55 * bell(t, T.flarePeak - 0.2, T.flarePeak + 0.24),
    /** Static official SVG over the 3D logo (exact final artwork). */
    svg: ramp(t, w0, w1),
    /** Intro layer opacity (1 → 0 reveals the hero). */
    overlay: 1 - ramp(t, o0, o1),
  }
}

export type EffectLevels = ReturnType<typeof effects>

/**
 * Start offsets for each letter, from the visible extent of the view so the letters
 * begin just outside the frame at any aspect ratio.
 *
 * @param halfW visible half-width (SVG units) at depth 0
 * @param halfH visible half-height (SVG units) at depth 0
 * @param camDist camera distance (SVG units) to depth 0
 * @param final  each letter's final centre relative to the logo centre (y up)
 */
export function startPoses(halfW: number, halfH: number, camDist: number, final: Record<LetterId, { x: number; y: number }>): Record<LetterId, Pose> {
  // Visible half extent grows with distance: at depth z (negative = further away) it is × (d − z) / d.
  const grow = (z: number) => (camDist - z) / camDist
  const zV = -520
  const zA = -300
  const zB = -400
  return {
    // V: from the left, slightly behind the logo plane, turned away; rotates toward the viewer.
    v: { x: -(halfW * grow(zV) + 430) - final.v.x, y: 30, z: zV, rx: 0.06, ry: 0.78, rz: -0.07 },
    // A: from above with a forward depth move; its two paths travel as one letter.
    a: { x: -20, y: halfH * grow(zA) + 340 - final.a.y, z: zA, rx: -0.6, ry: 0.1, rz: 0.03 },
    // B: from the right with a rotational offset.
    b: { x: halfW * grow(zB) + 430 - final.b.x, y: -24, z: zB, rx: 0.1, ry: -0.62, rz: 0.2 },
  }
}
