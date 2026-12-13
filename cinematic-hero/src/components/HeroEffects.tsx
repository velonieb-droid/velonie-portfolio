import { useRef } from 'react'
import { useImageReady } from '../hooks/useImageReady'
import { heroAssets, stageSizes } from '../assets/heroAssets'
import { useWebAnimations } from '../hooks/useWebAnimations'
import type { CSSVars } from '../types'

/*
 * Image-based atmosphere layers. The generative layers live in
 * the global background (src/background: one WebGL renderer), EnergyTrailSystem and
 * CinematicLighting. Everything here is decorative (alt="" / aria-hidden).
 */

const depth = (px: number): CSSVars => ({ '--depth': px })
const EASE = 'cubic-bezier(0.45, 0, 0.55, 1)'

/* ───────────────────────── Hero-level ───────────────────────── */

/**
 * TEMPORARY ASSETS: both backgrounds are likely upscaled (see ASSET-MANIFEST.md)
 * and are used here for the preview only.
 */
export function HeroBackground({ onLoad }: { onLoad: () => void }) {
  const { desktop, mobile } = heroAssets.backgrounds
  const img = useImageReady(onLoad)
  return (
    <div className="layer hero-bg" style={depth(3)} aria-hidden="true">
      <picture>
        <source media="(max-width: 900px) and (orientation: portrait)" srcSet={mobile.src} width={mobile.width} height={mobile.height} />
        <img
          ref={img.ref}
          className="hero-bg__img"
          src={desktop.src}
          width={desktop.width}
          height={desktop.height}
          alt=""
          fetchPriority="high"
          decoding="async"
          onLoad={img.onDone}
          onError={img.onDone}
        />
      </picture>
    </div>
  )
}

export function AmbientLighting() {
  return (
    <div className="ambient" aria-hidden="true">
      <div className="ambient__key" />
      <div className="ambient__rim" />
      <div className="ambient__copy-shade" />
      <div className="ambient__floor" />
    </div>
  )
}

/**
 * wave-grid.png as a plain image: shown only when WebGL is unavailable or lost.
 * With WebGL, the same texture is woven into the live wave floor instead.
 */
export function WaveGridFallback() {
  const { waveGrid } = heroAssets.effects
  return (
    <div className="layer wave-grid-fallback" style={depth(4)} aria-hidden="true">
      <img src={waveGrid.src} width={waveGrid.width} height={waveGrid.height} alt="" loading="lazy" decoding="async" draggable={false} />
    </div>
  )
}

/** Static film grain (SVG noise rendered once as a tiled background) plus edge vignette. */
export function FilmFinish() {
  return (
    <div className="film" aria-hidden="true">
      <div className="film__vignette" />
      <div className="film__grain" />
    </div>
  )
}

/* ───────────────────────── Stage-level ───────────────────────── */

/** Halo and a soft light column rising from the platform behind the founder. */
export function StageGlow() {
  return (
    <div className="layer stage-glow" style={depth(4)} aria-hidden="true">
      <div className="enter enter--glow">
        <div className="stage-glow__halo" />
        <div className="stage-glow__beam" />
      </div>
    </div>
  )
}

/**
 * particles.png: atmospheric texture layered with the live WebGL particles.
 * Back plane behind the founder, front plane over the lower scene; each drifts
 * on its own path with opacity breathing.
 */
export function ParticleTexture({ plane, reducedMotion }: { plane: 'back' | 'front'; reducedMotion: boolean }) {
  const { particles } = heroAssets.effects
  const ref = useRef<HTMLDivElement>(null)
  const back = plane === 'back'

  useWebAnimations(
    ref,
    (el) => [
      el.animate(
        back
          ? [
              { translate: '-4% 3%', scale: '1', opacity: 0.45 },
              { translate: '1% -1%', scale: '1.06', opacity: 0.95, offset: 0.5 },
              { translate: '5% -4%', scale: '1.02', opacity: 0.55 },
            ]
          : [
              { translate: '4% 2%', scale: '1.04', opacity: 0.55 },
              { translate: '-1% -2%', scale: '1', opacity: 1, offset: 0.45 },
              { translate: '-5% -5%', scale: '1.06', opacity: 0.6 },
            ],
        { duration: back ? 17000 : 12000, direction: 'alternate', iterations: Infinity, easing: EASE },
      ),
    ],
    !reducedMotion,
  )

  return (
    <div className={`layer particle-texture particle-texture--${plane}`} style={depth(back ? 5 : 30)} aria-hidden="true">
      <div className="enter enter--fx">
        <div ref={ref} className="particle-texture__drift">
          <img sizes={stageSizes(1.2, 0.9)} srcSet={particles.srcSet} src={particles.src} width={particles.width} height={particles.height} alt="" decoding="async" draggable={false} />
        </div>
      </div>
    </div>
  )
}

/**
 * Glowing data paths from five panels down to the platform rim, drawn in at
 * 2.25 s and then carrying travelling pulses. viewBox matches the stage
 * (100 × 105.26 = 0.95 aspect).
 */
const CONNECTORS = [
  'M 27 46 C 25 57, 15 65, 12 77', // website → left rim
  'M 75 51 C 78 61, 88 67, 89 77', // analytics → right rim
  'M 30 20 C 29 36, 33 54, 36 70', // ai → back-left rim
  'M 71 24 C 72 40, 68 56, 65 70', // booking → back-right rim
  'M 30 68 C 30 75, 26 80, 22 84', // automation → front-left rim
  'M 68 66 C 68 74, 73 80, 78 84', // crm → front-right rim
]

export function ConnectionLines() {
  return (
    <div className="layer connectors" style={depth(7)} aria-hidden="true">
      <svg className="enter enter--lines" viewBox="0 0 100 105.26" preserveAspectRatio="none" focusable="false">
        <defs>
          <linearGradient id="connector-stroke" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8CEAFF" stopOpacity="0.15" />
            <stop offset="0.4" stopColor="#00C8FF" stopOpacity="0.85" />
            <stop offset="1" stopColor="#086EFF" stopOpacity="0.5" />
          </linearGradient>
        </defs>
        {CONNECTORS.map((d, i) => (
          <g key={d} style={{ '--i': i } as CSSVars}>
            <path className="connectors__glow" d={d} pathLength={100} />
            <path className="connectors__path" d={d} pathLength={100} />
            <path className="connectors__pulse" d={d} pathLength={100} />
          </g>
        ))}
      </svg>
    </div>
  )
}
