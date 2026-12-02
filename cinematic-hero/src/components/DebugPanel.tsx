import { useEffect, useRef, useState } from 'react'
import { FX_KEYS, FX_LABELS, fxFlags, useFxFlags } from '../engine/fxFlags'

/**
 * Development-only layer switches, opened with `?debug=1`. Never bundled in
 * production: HeroSection imports it behind `import.meta.env.DEV`.
 */
export default function DebugPanel({ webgl }: { webgl: boolean }) {
  const flags = useFxFlags()
  const [fps, setFps] = useState(0)
  const frames = useRef(0)

  useEffect(() => {
    let raf = 0
    const tick = () => {
      frames.current++
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    const id = window.setInterval(() => {
      setFps(frames.current)
      frames.current = 0
    }, 1000)
    return () => {
      cancelAnimationFrame(raf)
      window.clearInterval(id)
    }
  }, [])

  return (
    <aside className="fx-debug" aria-label="Effects debug controls">
      <p className="fx-debug__title">
        FX debug <span>{fps} fps</span>
      </p>
      <p className="fx-debug__meta">WebGL: {webgl ? 'on' : 'unavailable → CSS fallback'}</p>
      <ul>
        {FX_KEYS.map((k) => (
          <li key={k}>
            <label>
              <input type="checkbox" checked={flags[k]} onChange={(e) => fxFlags.set(k, e.target.checked)} />
              {FX_LABELS[k]}
            </label>
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => window.location.reload()}>
        Replay entrance
      </button>
    </aside>
  )
}
