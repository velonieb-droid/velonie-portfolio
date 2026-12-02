import { AdditiveBlending, CanvasTexture, ClampToEdgeWrapping, Color, LinearFilter, ShaderMaterial, SRGBColorSpace, Vector2, Vector3, type Texture } from 'three'
import type { ParsedGradient } from './VABLogoGeometry'

/*
 * Materials for the VAB intro: compact custom shaders (fast to compile, no environment
 * prefiltering pass), so the intro is ready quickly even where shader compilation is slow.
 *
 * Front faces keep the official colours: the SVG's own gradient stops (A) and #FDFDFD
 * (V, B), sampled by height exactly like the SVG's userSpaceOnUse gradient. During the
 * motion they are lit (soft key light and studio reflections); `uFlat` = 1 returns them to
 * the exact brand colour (no tone mapping anywhere).
 * Sides and bevels are metal (brushed silver for V and B, deep cobalt for A) reflecting a
 * procedural studio in the brand blues; `uFaceMix` = 1 gives them the face colour for the
 * hand-off, so the front view is the official artwork edge to edge.
 */

/** Brand palette (sRGB hex). */
export const PALETTE = {
  navy: '#050B18',
  darkBlue: '#0024B0',
  electric: '#007DFD',
  bright: '#00A8FC',
  white: '#FDFDFD',
  cyan: '#00D9FF',
} as const

/* ── Fills (shared by fronts and sides) ──────────────────────── */

/** The SVG gradient as a 256 × 1 texture (the SVG's own stops and offsets). */
export function gradientTexture(g: ParsedGradient): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 1
  const ctx = canvas.getContext('2d')!
  const lg = ctx.createLinearGradient(0, 0, 256, 0)
  for (const s of g.stops) lg.addColorStop(Math.min(1, Math.max(0, s.offset)), s.color)
  ctx.fillStyle = lg
  ctx.fillRect(0, 0, 256, 1)
  return fillTexture(canvas)
}

/** A flat fill as a 1 × 1 texture, so flat and gradient letters share one shader program. */
export function flatTexture(css: string): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 1
  canvas.height = 1
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = css
  ctx.fillRect(0, 0, 1, 1)
  return fillTexture(canvas)
}

function fillTexture(canvas: HTMLCanvasElement) {
  const tex = new CanvasTexture(canvas)
  tex.colorSpace = SRGBColorSpace
  tex.generateMipmaps = false
  tex.minFilter = LinearFilter
  tex.magFilter = LinearFilter
  tex.wrapS = ClampToEdgeWrapping
  tex.wrapT = ClampToEdgeWrapping
  return tex
}

/**
 * Maps a letter-local y (y up, origin at the letter pivot) to the gradient coordinate:
 * t = (pivotY − y − y1) / (y2 − y1) in SVG user space. A flat fill is sampled at its centre.
 */
export function fillLookup(g: ParsedGradient | null, pivotY: number): Vector2 {
  if (!g) return new Vector2(0, 0.5)
  const k = 1 / (g.y2 - g.y1)
  return new Vector2(-k, (pivotY - g.y1) * k)
}

/* ── Shared GLSL ─────────────────────────────────────────────── */

const SURFACE_VERTEX = /* glsl */ `
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec2 vLocal;
void main() {
  vLocal = position.xy;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  vWorldNormal = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`

// Linear-light studio, evaluated per pixel: deep navy floor, electric-blue horizon, cool sky,
// a white key softbox upper left, a cyan rim right, a low blue fill and a long top strip light.
// The soft parameter widens the highlights (rougher surface).
const STUDIO = /* glsl */ `
uniform sampler2D uFill;
uniform vec2 uFillK;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec2 vLocal;
float vabBox(vec3 d, vec3 c, float a, float b) { return smoothstep(a, b, dot(d, normalize(c))); }
vec3 vabStudio(vec3 d, float soft) {
  float y = d.y;
  vec3 col = mix(vec3(0.002, 0.004, 0.012), vec3(0.006, 0.03, 0.11), smoothstep(-0.7, 0.02, y));
  col = mix(col, vec3(0.05, 0.08, 0.16), smoothstep(0.02, 0.85, y));
  col += vec3(0.0, 0.22, 1.0) * 0.75 * exp(-pow(y / (0.07 + soft), 2.0));
  col += vec3(1.0) * 4.0 * vabBox(d, vec3(-0.55, 0.55, 0.62), 0.93 - soft, 0.985);
  col += vec3(0.35, 0.85, 1.0) * 2.6 * vabBox(d, vec3(0.85, 0.22, 0.32), 0.9 - soft, 0.975);
  col += vec3(0.05, 0.3, 1.0) * 1.8 * vabBox(d, vec3(-0.6, -0.35, 0.55), 0.88 - soft, 0.97);
  col += vec3(0.85, 0.93, 1.0) * 1.8 * (1.0 - smoothstep(0.0, 0.035 + soft * 0.5, abs(y - 0.6))) * smoothstep(-0.2, 0.5, d.z);
  return col;
}
vec3 vabFill() { return texture2D(uFill, vec2(clamp(uFillK.x * vLocal.y + uFillK.y, 0.0, 1.0), 0.5)).rgb; }
`

/* ── Front faces ─────────────────────────────────────────────── */

/** Uniforms shared by every front face (driven by the timeline). */
export function createFrontUniforms() {
  return {
    uFlat: { value: 0.74 },
    uSweepX: { value: -9999 },
    uSweepAmp: { value: 0 },
    uSweepWidth: { value: 120 },
    uSweepColor: { value: new Color(PALETTE.cyan).lerp(new Color('#ffffff'), 0.45) },
  }
}
export type FrontUniforms = ReturnType<typeof createFrontUniforms>

/** Front face: the official fill, softly lit with studio reflections; `uFlat` = 1 is the exact fill. */
export function createFrontMaterial(fill: Texture, lookup: Vector2, shared: FrontUniforms): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: { ...shared, uFill: { value: fill }, uFillK: { value: lookup } },
    vertexShader: SURFACE_VERTEX,
    fragmentShader: /* glsl */ `
      ${STUDIO}
      uniform float uFlat; uniform float uSweepX; uniform float uSweepAmp; uniform float uSweepWidth; uniform vec3 uSweepColor;
      void main() {
        vec3 base = vabFill();
        vec3 N = normalize(vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);
        float diff = max(dot(N, normalize(vec3(-0.45, 0.55, 0.7))), 0.0);
        float fres = 0.04 + 0.96 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
        vec3 lit = base * (0.62 + 0.38 * diff) + vabStudio(reflect(-V, N), 0.1) * fres * 0.8;
        vec3 col = mix(lit, base, uFlat);
        float s = (vWorldPos.x + vWorldPos.y * 0.42 - uSweepX) / uSweepWidth;
        col += uSweepColor * uSweepAmp * exp(-s * s);
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
  })
}

/* ── Sides and bevels ────────────────────────────────────────── */

/** Shared by every side material: 0 = metal, 1 = the letter's official face colour. */
export function createSideUniforms() {
  return { uFaceMix: { value: 0 } }
}
export type SideUniforms = ReturnType<typeof createSideUniforms>

const METALS = {
  silver: { color: '#cfd8e6', soft: 0.07, edge: PALETTE.electric },
  cobalt: { color: '#1a43cf', soft: 0.09, edge: PALETTE.bright },
} as const

/**
 * Metal sides and bevels. Seen from the front, the bevel is a thin ring inside the
 * silhouette, so for the final reveal `uFaceMix` blends it to the letter's own fill: the
 * settled logo is the official artwork edge to edge.
 */
export function createSideMaterial(kind: keyof typeof METALS, fill: Texture, lookup: Vector2, shared: SideUniforms): ShaderMaterial {
  const metal = METALS[kind]
  const m = new ShaderMaterial({
    uniforms: {
      ...shared,
      uFill: { value: fill },
      uFillK: { value: lookup },
      uMetal: { value: new Color(metal.color) },
      uSoft: { value: metal.soft },
      uEnv: { value: 0.55 },
      uEdgeColor: { value: new Color(metal.edge) },
      uEdge: { value: 0 },
    },
    vertexShader: SURFACE_VERTEX,
    fragmentShader: /* glsl */ `
      ${STUDIO}
      uniform float uFaceMix; uniform vec3 uMetal; uniform float uSoft; uniform float uEnv; uniform vec3 uEdgeColor; uniform float uEdge;
      void main() {
        vec3 N = normalize(vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 col = uMetal * (vabStudio(reflect(-V, N), uSoft) * uEnv + 0.045) + uEdgeColor * uEdge;
        col = mix(col, vabFill(), uFaceMix);
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
  })
  m.name = kind
  return m
}

/* ── Energy: trace, particles, backdrop, flare ───────────────── */

/** Comet of light running once around each outline (additive, on the silhouette). */
export function createTraceMaterial(phase: number) {
  return new ShaderMaterial({
    uniforms: { uHead: { value: 0 }, uAmp: { value: 0 }, uPhase: { value: phase }, uColor: { value: new Color(PALETTE.cyan) } },
    vertexShader: /* glsl */ `
      attribute float aProgress;
      varying float vP;
      void main() { vP = aProgress; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uHead; uniform float uAmp; uniform float uPhase; uniform vec3 uColor;
      varying float vP;
      void main() {
        float behind = fract(uHead + uPhase - vP);
        float a = (exp(-behind * 9.0) + 0.12 * exp(-behind * 2.0)) * uAmp;
        gl_FragColor = vec4(uColor, a);
        #include <colorspace_fragment>
      }`,
    transparent: true,
    blending: AdditiveBlending,
    depthWrite: false,
  })
}

export function createParticleMaterial() {
  return new ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uAlpha: { value: 0 }, uSpread: { value: 1 }, uProj: { value: 1000 } },
    vertexShader: /* glsl */ `
      attribute vec4 aSeed; // size, phase, speed, hue
      uniform float uTime; uniform float uSpread; uniform float uProj;
      varying float vHue; varying float vTwinkle;
      void main() {
        vec3 p = position * uSpread;
        p += vec3(sin(uTime * aSeed.z + aSeed.y) * 22.0, cos(uTime * aSeed.z * 0.8 + aSeed.y * 1.7) * 16.0, 0.0);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = max(1.0, aSeed.x * uProj / -mv.z);
        vHue = aSeed.w;
        vTwinkle = 0.65 + 0.35 * sin(uTime * (1.5 + aSeed.z) + aSeed.y * 3.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform float uAlpha;
      varying float vHue; varying float vTwinkle;
      void main() {
        float r = length(gl_PointCoord - 0.5);
        float a = pow(smoothstep(0.5, 0.0, r), 1.7) * uAlpha * vTwinkle;
        vec3 c = mix(vec3(0.0, 0.2, 0.98), vec3(0.0, 0.69, 1.0), vHue);
        c = mix(c, vec3(1.0), step(0.9, vHue) * 0.6);
        gl_FragColor = vec4(c, a);
        #include <colorspace_fragment>
      }`,
    transparent: true,
    blending: AdditiveBlending,
    depthWrite: false,
  })
}

/** Screen-space uniforms shared by the backdrop and flare passes (logo-space coordinates). */
export function createScreenUniforms() {
  return {
    uDpr: { value: 1 },
    /** Logo centre in CSS px, origin bottom-left. */
    uCentre: { value: new Vector2() },
    /** CSS px per SVG unit. */
    uPpu: { value: 1 },
    uRes: { value: new Vector2(1, 1) },
    uTime: { value: 0 },
  }
}
export type ScreenUniforms = ReturnType<typeof createScreenUniforms>

const SCREEN_VERTEX = /* glsl */ `void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }`
const SCREEN_COMMON = /* glsl */ `
uniform float uDpr; uniform vec2 uCentre; uniform float uPpu; uniform vec2 uRes; uniform float uTime;
vec2 logoSpace() { return (gl_FragCoord.xy / uDpr - uCentre) / uPpu; }
`

/** Navy backdrop with the centre light, the energy wave and the assembly pulse. */
export function createBackdropMaterial(screen: ScreenUniforms) {
  const navy = new Color(PALETTE.navy)
  return new ShaderMaterial({
    uniforms: {
      ...screen,
      uNavy: { value: new Vector3(navy.r, navy.g, navy.b) },
      uLight: { value: 0 },
      uWave: { value: 0 },
      uPulse: { value: 0 },
      uPulseAmp: { value: 0 },
    },
    vertexShader: SCREEN_VERTEX,
    fragmentShader: /* glsl */ `
      ${SCREEN_COMMON}
      uniform vec3 uNavy; uniform float uLight; uniform float uWave; uniform float uPulse; uniform float uPulseAmp;
      void main() {
        vec2 p = logoSpace();
        vec2 uv = gl_FragCoord.xy / (uRes * uDpr);
        vec3 col = uNavy;
        // centre light (elliptical, follows the logo's 2.7 : 1 shape)
        vec2 q = p * vec2(0.5, 1.0);
        col += vec3(0.0, 0.09, 0.42) * uLight * exp(-dot(q, q) / (2.0 * 330.0 * 330.0));
        col += vec3(0.0, 0.3, 0.7) * uLight * 0.35 * exp(-dot(q, q) / (2.0 * 120.0 * 120.0));
        // energy wave: two soft flowing lines below the logo
        float mask = exp(-pow(p.x / 1700.0, 2.0));
        float y1 = -360.0 + 52.0 * sin(p.x * 0.0021 + uTime * 1.25) + 20.0 * sin(p.x * 0.0057 - uTime * 0.9);
        float y2 = -410.0 + 40.0 * sin(p.x * 0.0018 - uTime * 1.05 + 1.7) + 16.0 * sin(p.x * 0.0049 + uTime * 0.7);
        float d1 = abs(p.y - y1), d2 = abs(p.y - y2);
        float w = (exp(-d1 / 5.0) * 0.5 + exp(-d1 / 60.0) * 0.18) + (exp(-d2 / 4.0) * 0.3 + exp(-d2 / 50.0) * 0.1);
        col += vec3(0.0, 0.42, 1.0) * w * mask * uWave * 0.55;
        // assembly pulse: one elliptical ring expanding from the logo
        float r = length(p * vec2(0.42, 1.0));
        float rp = 140.0 + uPulse * 900.0;
        float ring = exp(-pow((r - rp) / (16.0 + uPulse * 46.0), 2.0)) * uPulseAmp;
        col += vec3(0.0, 0.3, 1.0) * ring * 0.42 + vec3(0.0, 0.5, 0.7) * ring * ring * 0.16;
        // gentle vignette
        col *= 1.0 - 0.45 * smoothstep(0.35, 1.05, length((uv - 0.5) * vec2(1.25, 1.0)));
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
    depthTest: false,
    depthWrite: false,
  })
}

/** Brief anamorphic flare that rides the light sweep across the top of the logo. */
export function createFlareMaterial(screen: ScreenUniforms) {
  return new ShaderMaterial({
    uniforms: { ...screen, uFlare: { value: 0 }, uFlarePos: { value: new Vector2() } },
    vertexShader: SCREEN_VERTEX,
    fragmentShader: /* glsl */ `
      ${SCREEN_COMMON}
      uniform float uFlare; uniform vec2 uFlarePos;
      void main() {
        if (uFlare <= 0.0) discard;
        vec2 d = logoSpace() - uFlarePos;
        float streak = exp(-abs(d.y) / 3.5) * exp(-abs(d.x) / 520.0);
        float core = exp(-dot(d, d) / (2.0 * 26.0 * 26.0));
        float halo = exp(-pow((length(d) - 95.0) / 10.0, 2.0)) * 0.12;
        vec3 c = vec3(0.35, 0.8, 1.0) * streak * 0.7 + vec3(0.8, 0.95, 1.0) * core * 0.9 + vec3(0.0, 0.5, 1.0) * halo;
        c *= uFlare;
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
    transparent: true,
    blending: AdditiveBlending,
    depthTest: false,
    depthWrite: false,
  })
}
