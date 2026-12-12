/* Device mockups shared by the homepage's studio section and /website-development/. */

const IMG = '/images/website-development'

export interface Img {
  src: string
  width: number
  height: number
  /** Smaller variant for srcset (same aspect). */
  small?: { src: string; width: number }
}

export interface Recording {
  src: string
  /** Smaller AV1 encode of the same recording, for browsers that can play it. */
  av1?: string
  poster: string
  width: number
  height: number
}

/**
 * Device frames. Both PNG originals have a fully transparent screen opening
 * (alpha 0), measured in source pixels; the website recordings sit behind the
 * frame, inside these rectangles.
 */
export const devices = {
  laptop: {
    img: { src: `${IMG}/devices/laptop-mockup.webp`, width: 1536, height: 1024, small: { src: `${IMG}/devices/laptop-mockup-half.webp`, width: 768 } } as Img,
    // Screen opening: x 183–1352, y 88–765 (1170 × 678 px), ~12 px corner radius.
    screen: { x: 183, y: 88, w: 1170, h: 678 },
  },
  phone: {
    img: { src: `${IMG}/devices/smartphone-mockup.webp`, width: 1024, height: 1536, small: { src: `${IMG}/devices/smartphone-mockup-half.webp`, width: 512 } } as Img,
    // Screen opening: x 159–864, y 50–1481 (706 × 1432 px), ~100 px corner radius. Dynamic Island stays opaque.
    screen: { x: 159, y: 50, w: 706, h: 1432 },
  },
} as const
