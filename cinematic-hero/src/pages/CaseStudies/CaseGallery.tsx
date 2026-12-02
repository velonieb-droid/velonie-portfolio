import { Figure, Section } from '../../design-system/components'
import type { Rich } from '../../design-system/RichText'
import type { ImageRef } from '../../design-system/types'
import type { AtmosphereKey } from '../../background/atmosphere'

export interface GalleryData {
  id?: string
  eyebrow?: string
  title?: string
  intro?: Rich | Rich[]
  atmos?: AtmosphereKey
  images: ImageRef[]
}

/** Several captioned screenshots side by side (the design system's image block holds one). */
export function CaseGallery({ id, eyebrow, title, intro, atmos, images }: GalleryData) {
  return (
    <Section id={id} eyebrow={eyebrow} title={title} intro={intro} atmos={atmos}>
      <ul className="cs-gallery" role="list">
        {images.map((image) => (
          <li key={image.src} className="cs-gallery__item">
            <Figure image={image} />
          </li>
        ))}
      </ul>
    </Section>
  )
}
