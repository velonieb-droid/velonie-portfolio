import { useSyncExternalStore } from 'react'

/**
 * Per-layer on/off switches. Everything defaults to on. Only the dev-only debug
 * panel (`?debug=1`) changes them, so each visual layer can be checked alone.
 */
export const FX_KEYS = [
  'wave',
  'particles',
  'trailA',
  'trailB',
  'particleTexture',
  'lensFlare',
  'waveTexture',
  'panels',
  'platformLight',
  'mouse',
] as const

export type FxKey = (typeof FX_KEYS)[number]
export type FxFlags = Readonly<Record<FxKey, boolean>>

export const FX_LABELS: Record<FxKey, string> = {
  wave: 'WebGL wave field',
  particles: 'Live particles',
  trailA: 'Energy trail A',
  trailB: 'Energy trail B',
  particleTexture: 'Particle texture',
  lensFlare: 'Lens flare',
  waveTexture: 'Wave-grid texture',
  panels: 'Glass panels',
  platformLight: 'Platform lighting',
  mouse: 'Mouse interaction',
}

let flags: FxFlags = Object.fromEntries(FX_KEYS.map((k) => [k, true])) as FxFlags
const listeners = new Set<() => void>()

export const fxFlags = {
  get: () => flags,
  set(key: FxKey, value: boolean) {
    if (flags[key] === value) return
    flags = { ...flags, [key]: value }
    listeners.forEach((l) => l())
  },
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
}

export function useFxFlags(): FxFlags {
  return useSyncExternalStore(fxFlags.subscribe, fxFlags.get, fxFlags.get)
}

/** `data-fx-*` attributes so CSS can hide DOM layers (with visibility, never display). */
export function fxDataAttributes(f: FxFlags): Record<string, string> {
  return Object.fromEntries(FX_KEYS.map((k) => [`data-fx-${k.toLowerCase()}`, f[k] ? 'on' : 'off']))
}
