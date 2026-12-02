let support: boolean | null = null

/**
 * Cached WebGL2 availability probe (Three.js r187 renders with WebGL2 only).
 * Lives apart from the Three.js code so checking support never pulls the
 * engine into the main bundle. The probe context is released immediately.
 */
export function isWebGLAvailable(): boolean {
  if (support !== null) return support
  if (typeof document === 'undefined') return false // prerender: never cache a server answer
  try {
    const c = document.createElement('canvas')
    const gl = c.getContext('webgl2')
    support = !!gl
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
  } catch {
    support = false
  }
  return support
}
