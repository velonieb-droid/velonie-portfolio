import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  DynamicDrawUsage,
  LineSegments,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  type Vector3,
  type WebGLRenderer,
} from 'three'
import type { SceneLayer } from './types'
import { clamp, rgb, smoothstep } from './util'

/*
 * One managed particle system for the whole page (moved from the hero's
 * ParticleFieldCanvas). Two populations share the buffers, shader and draw call:
 *
 *  - stage: the approved hero cluster around the founder. Same motion as before
 *           (up-right flow, cursor swirl, links, velocity tails), computed in the
 *           stage's own frame and mapped onto the stage's on-screen rectangle, so it
 *           stays with the hero as the page scrolls.
 *  - field: page-wide motes in three depth layers. They move with the scroll at
 *           different rates (parallax depth), streak at speed, react to the cursor
 *           and fade in the central text column.
 */

const CAM_Z = 10
const FOV = 50
const HALF_H = Math.tan((FOV * Math.PI) / 360) * CAM_Z // world half-height at z = 0
const LINK_DIST = 1.45 // stage frame units (as approved)
const FIELD_LINK_DIST = 1.7
const MAX_LINKS = 360
const SCROLL_PARALLAX = [0.12, 0.3, 0.55] // fraction of content speed per depth layer

const pointsVertex = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uReveal;
  uniform float uStageAlpha;
  uniform float uFieldAlpha;
  uniform float uDensity;
  uniform float uCalm;
  uniform float uHeroMix;
  uniform float uEnergy;
  attribute float aSize;
  attribute float aSeed;
  attribute float aLayer;
  attribute float aMix;
  attribute float aHome; // 0 stage cluster, 1 page field
  attribute float aRank;
  varying float vAlpha;
  varying float vMix;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    vec2 ndc = gl_Position.xy / max(gl_Position.w, 1e-3);
    float twinkle = 0.75 + 0.25 * sin(uTime * (0.6 + aSeed * 1.2) + aSeed * 40.0);
    float appear = smoothstep(aSeed * 0.55, aSeed * 0.55 + 0.45, uReveal);
    float layerAlpha = aLayer < 0.5 ? 0.6 : (aLayer < 1.5 ? 0.95 : 0.7);

    // Field readability: calm text column on the page, clear headline (left) in the hero.
    float dens = 1.0 - smoothstep(uDensity - 0.08, uDensity, aRank);
    float pageMask = mix(1.0, mix(0.22, 1.0, smoothstep(0.3, 0.88, abs(ndc.x))), uCalm);
    float heroMask = smoothstep(-0.55, 0.15, ndc.x) * 0.8;
    float fieldA = uFieldAlpha * dens * mix(pageMask, heroMask, uHeroMix) * (aLayer > 1.5 ? 0.75 : 1.0);

    vAlpha = twinkle * appear * layerAlpha * mix(uStageAlpha, fieldA, aHome) * (0.85 + 0.4 * uEnergy);
    vMix = aMix;
    gl_PointSize = aSize * uPixelRatio * (${CAM_Z.toFixed(1)} / -mv.z);
  }
`

const pointsFragment = /* glsl */ `
  uniform vec3 uElectric;
  uniform vec3 uCyan;
  uniform vec3 uIce;
  varying float vAlpha;
  varying float vMix;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5 || vAlpha < 0.004) discard;
    float core = smoothstep(0.12, 0.0, d);
    float glow = exp(-d * d * 7.0) * smoothstep(0.5, 0.3, d);
    float a = (core * 0.9 + glow * 0.85) * vAlpha;
    vec3 col = mix(uElectric, uCyan, smoothstep(0.0, 0.45, vMix));
    col = mix(col, uIce, smoothstep(0.6, 1.0, vMix) * 0.8 + core * 0.35);
    gl_FragColor = vec4(col * a, a);
  }
`

const linesVertex = /* glsl */ `
  attribute float aAlpha;
  varying float vA;
  void main() {
    vA = aAlpha;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const linesFragment = /* glsl */ `
  uniform vec3 uColor;
  varying float vA;
  void main() { gl_FragColor = vec4(uColor * vA, vA); }
`

interface Particle {
  /** Base position: stage-frame units for the cluster, world units for the field. */
  x: number
  y: number
  z: number
  /** Cursor displacement and its velocity. */
  ox: number
  oy: number
  ovx: number
  ovy: number
  seed: number
  layer: 0 | 1 | 2
  field: boolean
  rank: number
  /** Mapped world position this frame. */
  X: number
  Y: number
  /** Field readability mask this frame (links and tails reuse it). */
  mask: number
}

function lineMesh(maxSegments: number, color: Vector3) {
  const geometry = new BufferGeometry()
  const pos = new BufferAttribute(new Float32Array(maxSegments * 6), 3)
  const alpha = new BufferAttribute(new Float32Array(maxSegments * 2), 1)
  pos.setUsage(DynamicDrawUsage)
  alpha.setUsage(DynamicDrawUsage)
  geometry.setAttribute('position', pos)
  geometry.setAttribute('aAlpha', alpha)
  geometry.setDrawRange(0, 0)
  const material = new ShaderMaterial({
    vertexShader: linesVertex,
    fragmentShader: linesFragment,
    uniforms: { uColor: { value: color } },
    transparent: true,
    premultipliedAlpha: true,
    blending: AdditiveBlending,
    depthTest: false,
    depthWrite: false,
  })
  const mesh = new LineSegments(geometry, material)
  mesh.frustumCulled = false
  return { mesh, geometry, material, pos, alpha }
}

const layerOf = (r: number): Particle['layer'] => (r < 0.6 ? 0 : r < 0.9 ? 1 : 2)
const depthOf = (layer: Particle['layer']) => (layer === 0 ? -5 + Math.random() * 2.5 : layer === 1 ? -2 + Math.random() * 2.5 : 0.8 + Math.random() * 2)

export function createParticleField(renderer: WebGLRenderer, viewportWidth: number): SceneLayer {
  const scene = new Scene()
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 100)
  camera.position.set(0, 0, CAM_Z)

  const stageCount = viewportWidth > 900 ? 160 : viewportWidth > 560 ? 120 : 80
  const fieldCount = viewportWidth > 900 ? 210 : viewportWidth > 560 ? 140 : 90
  const count = stageCount + fieldCount

  let halfW = HALF_H * (16 / 9) // viewport, updated on resize
  let stageHalfW = HALF_H

  const particles: Particle[] = Array.from({ length: count }, (_, i) => {
    const field = i >= stageCount
    const layer = layerOf(Math.random())
    return {
      x: (Math.random() * 2 - 1) * (field ? halfW : stageHalfW),
      y: (Math.random() * 2 - 1) * HALF_H,
      z: depthOf(layer),
      ox: 0,
      oy: 0,
      ovx: 0,
      ovy: 0,
      seed: (i * 0.618034) % 1,
      layer,
      field,
      rank: field ? Math.random() : -1,
      X: 0,
      Y: 0,
      mask: 1,
    }
  })

  const geometry = new BufferGeometry()
  const positions = new BufferAttribute(new Float32Array(count * 3), 3)
  positions.setUsage(DynamicDrawUsage)
  const attr = (fn: (p: Particle) => number) => new BufferAttribute(Float32Array.from(particles, fn), 1)
  geometry.setAttribute('position', positions)
  // Soft glowing motes: far 5–8 px, mid 9–14 px, near bokeh 18–28 px (before depth scaling).
  geometry.setAttribute('aSize', attr((p) => {
    const [lo, hi] = p.layer === 0 ? [5, 8] : p.layer === 1 ? [9, 14] : [18, 28]
    return lo + Math.random() * (hi - lo)
  }))
  geometry.setAttribute('aSeed', attr((p) => p.seed))
  geometry.setAttribute('aLayer', attr((p) => p.layer))
  geometry.setAttribute('aMix', attr(() => Math.random()))
  geometry.setAttribute('aHome', attr((p) => (p.field ? 1 : 0)))
  geometry.setAttribute('aRank', attr((p) => p.rank))

  const uniforms = {
    uTime: { value: 0 },
    uPixelRatio: { value: renderer.getPixelRatio() },
    uReveal: { value: 0 },
    uStageAlpha: { value: 1 },
    uFieldAlpha: { value: 1 },
    uDensity: { value: 0.7 },
    uCalm: { value: 0 },
    uHeroMix: { value: 1 },
    uEnergy: { value: 0 },
    uElectric: { value: rgb(0x086eff) },
    uCyan: { value: rgb(0x00c8ff) },
    uIce: { value: rgb(0x8ceaff) },
  }
  const material = new ShaderMaterial({
    vertexShader: pointsVertex,
    fragmentShader: pointsFragment,
    uniforms,
    transparent: true,
    premultipliedAlpha: true,
    blending: AdditiveBlending,
    depthTest: false,
    depthWrite: false,
  })
  const points = new Points(geometry, material)
  points.frustumCulled = false

  const links = lineMesh(MAX_LINKS, rgb(0x00c8ff))
  const tails = lineMesh(count, rgb(0x8ceaff))
  scene.add(links.mesh, tails.mesh, points)

  const stageLinkable = particles.filter((p) => !p.field && p.layer > 0)
  const fieldLinkable = particles.filter((p) => p.field && p.layer > 0)

  return {
    resize(vw, vh, pixelRatio) {
      camera.aspect = vw / vh
      camera.updateProjectionMatrix()
      halfW = HALF_H * camera.aspect
      uniforms.uPixelRatio.value = pixelRatio
    },

    render(ctx) {
      const { t, dt, atm, settings, vw, vh, scroll } = ctx
      const reveal = ctx.particleReveal
      const m = ctx.heroMix
      const density = clamp(atm.particleDensity * (settings.particleDensity / 0.8))
      uniforms.uTime.value = t
      uniforms.uReveal.value = reveal
      uniforms.uFieldAlpha.value = atm.particleAlpha
      uniforms.uDensity.value = density
      uniforms.uCalm.value = atm.calm
      uniforms.uHeroMix.value = m
      uniforms.uEnergy.value = ctx.energy

      // Stage frame → viewport mapping (uniform scale k, see module notes).
      const st = ctx.stage
      const stageOn = !!st && st.top + st.height > -40 && st.top < vh + 40
      let cx = 0
      let cy = 0
      let k = 1
      if (st && stageOn) {
        cx = ((st.left + st.width / 2) / vw) * 2 - 1
        cy = -(((st.top + st.height / 2) / vh) * 2 - 1)
        k = st.height / vh
        stageHalfW = HALF_H * (st.width / st.height)
      }
      uniforms.uStageAlpha.value = stageOn ? 1 : 0

      // Pointer in viewport NDC, and in the stage frame.
      const ptr = ctx.pointer
      const hasPtr = ptr.active && !ctx.still
      const pnx = ptr.x
      const pny = ptr.y
      const su = st ? (pnx - cx) / (st.width / vw) : 0
      const sv = st ? (pny - cy) / k : 0
      const stagePtr = hasPtr && stageOn && Math.abs(su) < 1.3 && Math.abs(sv) < 1.3

      // Scroll coupling for the field (clamped so anchor jumps do not strobe).
      const scrollOn = settings.scroll && !ctx.still
      const dyPx = scrollOn ? clamp(scroll.delta, -400, 400) * settings.scrollSensitivity : 0
      const vyPx = scrollOn ? scroll.velocity * settings.scrollSensitivity : 0
      const pxToWorld = (2 * HALF_H) / vh

      const arr = positions.array as Float32Array
      const tp = tails.pos.array as Float32Array
      const ta = tails.alpha.array as Float32Array
      let tailCount = 0

      for (let i = 0; i < count; i++) {
        const p = particles[i]
        const s = (CAM_Z - p.z) / CAM_Z
        const speed = (p.layer === 0 ? 0.35 : p.layer === 1 ? 0.6 : 0.9) * (p.field ? atm.drift : 1)
        const vx = (0.1 + Math.sin(p.y * 0.55 + t * 0.22 + p.seed * 6.283) * 0.18) * speed
        const vy = (0.16 + Math.cos(p.x * 0.45 + t * 0.18 + p.seed * 3.1) * 0.12) * speed
        p.x += vx * dt
        p.y += vy * dt

        let scrollVy = 0
        if (p.field) {
          // Content moves up as the page scrolls down; the field follows at its depth's rate.
          const f = SCROLL_PARALLAX[p.layer]
          p.y += dyPx * f * pxToWorld * s
          scrollVy = vyPx * f * pxToWorld * s
          const xr = halfW * 1.12 * s
          const yr = HALF_H * 1.12 * s
          if (p.y > yr) {
            p.y -= 2 * yr
            p.x = (Math.random() * 2 - 1) * xr
          } else if (p.y < -yr) {
            p.y += 2 * yr
            p.x = (Math.random() * 2 - 1) * xr
          }
          if (p.x > xr) p.x = -xr
          else if (p.x < -xr) p.x = xr
        } else {
          const xr = stageHalfW * 1.15 * s
          const yr = HALF_H * 1.1 * s
          if (p.y > yr) {
            p.y = -yr
            p.x = (Math.random() * 2 - 1) * xr
          }
          if (p.x > xr) p.x = -xr
        }

        // Cursor: soft repulsion with a swirl, then spring back (as approved).
        const usePtr = p.field ? hasPtr : stagePtr
        if (usePtr) {
          const px = (p.field ? pnx * halfW : su * stageHalfW) * s
          const py = (p.field ? pny : sv) * HALF_H * s
          const dx = p.x + p.ox - px
          const dy = p.y + p.oy - py
          const d = Math.hypot(dx, dy) || 1e-3
          const R = (p.field ? 1.5 : 1.8) * s
          if (d < R) {
            const f = (1 - d / R) ** 2 * 9 * dt
            p.ovx += (dx / d) * f - (dy / d) * f * 0.55
            p.ovy += (dy / d) * f + (dx / d) * f * 0.55
          }
        }
        if (dt > 0) {
          p.ovx -= p.ox * 2.2 * dt
          p.ovy -= p.oy * 2.2 * dt
          const damp = Math.exp(-dt * 2.6)
          p.ovx *= damp
          p.ovy *= damp
          p.ox += p.ovx * dt
          p.oy += p.ovy * dt
        }

        let X = p.x + p.ox
        let Y = p.y + p.oy
        if (!p.field) {
          if (!stageOn) {
            X = 1e4 // parked off-screen while the hero is scrolled away
            Y = 1e4
          } else {
            X = cx * halfW * s + X * k
            Y = cy * HALF_H * s + Y * k
          }
        } else {
          const nx = Math.abs(X / (halfW * s))
          const pageMask = 1 + (0.22 + 0.78 * smoothstep(0.3, 0.88, nx) - 1) * atm.calm
          const heroMask = smoothstep(-0.55, 0.15, X / (halfW * s)) * 0.8
          p.mask = (pageMask + (heroMask - pageMask) * m) * (1 - smoothstep(density - 0.08, density, p.rank))
        }
        p.X = X
        p.Y = Y
        arr[i * 3] = X
        arr[i * 3 + 1] = Y
        arr[i * 3 + 2] = p.z

        // Tails: cursor-driven (as approved) and scroll-speed streaks for the field.
        const sp = Math.hypot(p.ovx, p.ovy)
        const streak = p.field ? Math.min(1, Math.abs(ctx.vel) * 1.6) : 0
        if (tailCount < count && ((sp > 0.25 && (p.field || stageOn)) || streak > 0.12)) {
          const kk = 0.22
          const sx = (vx + p.ovx) * kk * (p.field ? 1 : k)
          const syRaw = (vy + p.ovy) * kk * (p.field ? 1 : k) + clamp(scrollVy * 0.03, -0.9, 0.9)
          tp.set([X, Y, p.z, X - sx, Y - syRaw, p.z], tailCount * 6)
          const cursorA = Math.min(1, Math.max(0, sp - 0.25) * 0.9) * 0.55
          const a = Math.max(cursorA, streak * 0.4) * reveal * (p.field ? p.mask * atm.particleAlpha : 1)
          ta[tailCount * 2] = a
          ta[tailCount * 2 + 1] = 0
          tailCount++
        }
      }
      positions.needsUpdate = true
      tails.geometry.setDrawRange(0, tailCount * 2)
      tails.pos.needsUpdate = true
      tails.alpha.needsUpdate = true

      // Links: the stage cluster (as approved) and a network among visible field motes.
      const lp = links.pos.array as Float32Array
      const la = links.alpha.array as Float32Array
      let n = 0
      if (stageOn) {
        for (let a = 0; a < stageLinkable.length && n < MAX_LINKS; a++) {
          const A = stageLinkable[a]
          for (let b = a + 1; b < stageLinkable.length && n < MAX_LINKS; b++) {
            const B = stageLinkable[b]
            const d = Math.hypot((A.X - B.X) / k, (A.Y - B.Y) / k, A.z - B.z)
            if (d < LINK_DIST) {
              const alpha = (1 - d / LINK_DIST) ** 2 * 0.42 * reveal
              lp.set([A.X, A.Y, A.z, B.X, B.Y, B.z], n * 6)
              la[n * 2] = alpha
              la[n * 2 + 1] = alpha
              n++
            }
          }
        }
      }
      const fieldLinks = atm.links * atm.particleAlpha * reveal
      if (fieldLinks > 0.01) {
        for (let a = 0; a < fieldLinkable.length && n < MAX_LINKS; a++) {
          const A = fieldLinkable[a]
          if (A.mask < 0.05) continue
          for (let b = a + 1; b < fieldLinkable.length && n < MAX_LINKS; b++) {
            const B = fieldLinkable[b]
            if (B.mask < 0.05) continue
            const d = Math.hypot(A.X - B.X, A.Y - B.Y, A.z - B.z)
            if (d < FIELD_LINK_DIST) {
              const alpha = (1 - d / FIELD_LINK_DIST) ** 2 * 0.42 * fieldLinks * Math.min(A.mask, B.mask)
              lp.set([A.X, A.Y, A.z, B.X, B.Y, B.z], n * 6)
              la[n * 2] = alpha
              la[n * 2 + 1] = alpha
              n++
            }
          }
        }
      }
      links.geometry.setDrawRange(0, n * 2)
      links.pos.needsUpdate = true
      links.alpha.needsUpdate = true

      renderer.render(scene, camera)
    },

    dispose() {
      geometry.dispose()
      material.dispose()
      for (const l of [links, tails]) {
        l.geometry.dispose()
        l.material.dispose()
      }
    },
  }
}
