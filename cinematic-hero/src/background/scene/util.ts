import { Texture, NoColorSpace, Vector3, LinearFilter, LinearMipmapLinearFilter } from 'three'

/** Colour as raw sRGB components (shaders write them straight to the canvas). */
export const rgb = (hex: number) => new Vector3(((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255)

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))
export const smoothstep = (a: number, b: number, v: number) => {
  const x = clamp((v - a) / (b - a))
  return x * x * (3 - 2 * x)
}

/**
 * Texture from an image the hero already displays (energy trails, lens flare),
 * so the background reuses that download instead of fetching another size.
 * Falls back to loading the URL. The texture gets a plain Image of the chosen file:
 * a srcset image reports its natural size divided by its density, and a texture
 * allocated at that size would not fit the real pixels.
 */
export function textureFromPage(selector: string, fallbackSrc: string, onReady: (t: Texture) => void): () => void {
  let cancelled = false
  const shown = document.querySelector<HTMLImageElement>(selector)
  const img = new Image()
  img.decoding = 'async'
  const finish = () => {
    if (cancelled) return
    const t = new Texture(img)
    t.colorSpace = NoColorSpace
    t.minFilter = LinearMipmapLinearFilter
    t.magFilter = LinearFilter
    t.generateMipmaps = true
    t.needsUpdate = true
    onReady(t)
  }
  const load = () => {
    if (!cancelled) img.src = shown?.currentSrc || fallbackSrc
  }
  img.addEventListener('load', finish, { once: true })
  if (!shown || (shown.complete && shown.naturalWidth)) load()
  else shown.addEventListener('load', load, { once: true })
  return () => {
    cancelled = true
    shown?.removeEventListener('load', load)
    img.removeEventListener('load', finish)
  }
}
