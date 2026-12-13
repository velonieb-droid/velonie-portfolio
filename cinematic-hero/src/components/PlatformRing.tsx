import { useImageReady } from '../hooks/useImageReady'
import { heroAssets, stageSizes } from '../assets/heroAssets'
import type { CSSVars } from '../types'
import { PlatformLighting } from './CinematicLighting'

interface PlatformRingProps {
  /**
   * The platform is drawn twice from the same file (one download): the back
   * half sits behind the founder and the front rim in front, so the founder
   * stands *inside* the ring rather than on top of a flat image.
   */
  half: 'back' | 'front'
  onLoad?: () => void
}

export function PlatformRing({ half, onLoad }: PlatformRingProps) {
  const img = useImageReady(onLoad)
  const { platformRing } = heroAssets
  const sizes = stageSizes(0.94, 0.92) // the same for all three copies, so they share one download
  const depth: CSSVars = { '--depth': 9 }

  return (
    <div className={`layer platform platform--${half}`} style={depth}>
      <div className="enter enter--platform">
        {half === 'back' && (
          <>
            <div className="platform__floor-light" />
            {/* Mirror image on the glossy floor */}
            <img className="platform__reflection" sizes={sizes} srcSet={platformRing.srcSet} src={platformRing.src} width={platformRing.width} height={platformRing.height} alt="" decoding="async" draggable={false} />
          </>
        )}
        <img
          ref={img.ref}
          className="platform__img"
          sizes={sizes}
          srcSet={platformRing.srcSet}
          src={platformRing.src}
          width={platformRing.width}
          height={platformRing.height}
          alt=""
          decoding="async"
          fetchPriority={half === 'back' ? 'high' : 'auto'}
          draggable={false}
          onLoad={img.onDone}
          onError={img.onDone}
        />
        {half === 'back' && <PlatformLighting />}
      </div>
    </div>
  )
}
