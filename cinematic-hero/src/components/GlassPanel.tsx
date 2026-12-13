import { useRef } from 'react'
import { stageSizes, type HeroImage } from '../assets/heroAssets'
import { TIMELINE } from '../engine/clock'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { useWebAnimations } from '../hooks/useWebAnimations'
import { tierDepth, type PanelId, type PanelLayout } from '../panels/panelLayout'
import type { CSSVars } from '../types'

interface GlassPanelProps {
  id: PanelId
  image: HeroImage
  layout: PanelLayout
}

const pct = (n: number) => `${n}%`
/** A transparent pixel: phones never show some panels, so they should not download them. */
const EMPTY = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='
const PERSPECTIVE = 'perspective(1000px)'

/**
 * One floating glass interface panel.
 *
 * PREVIEW: renders the approved WebP reference image. The final build replaces
 * the <img> with an editable HTML/CSS/SVG reconstruction. The wrapper layers
 * stay the same: position + parallax → staged entrance → 3D float/sway →
 * travelling edge light.
 */
export function GlassPanel({ id, image, layout }: GlassPanelProps) {
  const { desktop, tablet, mobile, tilt, float, tier, order } = layout
  const bodyRef = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()

  // Independent 3D float: each panel has its own period, phase, lift and sway.
  useWebAnimations(
    bodyRef,
    (el) => {
      const pose = (s: number) =>
        `${PERSPECTIVE} rotateY(${tilt.y + float.swayY * s}deg) rotateZ(${tilt.z + float.swayZ * s}deg) translate3d(0, ${(float.amplitude / 2) * s}px, 0)`
      return [
        el.animate([{ transform: pose(-1) }, { transform: pose(1) }], {
          duration: float.duration * 1000,
          delay: -float.delay * 1000,
          direction: 'alternate',
          iterations: Infinity,
          easing: 'cubic-bezier(0.45, 0, 0.55, 1)',
        }),
      ]
    },
    !reducedMotion,
  )

  const style: CSSVars = {
    '--x': pct(desktop.x),
    '--y': pct(desktop.y),
    '--w': pct(desktop.w),
    '--tx': tablet ? pct(tablet.x) : undefined,
    '--ty': tablet ? pct(tablet.y) : undefined,
    '--tw': tablet ? pct(tablet.w) : undefined,
    '--mx': mobile ? pct(mobile.x) : undefined,
    '--my': mobile ? pct(mobile.y) : undefined,
    '--mw': mobile ? pct(mobile.w) : undefined,
    '--depth': tierDepth[tier],
    '--ry': `${tilt.y}deg`,
    '--rz': `${tilt.z}deg`,
    '--enter-at': `${TIMELINE.panelsStart + order * TIMELINE.panelsStagger}s`,
    '--edge-dur': `${5.5 + order * 0.7}s`,
    '--edge-delay': `${-order * 1.3}s`,
  }

  return (
    <div
      className={`layer glass-panel glass-panel--${tier}`}
      data-panel={id}
      data-tablet={tablet ? undefined : 'hidden'}
      data-mobile={mobile ? undefined : 'hidden'}
      style={style}
    >
      <div className="enter enter--panel">
        <div ref={bodyRef} className="glass-panel__body">
          <picture>
            {!mobile && <source media="(max-width: 600px)" srcSet={EMPTY} width={image.width} height={image.height} />}
            <img
              sizes={stageSizes(desktop.w / 100, (mobile ?? desktop).w / 100)}
              srcSet={image.srcSet}
              src={image.src}
              width={image.width}
              height={image.height}
              alt=""
              loading="lazy"
              decoding="async"
              fetchPriority="low"
              draggable={false}
            />
          </picture>
          {/* Light travelling along the panel's own border (inset/radius measured from the artwork) */}
          <div className="glass-panel__edge" aria-hidden="true">
            <div className="glass-panel__edge-spin" />
          </div>
        </div>
      </div>
    </div>
  )
}
