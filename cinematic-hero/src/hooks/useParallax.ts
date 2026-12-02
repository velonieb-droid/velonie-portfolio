import { useEffect, type RefObject } from 'react'

interface ParallaxOptions {
  /** Turn the effect off entirely (reduced motion, debug switch). */
  enabled: boolean
  /** Easing factor per frame (0–1). Lower is smoother and slower. */
  ease?: number
}

/** Parallax only runs for a real mouse on desktop-sized viewports. */
const PARALLAX_QUERY = '(hover: hover) and (pointer: fine) and (min-width: 1024px)'

const clamp = (v: number) => Math.max(-1, Math.min(1, v))

interface Layer {
  el: HTMLElement
  depth: number
}

/**
 * Mouse parallax. Each `.layer` declares its travel in px with `--depth`. This
 * hook writes an inline `translate` on those elements directly. (Writing shared
 * custom properties on the hero would force a style recalc of every
 * descendant on every frame.) Values are clamped to ±1 × depth and eased. The
 * rAF loop runs only while easing, then stops. The pointer light gets
 * the same eased position.
 */
export function useParallax(targetRef: RefObject<HTMLElement | null>, { enabled, ease = 0.075 }: ParallaxOptions) {
  useEffect(() => {
    const el = targetRef.current
    if (!el || !enabled) return

    const mq = window.matchMedia(PARALLAX_QUERY)
    let layers: Layer[] = []
    let light: HTMLElement | null = null
    let targetX = 0
    let targetY = 0
    let x = 0
    let y = 0
    let raf = 0
    let rect = el.getBoundingClientRect()

    const collect = () => {
      layers = [...el.querySelectorAll<HTMLElement>('.layer')]
        .map((node) => ({ el: node, depth: parseFloat(getComputedStyle(node).getPropertyValue('--depth')) || 0 }))
        .filter((l) => l.depth !== 0)
      light = el.querySelector<HTMLElement>('.pointer-light')
    }

    const write = () => {
      for (const l of layers) l.el.style.translate = `${(x * l.depth).toFixed(2)}px ${(y * l.depth).toFixed(2)}px`
      if (light) light.style.translate = `${(x * rect.width * 0.5).toFixed(1)}px ${(y * rect.height * 0.5).toFixed(1)}px`
    }

    const tick = () => {
      x += (targetX - x) * ease
      y += (targetY - y) * ease
      const settled = Math.abs(targetX - x) < 0.001 && Math.abs(targetY - y) < 0.001
      if (settled) {
        x = targetX
        y = targetY
      }
      write()
      raf = settled ? 0 : requestAnimationFrame(tick)
    }

    const run = () => {
      if (!raf) raf = requestAnimationFrame(tick)
    }

    const onEnter = () => {
      rect = el.getBoundingClientRect()
      if (!layers.length) collect()
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || !mq.matches) return
      targetX = clamp(((e.clientX - rect.left) / rect.width) * 2 - 1)
      targetY = clamp(((e.clientY - rect.top) / rect.height) * 2 - 1)
      el.dataset.pointer = 'on' // lets the pointer light fade in
      run()
    }

    const onLeave = () => {
      targetX = 0
      targetY = 0
      el.dataset.pointer = 'off'
      run()
    }

    const onQueryChange = () => {
      if (!mq.matches) onLeave()
    }

    collect()
    el.addEventListener('pointerenter', onEnter)
    el.addEventListener('pointermove', onMove, { passive: true })
    el.addEventListener('pointerleave', onLeave)
    window.addEventListener('resize', onEnter, { passive: true })
    window.addEventListener('scroll', onEnter, { passive: true })
    mq.addEventListener('change', onQueryChange)

    return () => {
      cancelAnimationFrame(raf)
      el.removeEventListener('pointerenter', onEnter)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('resize', onEnter)
      window.removeEventListener('scroll', onEnter)
      mq.removeEventListener('change', onQueryChange)
      for (const l of layers) l.el.style.removeProperty('translate')
      light?.style.removeProperty('translate')
      delete el.dataset.pointer
    }
  }, [targetRef, enabled, ease])
}
