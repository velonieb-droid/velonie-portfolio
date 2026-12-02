import type { TrimmedImage as TrimmedImageAsset } from '../assets/heroAssets'
import type { CSSVars } from '../types'

interface TrimmedImageProps {
  image: TrimmedImageAsset
  alt: string
  /** Rendered height of the visible artwork (any CSS length). */
  height: string
  className?: string
}

/**
 * Shows only the visible artwork of a padded logo file by cropping its
 * transparent margins. The image keeps its natural aspect ratio. It is never
 * stretched, recoloured or redrawn.
 */
export function TrimmedImage({ image, alt, height, className }: TrimmedImageProps) {
  const { trim } = image
  const aspect = (trim.w * image.width) / (trim.h * image.height)

  const frame: CSSVars = { '--trim-h': height, '--trim-aspect': aspect.toFixed(4) }
  const img: CSSVars = {
    width: `${(100 / trim.w).toFixed(3)}%`,
    left: `${((-trim.x / trim.w) * 100).toFixed(3)}%`,
    top: `${((-trim.y / trim.h) * 100).toFixed(3)}%`,
  }

  return (
    <span className={`trimmed${className ? ` ${className}` : ''}`} style={frame}>
      <img src={image.src} width={image.width} height={image.height} alt={alt} style={img} decoding="async" draggable={false} />
    </span>
  )
}
