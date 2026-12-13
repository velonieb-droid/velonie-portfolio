import { useRef } from 'react'
import { heroAssets, stageSizes } from '../assets/heroAssets'
import { TIMELINE } from '../engine/clock'
import { delayUntil, useWebAnimations } from '../hooks/useWebAnimations'
import type { CSSVars } from '../types'

/*
 * Light that is not geometry:
 *   PointerLight     - soft key light that follows the mouse (hero level, desktop only)
 *   PlatformLighting - rotating light sweep, breathing glow and emitted pulse rings on the stage disc
 *   LensFlareSweep   - lens-flare.png: a resting rim flare that breathes, plus a cinematic
 *                      horizontal sweep (first at 2.0 s, then every 13 s)
 */

/** Follows the smoothed parallax pointer (--px/--py). Fades in on first mouse move. */
export function PointerLight() {
  return <div className="pointer-light" aria-hidden="true" />
}

/** Disc lighting, rendered inside the platform's back layer so the founder stays in front of it. */
export function PlatformLighting() {
  return (
    <div className="platform-light" aria-hidden="true">
      <div className="platform-light__glow" />
      <div className="platform-light__disc">
        <div className="platform-light__sweep" />
        <div className="platform-light__sweep platform-light__sweep--counter" />
      </div>
      <div className="platform-light__disc platform-light__disc--pulse">
        <div className="platform-light__pulse" />
      </div>
    </div>
  )
}

export function LensFlareSweep({ reducedMotion }: { reducedMotion: boolean }) {
  const { lensFlare } = heroAssets.effects
  const restRef = useRef<HTMLDivElement>(null)
  const sweepRef = useRef<HTMLDivElement>(null)
  const motion = !reducedMotion

  useWebAnimations(
    restRef,
    (el) => {
      // Fade in after the first sweep passes, ending on the loop's first pose; then breathe.
      const fadeAt = TIMELINE.flareSweep + 0.9
      const fadeMs = 1200
      return [
        el.animate([{ opacity: 0, scale: '0.9 0.9' }, { opacity: 1, scale: '1.12 1' }], {
          duration: fadeMs,
          delay: delayUntil(fadeAt),
          fill: 'both',
          easing: 'ease-out',
        }),
        el.animate(
          [
            { scale: '1.12 1', opacity: 1 },
            { scale: '0.9 0.9', opacity: 0.6 },
          ],
          { duration: 5200, delay: delayUntil(fadeAt) + fadeMs, direction: 'alternate', iterations: Infinity, easing: 'cubic-bezier(0.45, 0, 0.55, 1)' },
        ),
      ]
    },
    motion,
  )

  useWebAnimations(
    sweepRef,
    (el) => [
      el.animate(
        [
          { translate: '-62% 0', opacity: 0, scale: '0.8 1' },
          { translate: '-30% 0', opacity: 0.95, scale: '1.15 1', offset: 0.05 },
          { translate: '38% 0', opacity: 0.85, scale: '1.15 1', offset: 0.17 },
          { translate: '62% 0', opacity: 0, scale: '0.8 1', offset: 0.21 },
          { translate: '62% 0', opacity: 0, scale: '0.8 1' },
        ],
        { duration: 13000, delay: delayUntil(TIMELINE.flareSweep), iterations: Infinity, easing: 'linear', fill: 'backwards' },
      ),
    ],
    motion,
  )

  const img = <img sizes={stageSizes(1.2, 0.9)} srcSet={lensFlare.srcSet} src={lensFlare.src} width={lensFlare.width} height={lensFlare.height} alt="" decoding="async" draggable={false} />

  return (
    <>
      <div className="layer flare flare--rest" style={{ '--depth': 16 } as CSSVars} aria-hidden="true">
        <div ref={restRef} className="flare__inner">
          {img}
        </div>
      </div>
      <div className="layer flare flare--sweep" style={{ '--depth': 22 } as CSSVars} aria-hidden="true">
        <div ref={sweepRef} className="flare__inner">
          {img}
        </div>
      </div>
    </>
  )
}
