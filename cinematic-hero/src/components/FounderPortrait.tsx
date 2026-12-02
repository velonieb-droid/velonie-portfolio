import { useRef } from 'react'
import { useImageReady } from '../hooks/useImageReady'
import { heroAssets } from '../assets/heroAssets'
import { useWebAnimations } from '../hooks/useWebAnimations'
import type { CSSVars } from '../types'

interface FounderPortraitProps {
  onLoad: () => void
  reducedMotion: boolean
}

/**
 * The approved crossed-arms founder cut-out: the composition's focal point.
 *
 * The bottom of the cut-out dissolves into the platform. A tint layer masked to
 * the founder's own silhouette adds the scene's blue platform light and cyan
 * rim, and breathes slowly so the light on him feels live. A gentle 5 px float
 * (translation only, never rotation or scaling) keeps him suspended in the scene.
 */
export function FounderPortrait({ onLoad, reducedMotion }: FounderPortraitProps) {
  const img = useImageReady(onLoad)
  const { founder } = heroAssets
  const floatRef = useRef<HTMLDivElement>(null)
  const tint: CSSVars = { '--founder-mask': `url("${founder.src}")` }

  useWebAnimations(
    floatRef,
    (el) => [
      el.animate([{ translate: '0 -5px' }, { translate: '0 5px' }], {
        duration: 7600,
        direction: 'alternate',
        iterations: Infinity,
        easing: 'cubic-bezier(0.45, 0, 0.55, 1)',
      }),
    ],
    !reducedMotion,
  )

  return (
    <div className="layer founder" style={{ '--depth': 11 } as CSSVars}>
      <div className="enter enter--founder">
        <div ref={floatRef} className="founder__float">
          <img
            ref={img.ref}
            className="founder__img"
            src={founder.src}
            crossOrigin="anonymous" /* same request mode as the CSS mask below → one download */
            width={founder.width}
            height={founder.height}
            alt=""
            fetchPriority="high"
            decoding="async"
            draggable={false}
            onLoad={img.onDone}
            onError={img.onDone}
          />
          <div className="founder__tint" style={tint} aria-hidden="true" />
        </div>
      </div>
    </div>
  )
}
