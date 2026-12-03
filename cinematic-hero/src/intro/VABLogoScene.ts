import {
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  LineLoop,
  Mesh,
  NoToneMapping,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  Scene,
  SRGBColorSpace,
  WebGLRenderer,
  type Material,
  type ShaderMaterial,
  type Texture,
} from 'three'
import svgText from '@hero-assets/brand/vab-logo/vab-symbol.svg?raw'
import { effects, INTRO_TIMING, letterPose, logoFrame, startPoses, type LetterId, type Pose } from './VABLogoAnimation'
import { buildLogoGeometry, disposeLogoGeometry, type LogoData } from './VABLogoGeometry'
import {
  createBackdropMaterial,
  createFlareMaterial,
  createFrontMaterial,
  createFrontUniforms,
  createParticleMaterial,
  createScreenUniforms,
  createSideMaterial,
  createSideUniforms,
  createTraceMaterial,
  fillLookup,
  flatTexture,
  gradientTexture,
  PALETTE,
} from './VABLogoMaterials'

/*
 * The VAB intro scene. One WebGLRenderer on the intro's own canvas, alive only for the
 * ~3.3 s of the intro: requestAnimationFrame runs only while playing, stops while the tab
 * is hidden (the timeline pauses), and dispose() frees every GPU resource and the context.
 *
 * Setup is asynchronous and split into short tasks (geometry, shader compilation, first
 * frame) so it never blocks the homepage's main thread for long; the shaders are compact
 * and there is no environment-map prefiltering pass. Each step is recorded as a
 * `vab-intro:*` performance measure.
 *
 * Registration with the official artwork: the static SVG <img> in the intro layer is laid
 * out by CSS. The scene measures it and sets the camera so that 1 SVG unit on the logo's
 * front plane is exactly that image's pixel scale, and places the logo on the image's
 * position. At offset zero the 3D letters cover the SVG artwork exactly; the timeline
 * then cross-fades to the <img> itself for the hand-off to the hero.
 */

const FOV = 24 // narrow lens: cinematic depth without strong perspective distortion
const LETTERS: LetterId[] = ['v', 'a', 'b']

export interface IntroFrameInfo {
  t: number
  svg: number
  overlay: number
}

export interface IntroSceneHandle {
  /** Starts (or resumes) the timeline. */
  play(onFrame: (f: IntroFrameInfo) => void, onEnd: () => void): void
  /** Development QA: render a single frame at time t and hold it. */
  seek(t: number): IntroFrameInfo
  dispose(): void
  readonly stats: { triangles: number; programs: number; particles: number; pixelRatio: number }
}

const nextTask = () => new Promise<void>((resolve) => setTimeout(resolve, 0))
const mark = (name: string, start: number) => {
  try {
    performance.measure(`vab-intro:${name}`, { start, end: performance.now() })
  } catch {
    /* User Timing unavailable */
  }
}

/**
 * Builds the scene. Resolves to null if `cancelled()` becomes true during setup (the
 * visitor skipped): everything allocated so far is released.
 */
export async function createVABLogoScene(
  canvas: HTMLCanvasElement,
  layer: HTMLElement,
  logoImg: HTMLImageElement,
  onLost: () => void,
  cancelled: () => boolean,
): Promise<IntroSceneHandle | null> {
  const setupStart = performance.now()
  const coarse = window.matchMedia('(pointer: coarse), (max-width: 767px)').matches
  const dprCap = coarse ? 1.5 : 2

  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance', stencil: false })
  // Shader error checks force a synchronous wait on every program link; only useful while developing.
  renderer.debug.checkShaderErrors = import.meta.env.DEV
  renderer.outputColorSpace = SRGBColorSpace
  renderer.toneMapping = NoToneMapping // brand colours exactly as authored
  renderer.setClearColor(new Color(PALETTE.navy), 1)
  mark('context', setupStart)

  // Everything that owns GPU memory, so a cancelled setup or dispose() can free it.
  let logo: LogoData | null = null
  const owned: Material[] = []
  const textures: Texture[] = []
  const geometries: BufferGeometry[] = []
  const release = () => {
    if (logo) disposeLogoGeometry(logo)
    geometries.forEach((g) => g.dispose())
    owned.forEach((m) => m.dispose())
    textures.forEach((tx) => tx.dispose())
    renderer.dispose()
    renderer.forceContextLoss() // release the intro's WebGL context right away
  }

  /* ── 1. Geometry from the official SVG ── */
  let t0 = performance.now()
  logo = buildLogoGeometry(svgText)
  mark('geometry', t0)
  await nextTask()
  if (cancelled()) {
    release()
    return null
  }

  /* ── 2. Materials and objects ── */
  const scene = new Scene()
  const camera = new PerspectiveCamera(FOV, 1, 10, 20000)
  const frontUniforms = createFrontUniforms()
  const sideUniforms = createSideUniforms()
  const sides: ShaderMaterial[] = []
  const traces: ReturnType<typeof createTraceMaterial>[] = []

  const root = new Group() // whole logo: framing tilt and uniform push-in, origin = logo centre
  scene.add(root)
  const letterGroups = {} as Record<LetterId, Group>
  LETTERS.forEach((id, i) => {
    const data = logo!.letters[id]
    const g = new Group()
    g.name = `logo-${id}`
    for (const part of data.parts) {
      // The SVG gradient (A) or the SVG flat fill (V, B) as a texture: one front program for all.
      const fill = part.gradient ? gradientTexture(part.gradient) : flatTexture(`#${part.color.getHexString()}`)
      textures.push(fill)
      const lookup = fillLookup(part.gradient, data.pivot.y)
      const front = createFrontMaterial(fill, lookup, frontUniforms)
      const side = createSideMaterial(id === 'a' ? 'cobalt' : 'silver', fill, lookup, sideUniforms)
      sides.push(side)
      owned.push(front, side)
      // ExtrudeGeometry groups: 0 = front/back caps, 1 = sides and bevels.
      const mesh = new Mesh(part.geometry, [front, side])
      mesh.name = part.id
      g.add(mesh)
      const trace = createTraceMaterial(i * 0.21)
      traces.push(trace)
      owned.push(trace)
      const line = new LineLoop(part.outline, trace)
      line.renderOrder = 2
      g.add(line)
    }
    letterGroups[id] = g
    root.add(g)
  })

  const screen = createScreenUniforms()
  const quad = new PlaneGeometry(2, 2)
  geometries.push(quad)
  const backdropMat = createBackdropMaterial(screen)
  const backdrop = new Mesh(quad, backdropMat)
  backdrop.frustumCulled = false
  backdrop.renderOrder = -10
  scene.add(backdrop)
  const flareMat = createFlareMaterial(screen)
  const flare = new Mesh(quad, flareMat)
  flare.frustumCulled = false
  flare.renderOrder = 10
  scene.add(flare)
  owned.push(backdropMat, flareMat)

  const particleCount = coarse ? 90 : 200
  const pGeo = new BufferGeometry()
  geometries.push(pGeo)
  {
    const pos = new Float32Array(particleCount * 3)
    const seed = new Float32Array(particleCount * 4)
    let s = 7
    const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646 // deterministic layout
    for (let i = 0; i < particleCount; i++) {
      const a = rnd() * Math.PI * 2
      const r = 0.25 + Math.sqrt(rnd()) * 0.95
      pos.set([Math.cos(a) * r * 1150, Math.sin(a) * r * 560, -700 + rnd() * 900], i * 3)
      seed.set([2.2 + rnd() * 4.5, rnd() * 6.283, 0.3 + rnd() * 0.9, rnd()], i * 4)
    }
    pGeo.setAttribute('position', new BufferAttribute(pos, 3))
    pGeo.setAttribute('aSeed', new BufferAttribute(seed, 4))
  }
  const particleMat = createParticleMaterial()
  owned.push(particleMat)
  const particles = new Points(pGeo, particleMat)
  particles.frustumCulled = false
  particles.renderOrder = 1
  root.add(particles)

  /* ── Layout: match the static SVG image exactly ── */
  const finals = { v: logo.letters.v.final, a: logo.letters.a.final, b: logo.letters.b.final }
  const viewBoxW = logo.viewBox.width
  const centre = logo.centre
  let starts: Record<LetterId, Pose> = startPoses(1000, 500, 4000, finals)
  /** Portrait screens get a gentler 3D turn, so the near letters do not push the logo off-centre. */
  let tilt = 1
  const layout = () => {
    const W = Math.max(1, layer.clientWidth)
    const H = Math.max(1, layer.clientHeight)
    const o = layer.getBoundingClientRect()
    const r = logoImg.getBoundingClientRect()
    const ppu = Math.max(1e-4, r.width / viewBoxW) // CSS px per SVG unit
    const cx = r.left - o.left + centre.x * ppu
    const cy = r.top - o.top + centre.y * ppu
    const dpr = Math.min(window.devicePixelRatio || 1, dprCap)
    renderer.setPixelRatio(dpr)
    renderer.setSize(W, H, false)
    const tan = Math.tan((FOV * Math.PI) / 360)
    const dist = H / ppu / 2 / tan // 1 SVG unit on the z = 0 plane = ppu CSS px
    camera.aspect = W / H
    camera.position.set(0, 0, dist)
    camera.near = Math.max(10, dist * 0.05)
    camera.far = dist + 6000
    camera.updateProjectionMatrix()
    root.position.set((cx - W / 2) / ppu, -(cy - H / 2) / ppu, 0)
    starts = startPoses(W / 2 / ppu, H / 2 / ppu, dist, finals)
    tilt = W < H ? 0.5 : 1
    screen.uDpr.value = dpr
    screen.uCentre.value.set(cx, H - cy)
    screen.uPpu.value = ppu
    screen.uRes.value.set(W, H)
    particleMat.uniforms.uProj.value = (H * dpr) / (2 * tan)
  }
  layout()

  /* ── Apply the timeline ── */
  const apply = (t: number) => {
    const f = logoFrame(t)
    root.rotation.set(f.rx * tilt, f.ry * tilt, 0) // exactly 0 at the hand-off either way
    root.scale.setScalar(f.scale)
    for (const id of LETTERS) {
      const p = letterPose(t, id, starts[id])
      const g = letterGroups[id]
      const fin = finals[id]
      g.position.set(fin.x + p.x, fin.y + p.y, p.z)
      g.rotation.set(p.rx, p.ry, p.rz)
      g.scale.set(1, 1, f.depth)
    }
    const e = effects(t)
    screen.uTime.value = t
    particleMat.uniforms.uTime.value = t
    particleMat.uniforms.uAlpha.value = e.particles
    particleMat.uniforms.uSpread.value = e.particleSpread
    backdropMat.uniforms.uLight.value = e.centreLight
    backdropMat.uniforms.uWave.value = e.wave
    backdropMat.uniforms.uPulse.value = e.pulseProgress
    backdropMat.uniforms.uPulseAmp.value = e.pulseStrength
    frontUniforms.uFlat.value = e.frontFlat
    frontUniforms.uSweepX.value = root.position.x + e.sweepPos * 900
    frontUniforms.uSweepAmp.value = e.sweepAmp
    sideUniforms.uFaceMix.value = e.sideFace
    for (const m of sides) {
      const cobalt = m.name === 'cobalt'
      m.uniforms.uEnv.value = e.metal * (cobalt ? 1.15 : 1)
      m.uniforms.uEdge.value = e.edge * (cobalt ? 0.55 : 0.3)
    }
    for (const tr of traces) {
      tr.uniforms.uHead.value = e.traceHead
      tr.uniforms.uAmp.value = e.traceAmp
    }
    flareMat.uniforms.uFlare.value = e.flare
    flareMat.uniforms.uFlarePos.value.set(e.sweepPos * 900 - 120, 205)
    return { t, svg: e.svg, overlay: e.overlay }
  }

  /* ── 3. Compile the (six, compact) programs; parallel where KHR_parallel_shader_compile exists ── */
  apply(0)
  t0 = performance.now()
  await renderer.compileAsync(scene, camera)
  mark('compile', t0)
  await nextTask()
  if (cancelled()) {
    release()
    return null
  }

  /* ── 4. First frame: uploads geometry and textures before the clock starts ── */
  t0 = performance.now()
  renderer.render(scene, camera)
  mark('first-frame', t0)
  mark('setup', setupStart)

  /* ── Loop ── */
  let t = 0
  let raf = 0
  let last = 0
  let playing = false
  let disposed = false
  let frameCb: ((f: IntroFrameInfo) => void) | null = null
  let endCb: (() => void) | null = null

  const frame = (now: number) => {
    raf = 0
    if (!playing || disposed) return
    // Real time, but a long hitch never skips a scene (max 1/20 s per frame).
    t += last ? Math.min((now - last) / 1000, 0.05) : 0
    last = now
    const info = apply(Math.min(t, INTRO_TIMING.end))
    renderer.render(scene, camera)
    frameCb?.(info)
    if (t >= INTRO_TIMING.end) {
      playing = false
      endCb?.()
      return
    }
    raf = requestAnimationFrame(frame)
  }

  const onVisibility = () => {
    if (document.visibilityState === 'hidden') {
      if (raf) cancelAnimationFrame(raf)
      raf = 0
      last = 0 // the timeline pauses while hidden
    } else if (playing && !raf) {
      raf = requestAnimationFrame(frame)
    }
  }
  const onResize = () => {
    layout()
    if (!playing && !disposed) renderer.render(scene, camera)
  }
  const onContextLost = (ev: Event) => {
    ev.preventDefault()
    playing = false
    onLost()
  }
  document.addEventListener('visibilitychange', onVisibility)
  window.addEventListener('resize', onResize)
  canvas.addEventListener('webglcontextlost', onContextLost)

  const stats = {
    triangles: renderer.info.render.triangles,
    programs: renderer.info.programs?.length ?? 0,
    particles: particleCount,
    pixelRatio: renderer.getPixelRatio(),
  }

  return {
    stats,
    play(onFrame, onEnd) {
      frameCb = onFrame
      endCb = onEnd
      playing = true
      last = 0
      if (!raf && document.visibilityState !== 'hidden') raf = requestAnimationFrame(frame)
    },
    seek(at) {
      playing = false
      if (raf) cancelAnimationFrame(raf)
      raf = 0
      t = at
      const info = apply(at)
      renderer.render(scene, camera)
      return info
    },
    dispose() {
      if (disposed) return
      disposed = true
      playing = false
      if (raf) cancelAnimationFrame(raf)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('resize', onResize)
      canvas.removeEventListener('webglcontextlost', onContextLost)
      release()
    },
  }
}
