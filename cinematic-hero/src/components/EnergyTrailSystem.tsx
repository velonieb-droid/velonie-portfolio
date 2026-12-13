import { useRef } from 'react'
import { heroAssets, stageSizes, type HeroImage } from '../assets/heroAssets'
import { TIMELINE } from '../engine/clock'
import { delayUntil, useWebAnimations } from '../hooks/useWebAnimations'
import type { CSSVars } from '../types'

/*
 * energy-trail-a.png: the main light ribbon orbiting the founder. Drawn as two
 * halves from one image (top half behind him, bottom half in front) that move
 * in lockstep: a first sweep-in at 0.6 s, then a slow sweeping drift with scale
 * and opacity breathing, plus a bright glint travelling along the ribbon.
 *
 * energy-trail-b.png: a secondary ribbon high behind the founder that arrives
 * from the right at 2.2 s and drifts the opposite way on a slower cycle.
 *
 * All motion is transform/opacity via Web Animations (compositor-friendly).
 */

const EASE = 'cubic-bezier(0.45, 0, 0.55, 1)'

/** Ribbon width on the stage (.trail). The ribbon and its glint use it alike, so they share one download. */
const SIZES = stageSizes(1.12, 0.9)

interface RibbonProps {
  className: string
  image: HeroImage
  depth: number
  reducedMotion: boolean
  entrance: { at: number; from: Keyframe }
  drift: { duration: number; a: Keyframe; b: Keyframe }
  glint: { duration: number; reverse?: boolean; offset: number }
}

/**
 * Glint: a soft window slides across the ribbon while the image inside it slides
 * the opposite way by the same distance, so the highlight travels along the
 * ribbon without the ribbon itself moving. Both transforms run on the compositor.
 */
function Ribbon({ className, image, depth, reducedMotion, entrance, drift, glint }: RibbonProps) {
  const enterRef = useRef<HTMLDivElement>(null)
  const driftRef = useRef<HTMLDivElement>(null)
  const windowRef = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLImageElement>(null)
  const motion = !reducedMotion

  useWebAnimations(
    enterRef,
    (el) => [
      el.animate([{ opacity: 0, ...entrance.from }, { opacity: 1, translate: '0 0', scale: '1', rotate: '0deg' }], {
        duration: 1400,
        delay: delayUntil(entrance.at),
        easing: 'cubic-bezier(0.22, 0.8, 0.2, 1)',
        fill: 'backwards',
      }),
    ],
    motion,
  )

  useWebAnimations(
    driftRef,
    (el) => [el.animate([drift.a, drift.b], { duration: drift.duration, direction: 'alternate', iterations: Infinity, easing: EASE })],
    motion,
  )

  // Window travels across 34 % wide → offsets in its own width; the inner image counter-moves.
  const span = [glint.reverse ? '294.1%' : '-100%', glint.reverse ? '-100%' : '294.1%']
  const counter = [glint.reverse ? '-100%' : '34%', glint.reverse ? '34%' : '-100%']
  const glintTiming: KeyframeAnimationOptions = { duration: glint.duration, iterations: Infinity, easing: 'linear', delay: delayUntil(entrance.at + glint.offset) }
  useWebAnimations(
    windowRef,
    (el) => [el.animate([{ translate: `${span[0]} 0` }, { translate: `${span[1]} 0`, offset: 0.6 }, { translate: `${span[1]} 0` }], glintTiming)],
    motion,
  )
  useWebAnimations(
    innerRef,
    (el) => [el.animate([{ translate: `${counter[0]} 0` }, { translate: `${counter[1]} 0`, offset: 0.6 }, { translate: `${counter[1]} 0` }], glintTiming)],
    motion,
  )

  return (
    <div className={`layer trail ${className}`} style={{ '--depth': depth } as CSSVars} aria-hidden="true">
      <div ref={enterRef} className="trail__enter">
        <div ref={driftRef} className="trail__drift">
          <img className="trail__img" sizes={SIZES} srcSet={image.srcSet} src={image.src} width={image.width} height={image.height} alt="" decoding="async" draggable={false} />
          <div ref={windowRef} className="trail__glint">
            <img ref={innerRef} sizes={SIZES} srcSet={image.srcSet} src={image.src} width={image.width} height={image.height} alt="" decoding="async" draggable={false} />
          </div>
        </div>
      </div>
    </div>
  )
}

const TRAIL_A = {
  image: heroAssets.effects.energyTrailA,
  depth: 14,
  entrance: { at: TIMELINE.trailASweep, from: { translate: '-26% 5%', scale: '0.9', rotate: '-8deg' } },
  drift: {
    duration: 9000,
    a: { translate: '-6% 1.6%', rotate: '-4.5deg', scale: '0.95', opacity: 0.82 },
    b: { translate: '6% -1.6%', rotate: '4deg', scale: '1.05', opacity: 1 },
  },
  glint: { duration: 4200, offset: 1.4 },
}

/** Energy trail A, back half (behind the founder). */
export function EnergyTrailABack({ reducedMotion }: { reducedMotion: boolean }) {
  return <Ribbon className="trail--a trail--a-back" reducedMotion={reducedMotion} {...TRAIL_A} />
}

/** Energy trail A, front half (in front of the founder and platform). */
export function EnergyTrailAFront({ reducedMotion }: { reducedMotion: boolean }) {
  return <Ribbon className="trail--a trail--a-front" reducedMotion={reducedMotion} {...TRAIL_A} />
}

/** Energy trail B: secondary ribbon, opposite direction, slower, deeper. */
export function EnergyTrailB({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <Ribbon
      className="trail--b"
      reducedMotion={reducedMotion}
      image={heroAssets.effects.energyTrailB}
      depth={6}
      entrance={{ at: TIMELINE.trailB, from: { translate: '20% -5%', scale: '1.08', rotate: '6deg' } }}
      drift={{
        duration: 13000,
        a: { translate: '5% -1.5%', rotate: '3deg', scale: '1.02', opacity: 0.78 },
        b: { translate: '-7% 2.5%', rotate: '-5deg', scale: '0.96', opacity: 1 },
      }}
      glint={{ duration: 5600, reverse: true, offset: 1.8 }}
    />
  )
}
