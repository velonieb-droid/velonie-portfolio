import type { FxFlags } from '../../engine/fxFlags'
import type { Atmosphere } from '../atmosphere'
import type { ScrollSample } from '../scrollInput'
import type { BackgroundSettings } from '../store'

/** A viewport-space rectangle in CSS px. */
export interface ViewRect {
  left: number
  top: number
  width: number
  height: number
}

/** Everything a scene layer needs for one frame. Built once per frame by the engine. */
export interface FrameContext {
  /** Ambient scene time in seconds. Frozen while motion is paused. */
  t: number
  /** Seconds since the previous rendered frame (0 for still frames). */
  dt: number
  /** True for single still frames (paused / reduced motion). */
  still: boolean
  /** Hero entrance ramps (0…1) for the wave and the particles. */
  waveReveal: number
  particleReveal: number
  /** Viewport size in CSS px. */
  vw: number
  vh: number
  /** Stacked (tablet / portrait) hero layout. */
  stacked: boolean
  scroll: Readonly<ScrollSample>
  /** Smoothed, sensitivity-scaled scroll velocity, -1 (fast up) … 1 (fast down). */
  vel: number
  /** |vel| */
  speed: number
  /** Accumulated signed travel of the wave field (world units). */
  travel: number
  /** Accumulated phase of the cyan bands travelling along the grid. */
  flow: number
  /** 1 = the approved hero framing, 0 = the page framing. Follows scroll through the hero. */
  heroMix: number
  /** Hero section and the hero's old wave-canvas frame, in viewport px. */
  hero: ViewRect
  /** Fraction of the hero height the wave floor occupied (0.72 desktop, 0.58 stacked). */
  heroWaveFrac: number
  /** The hero stage's particle area (124 % × 112 % of the stage), viewport px. */
  stage: ViewRect | null
  atm: Readonly<Atmosphere>
  settings: Readonly<BackgroundSettings>
  flags: FxFlags
  /** Smoothed pointer in viewport NDC; `active` false on touch devices or when disabled. */
  pointer: { active: boolean; x: number; y: number; clientX: number; clientY: number; speed: number; idle: number }
  /** Global activity 0…1 (scroll + pointer) that lifts particle brightness. */
  energy: number
}

export interface SceneLayer {
  render(ctx: FrameContext): void
  resize(vw: number, vh: number, pixelRatio: number): void
  dispose(): void
}
