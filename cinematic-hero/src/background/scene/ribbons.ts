import { AdditiveBlending, Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, type Texture, type WebGLRenderer } from 'three'
import { heroAssets } from '../../assets/heroAssets'
import type { FrameContext, SceneLayer } from './types'
import { textureFromPage } from './util'

/*
 * Page-level energy ribbons and a margin lens flare, reusing the approved
 * energy-trail-a / energy-trail-b / lens-flare artwork as textures (taken from
 * the hero's already-decoded <img> elements). They are drawn in screen space,
 * bend with scroll speed, carry a travelling glint, and fade in the central text
 * column. Inside the hero they are invisible: the hero keeps its own approved
 * DOM ribbons and flare, so the composition there is unchanged.
 */

const vertexShader = /* glsl */ `
  uniform vec2 uCenter;  // NDC
  uniform vec2 uSize;    // NDC
  uniform float uAngle;
  uniform float uBend;
  uniform float uPhase;
  uniform float uAspect; // viewport width / height
  varying vec2 vUv;
  varying vec2 vNdc;
  void main() {
    vec2 q = vec2(position.x * uSize.x * uAspect, position.y * uSize.y);
    q.y += sin(position.x * 4.4 + uPhase) * uBend;
    float c = cos(uAngle);
    float s = sin(uAngle);
    q = vec2(c * q.x - s * q.y, s * q.x + c * q.y);
    vec2 ndc = uCenter + vec2(q.x / uAspect, q.y);
    vUv = uv;
    vNdc = ndc;
    gl_Position = vec4(ndc, 0.0, 1.0);
  }
`

const fragmentShader = /* glsl */ `
  uniform sampler2D uTex;
  uniform float uAlpha;
  uniform float uGlint;
  uniform float uCalm;
  uniform float uFlip;
  varying vec2 vUv;
  varying vec2 vNdc;
  void main() {
    vec2 uv = vec2(mix(vUv.x, 1.0 - vUv.x, uFlip), vUv.y);
    vec4 t = texture2D(uTex, uv);
    float glint = exp(-pow((vUv.x - uGlint) * 6.0, 2.0));
    // Keep the central text column clean; ribbons live in the margins and the lower field.
    float column = smoothstep(0.18, 0.86, abs(vNdc.x));
    float calm = mix(1.0, column, uCalm);
    float a = t.a * uAlpha * calm;
    vec3 col = t.rgb * (1.0 + glint * 1.5);
    gl_FragColor = vec4(col * a, a * 0.6);
  }
`

interface Sprite {
  mesh: Mesh
  material: ShaderMaterial
  ready: boolean
  aspect: number // image height / width
}

function sprite(segments: number): Sprite {
  const material = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
      uCenter: { value: [0, 0] },
      uSize: { value: [1, 1] },
      uAngle: { value: 0 },
      uBend: { value: 0 },
      uPhase: { value: 0 },
      uAspect: { value: 1 },
      uTex: { value: null as Texture | null },
      uAlpha: { value: 0 },
      uGlint: { value: -1 },
      uCalm: { value: 1 },
      uFlip: { value: 0 },
    },
    transparent: true,
    premultipliedAlpha: true,
    blending: AdditiveBlending,
    depthTest: false,
    depthWrite: false,
  })
  const mesh = new Mesh(new PlaneGeometry(1, 1, segments, 2), material)
  mesh.frustumCulled = false
  return { mesh, material, ready: false, aspect: 0.5 }
}

const TAU = Math.PI * 2

export function createOverlays(renderer: WebGLRenderer): { ribbons: SceneLayer; flare: SceneLayer } {
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const ribbonScene = new Scene()
  const flareScene = new Scene()
  const a = sprite(48)
  const b = sprite(48)
  const f = sprite(1)
  ribbonScene.add(a.mesh, b.mesh)
  flareScene.add(f.mesh)

  const textures: Texture[] = []
  const bind = (s: Sprite, selector: string, src: string, ratio: number) =>
    textureFromPage(selector, src, (t) => {
      textures.push(t)
      s.material.uniforms.uTex.value = t
      s.aspect = ratio
      s.ready = true
    })
  const { energyTrailA, energyTrailB, lensFlare } = heroAssets.effects
  const cancels = [
    bind(a, '.trail--a-back .trail__img', energyTrailA.src, energyTrailA.height / energyTrailA.width),
    bind(b, '.trail--b .trail__img', energyTrailB.src, energyTrailB.height / energyTrailB.width),
    bind(f, '.flare--rest img', lensFlare.src, lensFlare.height / lensFlare.width),
  ]

  let aspect = 16 / 9

  const set = (s: Sprite, o: { x: number; y: number; w: number; angle: number; bend: number; phase: number; alpha: number; glint: number; calm: number; flip?: boolean }) => {
    const u = s.material.uniforms
    u.uCenter.value = [o.x, o.y]
    u.uSize.value = [o.w, o.w * s.aspect * aspect]
    u.uAngle.value = o.angle
    u.uBend.value = o.bend
    u.uPhase.value = o.phase
    u.uAspect.value = aspect
    u.uAlpha.value = s.ready ? o.alpha : 0
    u.uGlint.value = o.glint
    u.uCalm.value = o.calm
    u.uFlip.value = o.flip ? 1 : 0
    s.mesh.visible = s.ready && o.alpha > 0.003
  }

  const page = (ctx: FrameContext) => (1 - ctx.heroMix) * ctx.settings.ambient * ctx.waveReveal

  return {
    ribbons: {
      resize(vw, vh) {
        aspect = vw / vh
      },
      render(ctx) {
        const { t, vel, speed, atm } = ctx
        const on = ctx.settings.trails ? page(ctx) : 0
        const wide = aspect > 1 ? 1 : 1.5 // portrait screens: longer ribbons, fewer of them on the copy
        // Trail A: low sweep across the lower field, 31 s / 23 s cycles.
        set(a, {
          x: -0.42 + 0.22 * Math.sin((TAU * t) / 31),
          y: -0.6 + 0.1 * Math.sin((TAU * t) / 23 + 1.3) - vel * 0.07,
          w: 1.8 * wide,
          angle: -0.12 + 0.07 * Math.sin((TAU * t) / 27),
          bend: 0.025 + speed * 0.09,
          phase: t * 0.5 + ctx.flow * 2,
          alpha: atm.trailA * on * 0.9,
          glint: ((t / 6.5 + ctx.flow * 0.2) % 1.6) - 0.3,
          calm: atm.calm * 0.9,
        })
        // Trail B: high, opposite direction, slower and out of phase (43 s / 37 s).
        set(b, {
          x: 0.5 + 0.18 * Math.sin((TAU * t) / 43 + 2.1),
          y: 0.48 + 0.08 * Math.cos((TAU * t) / 37 + 0.4) + vel * 0.045,
          w: 1.5 * wide,
          angle: 0.16 + 0.05 * Math.sin((TAU * t) / 33 + 1),
          bend: 0.02 + speed * 0.06,
          phase: -t * 0.35 - ctx.flow * 1.4,
          alpha: atm.trailB * on * 0.8,
          glint: 1.3 - ((t / 9 + ctx.flow * 0.12) % 1.6),
          calm: atm.calm * 0.9,
          flip: true,
        })
        if (a.mesh.visible || b.mesh.visible) renderer.render(ribbonScene, camera)
      },
      dispose() {
        a.mesh.geometry.dispose()
        b.mesh.geometry.dispose()
        a.material.dispose()
        b.material.dispose()
      },
    },
    flare: {
      resize() {},
      render(ctx) {
        const { t, atm } = ctx
        // Upper-right margin only, breathing slowly; never behind the centred closing copy.
        set(f, {
          x: 0.8 + 0.05 * Math.sin((TAU * t) / 19),
          y: 0.62 + 0.03 * Math.sin((TAU * t) / 29),
          w: 1.1,
          angle: -0.04,
          bend: 0,
          phase: 0,
          alpha: atm.flare * page(ctx) * (0.75 + 0.25 * Math.sin((TAU * t) / 7.5)),
          glint: -1,
          calm: 1,
        })
        if (f.mesh.visible) renderer.render(flareScene, camera)
      },
      dispose() {
        cancels.forEach((c) => c())
        f.mesh.geometry.dispose()
        f.material.dispose()
        textures.forEach((t) => t.dispose())
      },
    },
  }
}
