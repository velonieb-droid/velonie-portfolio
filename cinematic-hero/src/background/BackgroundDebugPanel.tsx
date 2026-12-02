import { useEffect, useState } from 'react'
import { DEFAULT_SETTINGS, diagnostics, updateBackgroundSettings, useBackgroundSettings, type BackgroundSettings } from './store'

/**
 * Development-only background controls, opened with `?debug=background`.
 * GlobalCinematicBackground imports it behind `import.meta.env.DEV`, so it is
 * never part of a production build. Diagnostics are polled at 5 Hz from the
 * render loop's plain object; nothing re-renders per frame or per scroll event.
 */
const TOGGLES: [keyof BackgroundSettings, string][] = [
  ['wave', 'Wave field'],
  ['particles', 'Particles'],
  ['trails', 'Energy trails'],
  ['mouse', 'Mouse interaction'],
  ['scroll', 'Scroll interaction'],
]

const SLIDERS: [keyof BackgroundSettings, string, number, number][] = [
  ['waveIntensity', 'Wave intensity', 0, 2],
  ['scrollSensitivity', 'Scroll sensitivity', 0, 3],
  ['particleDensity', 'Particle density', 0, 1],
  ['ambient', 'Ambient lighting', 0, 2],
]

const dirLabel = (d: number) => (d > 0 ? 'down ↓' : d < 0 ? 'up ↑' : '—')

export default function BackgroundDebugPanel({ webgl }: { webgl: boolean }) {
  const settings = useBackgroundSettings()
  const [d, setD] = useState({ ...diagnostics })
  const [open, setOpen] = useState(true)

  useEffect(() => {
    const id = window.setInterval(() => setD({ ...diagnostics }), 200)
    return () => window.clearInterval(id)
  }, [])

  return (
    <aside className="bg-debug" aria-label="Background debug controls" data-open={open}>
      <div className="bg-debug__head">
        <p className="bg-debug__title">Background debug</p>
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open}>
          {open ? 'Hide' : 'Show'}
        </button>
      </div>
      {open && (
        <>
          <dl className="bg-debug__stats">
            <dt>WebGL</dt>
            <dd>{webgl ? `on · dpr ${d.dpr}` : 'off → CSS fallback'}</dd>
            <dt>Loop</dt>
            <dd>
              {d.mode} · {d.running ? `${d.fps} fps · ${d.frameMs} ms` : 'stopped'}
            </dd>
            <dt>Scroll</dt>
            <dd>
              {dirLabel(d.scrollDirection)} · {d.scrollVelocity} px/s
            </dd>
            <dt>Pointer</dt>
            <dd>{d.pointerActive ? `${d.pointerX.toFixed(2)}, ${d.pointerY.toFixed(2)}` : 'inactive'}</dd>
            <dt>Section</dt>
            <dd>
              #{d.section} → {d.atmosphere}
            </dd>
            <dt>Hero mix</dt>
            <dd>{d.heroMix}</dd>
            <dt>Travel</dt>
            <dd>
              {d.travel.toFixed(2)} · flow {d.flow.toFixed(2)}
            </dd>
          </dl>
          <ul className="bg-debug__toggles">
            {TOGGLES.map(([k, label]) => (
              <li key={k}>
                <label>
                  <input type="checkbox" checked={settings[k] as boolean} onChange={(e) => updateBackgroundSettings({ [k]: e.target.checked })} />
                  {label}
                </label>
              </li>
            ))}
          </ul>
          <div className="bg-debug__sliders">
            {SLIDERS.map(([k, label, min, max]) => (
              <label key={k}>
                <span>
                  {label} <output>{(settings[k] as number).toFixed(2)}</output>
                </span>
                <input type="range" min={min} max={max} step={0.05} value={settings[k] as number} onChange={(e) => updateBackgroundSettings({ [k]: Number(e.target.value) })} />
              </label>
            ))}
          </div>
          <button type="button" onClick={() => updateBackgroundSettings(DEFAULT_SETTINGS)}>
            Reset to defaults
          </button>
        </>
      )}
    </aside>
  )
}
