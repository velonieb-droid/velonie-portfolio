import {
  ClampToEdgeWrapping,
  Mesh,
  MirroredRepeatWrapping,
  NoColorSpace,
  NormalBlending,
  PerspectiveCamera,
  Plane,
  PlaneGeometry,
  Raycaster,
  Scene,
  ShaderMaterial,
  TextureLoader,
  Vector2,
  Vector3,
  Vector4,
  type Texture,
  type WebGLRenderer,
} from 'three'
import { heroAssets } from '../../assets/heroAssets'
import { TIMELINE } from '../../engine/clock'
import type { FrameContext, SceneLayer } from './types'
import { lerp, rgb } from './util'

/*
 * The approved 3D wave floor (moved from the hero's WaveFieldCanvas), now the
 * page-wide environment:
 *
 *  - uTravel   scroll moves the floor itself: wave peaks and grid lines travel
 *              toward the camera when scrolling down and recede when scrolling up.
 *  - uFlow     cyan bands run along the grid in the scroll direction; brighter with speed.
 *  - uSpeed    scroll speed lifts the swell and (with the camera) deepens the view.
 *  - uHeroMix  1 reproduces the hero's framing and composition weighting exactly
 *              (camera, frame anchored to the hero); 0 is the page framing with a
 *              calm central text column.
 *  - pointer   local swell, ripples and a luminous trail, page-wide (mouse only).
 */

const RIPPLES = 8
const TRAIL = 20
const PULSE_PERIOD = 3.2 // s, matches the platform ring pulse in CSS

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uAmp;
  uniform float uBiasX;
  uniform float uTravel;
  uniform float uSpeed;
  uniform float uHeroMix;
  uniform float uCalm;
  uniform vec2 uHeroFrame; // hero wave frame in viewport fractions: top, height
  uniform vec2 uPointer;
  uniform float uPointerAmp;
  uniform vec4 uRipples[${RIPPLES}];
  uniform vec3 uTrail[${TRAIL}];

  varying vec3 vWorld;
  varying vec2 vGrid;
  varying float vHeight;
  varying float vDepth;
  varying float vRegion;
  varying float vEnergy;
  varying float vRing;

  float waves(vec2 p, float t) {
    float h = 0.0;
    h += sin(p.x * 0.32 + t * 0.55) * 0.30;
    h += sin(p.y * 0.42 - t * 0.80 + p.x * 0.17) * 0.26;
    h += sin(p.y * 0.20 + t * 0.95) * 0.16;
    h += sin(p.x * 0.85 + p.y * 0.60 - t * 1.30) * 0.10;
    h += sin(p.x * 1.70 - t * 0.90) * sin(p.y * 1.25 + t * 0.70) * 0.07;
    return h;
  }

  void main() {
    vec3 pos = position;
    vec2 p = pos.xz;
    // Scrolling moves the field itself: sample the swell further along the floor.
    vec2 q = p - vec2(0.0, uTravel);

    vec4 clip0 = projectionMatrix * viewMatrix * modelMatrix * vec4(pos, 1.0);
    vec2 ndc = clip0.xy / max(clip0.w, 1e-3);

    // Hero weighting, evaluated in the hero's own wave-canvas frame (as approved).
    float yTop = (1.0 - ndc.y) * 0.5;
    vec2 hn = vec2(ndc.x, 1.0 - 2.0 * (yTop - uHeroFrame.x) / max(uHeroFrame.y, 1e-3));
    float right = smoothstep(-0.6, 0.35, hn.x);
    float lower = smoothstep(0.25, -0.85, hn.y);
    float floorBand = smoothstep(-0.62, -0.95, hn.y);
    float regionDesk = clamp(max(right * (0.55 + 0.45 * lower), floorBand * 0.9) + 0.1, 0.0, 1.0);
    float regionStack = clamp(0.3 + 0.7 * lower, 0.0, 1.0);
    float regionHero = mix(regionStack, regionDesk, uBiasX);

    // Page weighting: livelier toward the edges and the bottom, calm behind the text column.
    float edge = smoothstep(0.32, 0.98, abs(ndc.x));
    float low = smoothstep(-0.35, -1.0, ndc.y);
    float regionPage = mix(1.0, clamp(0.24 + 0.76 * max(edge, low * 0.6), 0.0, 1.0), uCalm);

    float region = mix(regionPage, regionHero, uHeroMix);

    float h = waves(q, uTime) * mix(0.18, 1.0, region) * uAmp * (1.0 + uSpeed * 0.55);

    float dp = distance(p, uPointer);
    float lift = exp(-dp * dp * 0.42) * uPointerAmp;
    h += lift * (0.55 + 0.18 * sin(dp * 4.0 - uTime * 7.0));

    float ring = 0.0;
    for (int i = 0; i < ${RIPPLES}; i++) {
      vec4 r = uRipples[i];
      float age = uTime - r.z;
      if (age > 0.0 && age < 5.0) {
        float d = distance(p, r.xy);
        ring += exp(-pow((d - age * 3.6) * 1.15, 2.0)) * exp(-age * 0.75) * r.w;
      }
    }
    h += ring * 0.45;

    float trail = 0.0;
    for (int i = 0; i < ${TRAIL}; i++) {
      vec3 tp = uTrail[i];
      vec2 d = p - tp.xy;
      trail += exp(-dot(d, d) * 1.6) * tp.z;
    }
    h += trail * 0.12;

    pos.y += h;
    vec4 world = modelMatrix * vec4(pos, 1.0);
    vec4 mv = viewMatrix * world;
    vWorld = world.xyz;
    vGrid = vec2(world.x, world.z - uTravel); // grid lines travel with the swell
    vHeight = h;
    vDepth = -mv.z;
    vRegion = region;
    vEnergy = lift * 1.2 + trail * 0.9;
    vRing = ring;
    gl_Position = projectionMatrix * mv;
  }
`

const fragmentShader = /* glsl */ `
  uniform vec3 uElectric;
  uniform vec3 uCyan;
  uniform vec3 uIce;
  uniform vec3 uNavy;
  uniform float uCell;
  uniform float uReveal;
  uniform float uNear;
  uniform float uFarStart;
  uniform float uFarEnd;
  uniform float uDark;
  uniform float uTime;
  uniform float uGain;
  uniform float uHaze;
  uniform float uTint;
  uniform float uFlow;
  uniform float uFlowGlow;
  uniform float uNodes;
  uniform float uWaveTexAmt;
  uniform sampler2D uWaveTex;
  uniform vec4 uTexRect;

  varying vec3 vWorld;
  varying vec2 vGrid;
  varying float vHeight;
  varying float vDepth;
  varying float vRegion;
  varying float vEnergy;
  varying float vRing;

  float hash(vec2 c) { return fract(sin(dot(c, vec2(127.1, 311.7))) * 43758.5453); }

  void main() {
    vec2 g = vGrid / uCell;
    vec2 fw = max(fwidth(g), vec2(1e-4));
    vec2 a = abs(fract(g - 0.5) - 0.5) / fw;
    float line = 1.0 - min(min(a.x, a.y) / 1.1, 1.0);
    float dotM = (1.0 - min(a.x / 2.4, 1.0)) * (1.0 - min(a.y / 2.4, 1.0));
    float lod = 1.0 - smoothstep(0.22, 0.55, max(fw.x, fw.y));

    float depthN = clamp((vDepth - uNear) / (uFarEnd - uNear), 0.0, 1.0);
    float depthFade = 1.0 - smoothstep(uFarStart, uFarEnd, vDepth);
    float reveal = smoothstep(0.0, 0.12, uReveal * 1.12 - depthN);

    float crest = smoothstep(-0.05, 0.5, vHeight);
    float energy = vEnergy + vRing * 1.3;
    float regionLight = mix(0.32, 1.0, vRegion);

    // Cyan bands travelling along the floor (direction and speed follow the scroll).
    float band = pow(0.5 + 0.5 * cos(6.2832 * (vWorld.z * 0.085 - uFlow)), 22.0) * uFlowGlow;

    // Sparse luminous nodes on grid intersections.
    float h = hash(floor(g + 0.5));
    float node = step(0.93, h) * (0.55 + 0.45 * sin(uTime * 1.3 + h * 40.0)) * uNodes;

    // Cursor energy stays readable in the calm text column (dimmer there, never hidden).
    float energyLight = mix(0.6, 1.0, regionLight);
    float lineI = line * lod * ((0.26 + crest * 0.8 + band * 1.6) * regionLight + energy * energyLight);
    float dotI = dotM * lod * ((0.45 + crest * 1.2 + band * 2.0 + node * 3.5) * regionLight + energy * 1.4 * energyLight);

    vec3 col = mix(uElectric, uCyan, clamp(crest * 0.85 + vRing * 0.7 + vEnergy * 0.5 + uTint * 0.35 + band * 1.4, 0.0, 1.0));
    col = mix(col, uIce, clamp(vEnergy * 0.8 + vRing * 0.5 + node * 0.6 - 0.25, 0.0, 1.0));

    vec2 tuv = vec2((vWorld.x - uTexRect.x) / uTexRect.z + uTime * 0.012, (uTexRect.y - vWorld.z) / uTexRect.w);
    vec4 tex = texture2D(uWaveTex, tuv);
    float inBand = step(0.0, tuv.y) * step(tuv.y, 1.0);
    float texI = tex.a * inBand * uWaveTexAmt * (0.6 + crest * 0.9 + vRing) * regionLight;
    float texLum = dot(tex.rgb, vec3(0.3, 0.45, 0.25));
    vec3 texCol = mix(uElectric, uIce, smoothstep(0.35, 0.95, texLum)) * (0.55 + texLum);

    float haze = smoothstep(0.35, 0.95, depthN) * (1.0 - smoothstep(0.95, 1.0, depthN)) * 0.14 * regionLight * uHaze;

    vec3 light = (col * (lineI + dotI) + texCol * texI) * uGain + uElectric * haze;
    light *= depthFade * reveal;
    float lum = max(max(light.r, light.g), light.b);
    float dark = uDark * reveal * (1.0 - depthN) * mix(0.55, 1.0, vRegion);
    gl_FragColor = vec4(uNavy * dark + light, clamp(dark + lum, 0.0, 1.0)); // premultiplied
  }
`

/** Where the hero platform sits on screen, so the energy pulses radiate from under it. */
function platformAnchor(vw: number, vh: number): Vector2 | null {
  const img = document.querySelector<HTMLElement>('.platform--back .platform__img')
  if (!img) return null
  const r = img.getBoundingClientRect()
  if (!r.width || r.bottom < 0 || r.top > vh) return null
  return new Vector2(((r.left + r.width / 2) / vw) * 2 - 1, -(((r.top + r.height * 0.45) / vh) * 2 - 1))
}

export function createWaveField(renderer: WebGLRenderer, fine: boolean): SceneLayer {
  const scene = new Scene()
  const camera = new PerspectiveCamera(38, 1, 0.1, 200)
  const floor = new Plane(new Vector3(0, 1, 0), 0)
  const raycaster = new Raycaster()
  const hit = new Vector3()

  const geometry = new PlaneGeometry(70, 44, fine ? 240 : 140, fine ? 150 : 90)
  geometry.rotateX(-Math.PI / 2)
  geometry.translate(0, 0, -16)

  const ripples = Array.from({ length: RIPPLES }, () => new Vector4(0, 0, -100, 0))
  const trail = Array.from({ length: TRAIL }, () => new Vector3(0, 0, 0))
  const trailPts: { x: number; z: number; t: number; w: number }[] = []

  let texture: Texture | null = null
  const uniforms = {
    uTime: { value: 0 },
    uAmp: { value: 1 },
    uBiasX: { value: 1 },
    uTravel: { value: 0 },
    uSpeed: { value: 0 },
    uHeroMix: { value: 1 },
    uCalm: { value: 0 },
    uHeroFrame: { value: new Vector2(0.28, 0.72) },
    uPointer: { value: new Vector2(0, -100) },
    uPointerAmp: { value: 0 },
    uRipples: { value: ripples },
    uTrail: { value: trail },
    uElectric: { value: rgb(0x086eff) },
    uCyan: { value: rgb(0x00c8ff) },
    uIce: { value: rgb(0x8ceaff) },
    uNavy: { value: rgb(0x061426) },
    uCell: { value: 0.55 },
    uReveal: { value: 0 },
    uNear: { value: 4 },
    uFarStart: { value: 20 },
    uFarEnd: { value: 40 },
    uDark: { value: 0.68 },
    uGain: { value: 1 },
    uHaze: { value: 1 },
    uTint: { value: 0.3 },
    uFlow: { value: 0 },
    uFlowGlow: { value: 0 },
    uNodes: { value: 0 },
    uWaveTexAmt: { value: 0.85 },
    uWaveTex: { value: null as Texture | null },
    uTexRect: { value: new Vector4(-15, -1, 30, 15) },
  }

  let disposed = false
  new TextureLoader().load(heroAssets.effects.waveGrid.src, (t) => {
    if (disposed) {
      t.dispose()
      return
    }
    t.colorSpace = NoColorSpace
    t.wrapS = MirroredRepeatWrapping
    t.wrapT = ClampToEdgeWrapping
    t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy())
    texture = t
    uniforms.uWaveTex.value = t
  })

  const material = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms,
    transparent: true,
    premultipliedAlpha: true,
    blending: NormalBlending,
    depthTest: false,
    depthWrite: false,
  })
  const mesh = new Mesh(geometry, material)
  mesh.frustumCulled = false
  scene.add(mesh)

  let rippleIndex = 0
  let lastPulse = -100
  let lastSpawn = { x: 0, z: 0, t: -100 }
  const smoothed = new Vector2(0, -100)
  const ndcTmp = new Vector2()
  let pointerAmp = 0
  let lastTrailPush = 0

  const toFloor = (ndc: Vector2): Vector3 | null => {
    raycaster.setFromCamera(ndc, camera)
    const p = raycaster.ray.intersectPlane(floor, hit)
    return p && p.z < 4 && p.z > -34 ? p : null
  }

  const spawn = (x: number, z: number, t: number, strength: number) => {
    ripples[rippleIndex].set(x, z, t, strength)
    rippleIndex = (rippleIndex + 1) % RIPPLES
  }

  /** Blend the hero camera (as approved) with the page camera, plus scroll depth and pointer parallax. */
  const placeCamera = (ctx: FrameContext) => {
    const m = ctx.heroMix
    const { vw, vh, stacked, speed, atm, hero, heroWaveFrac } = ctx
    // The hero's wave canvas covered the bottom `heroWaveFrac` of the hero; at m = 1 the
    // camera frame is exactly that rectangle (moving with the hero), at m = 0 the viewport.
    const heroFrameTop = hero.top + (1 - heroWaveFrac) * hero.height
    const heroFrameH = Math.max(1, heroWaveFrac * hero.height)
    const frameTop = lerp(0, heroFrameTop, m)
    const frameH = lerp(vh, heroFrameH, m)

    const heroFov = stacked ? 50 : 38
    const pageFov = stacked ? 52 : 44
    camera.fov = lerp(pageFov, heroFov, m) - speed * 4 * (1 - m * 0.5)
    camera.aspect = vw / frameH

    const px = ctx.pointer.active ? ctx.pointer.x : 0
    const py = ctx.pointer.active ? ctx.pointer.y : 0
    const parallax = 1 - m * 0.75
    const pageY = 5 + atm.depth * 0.7
    camera.position.set(px * 0.35 * parallax, lerp(pageY, stacked ? 3.6 : 3.2, m) - speed * 0.6 + py * 0.15 * parallax, lerp(8.6, 9, m))
    camera.lookAt(px * 0.2 * parallax, lerp(-0.5 - atm.depth * 0.45, 0.2, m), lerp(-5, -6, m))
    camera.setViewOffset(vw, frameH, 0, -frameTop, vw, vh)
    camera.updateProjectionMatrix()

    uniforms.uHeroFrame.value.set(heroFrameTop / vh, heroFrameH / vh)
  }

  return {
    resize() {
      /* Camera is rebuilt every frame from the frame context. */
    },

    render(ctx) {
      const { t, dt, atm, settings } = ctx
      placeCamera(ctx)

      const m = ctx.heroMix
      const intensity = settings.waveIntensity
      uniforms.uTime.value = t
      uniforms.uReveal.value = ctx.waveReveal
      uniforms.uBiasX.value = ctx.stacked ? 0 : 1
      uniforms.uAmp.value = (ctx.stacked ? 0.85 : 1) * atm.waveAmp * intensity
      uniforms.uGain.value = atm.waveGain * Math.min(1.6, 0.4 + intensity * 0.6)
      uniforms.uTravel.value = ctx.travel
      uniforms.uSpeed.value = ctx.speed
      uniforms.uHeroMix.value = m
      uniforms.uCalm.value = atm.calm
      uniforms.uCell.value = atm.cell
      uniforms.uHaze.value = atm.haze * settings.ambient
      uniforms.uTint.value = atm.tint
      uniforms.uFlow.value = ctx.flow
      uniforms.uFlowGlow.value = atm.flowGlow * (0.35 + ctx.speed * 1.8)
      uniforms.uNodes.value = atm.nodes
      uniforms.uDark.value = 0.68 * lerp(0.55, 1, m)
      uniforms.uWaveTexAmt.value = ctx.flags.waveTexture ? 0.85 * m : 0

      // Platform energy pulse every PULSE_PERIOD while the hero is on screen.
      if (!ctx.still && m > 0.3 && t >= TIMELINE.platformLight && t - lastPulse >= PULSE_PERIOD) {
        const anchor = platformAnchor(ctx.vw, ctx.vh)
        const origin = anchor && toFloor(anchor)
        if (origin) spawn(origin.x, origin.z, t, 0.9 * m)
        lastPulse = t
      }

      // Cursor → floor.
      let target = 0
      const p = ctx.pointer
      if (p.active && !ctx.still) {
        ndcTmp.set((p.clientX / ctx.vw) * 2 - 1, -((p.clientY / ctx.vh) * 2 - 1))
        const at = toFloor(ndcTmp)
        if (at) {
          if (smoothed.y < -90) smoothed.set(at.x, at.z)
          const k = 1 - Math.exp(-dt * 9)
          smoothed.x += (at.x - smoothed.x) * k
          smoothed.y += (at.z - smoothed.y) * k
          target = (p.idle < 1.5 ? 1 : 0.45) * lerp(0.75, 1, m)

          const moved = Math.hypot(at.x - lastSpawn.x, at.z - lastSpawn.z)
          if (moved > 1.4 && t - lastSpawn.t > 0.12) {
            spawn(at.x, at.z, t, Math.min(1, Math.max(0.35, p.speed / 1500)))
            lastSpawn = { x: at.x, z: at.z, t }
          }
          if (t - lastTrailPush > 0.03 && p.idle < 0.1) {
            trailPts.unshift({ x: smoothed.x, z: smoothed.y, t, w: Math.min(1, 0.35 + p.speed / 1800) })
            trailPts.length = Math.min(trailPts.length, TRAIL)
            lastTrailPush = t
          }
        }
      }
      if (!ctx.still) pointerAmp += (target - pointerAmp) * (1 - Math.exp(-dt * 4))
      uniforms.uPointerAmp.value = pointerAmp
      uniforms.uPointer.value.copy(smoothed)

      for (let i = 0; i < TRAIL; i++) {
        const tp = trailPts[i]
        if (!tp) {
          trail[i].set(0, 0, 0)
          continue
        }
        const life = Math.max(0, 1 - (t - tp.t) / 1.1)
        trail[i].set(tp.x, tp.z, life * life * tp.w)
      }

      renderer.render(scene, camera)
    },

    dispose() {
      disposed = true
      geometry.dispose()
      material.dispose()
      texture?.dispose()
    },
  }
}
