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
 * so the background reuses the decoded image instead of downloading it again
 * in a different request mode. Falls back to loading the URL.
 */
export function textureFromPage(selector: string, fallbackSrc: string, onReady: (t: Texture) => void): () => void {
  let cancelled = false
  const img = document.querySelector<HTMLImageElement>(selector) ?? Object.assign(new Image(), { src: fallbackSrc, decoding: 'async' })
  const finish = () => {
    if (cancelled || !img.naturalWidth) return
    const t = new Texture(img)
    t.colorSpace = NoColorSpace
    t.minFilter = LinearMipmapLinearFilter
    t.magFilter = LinearFilter
    t.generateMipmaps = true
    t.needsUpdate = true
    onReady(t)
  }
  if (img.complete && img.naturalWidth) queueMicrotask(finish)
  else img.addEventListener('load', finish, { once: true })
  return () => {
    cancelled = true
    img.removeEventListener('load', finish)
  }
}
