import { Fragment, useEffect, useRef, useState, type CSSProperties } from 'react'
import { PrimaryButton, SecondaryButton } from '../../../components/ui/primitives'
import { Breadcrumbs } from '../../../design-system/components'
import { homeCrumb } from '../../../design-system/templates'
import { useParallax } from '../../../hooks/useParallax'
import { useReducedMotion } from '../../../hooks/useReducedMotion'
import { useInView } from '../../../hooks/useInView'
import { backdrop, ids, intro, portfolio } from '../data/content'
import { BrowserScreen, LaptopFrame, PhoneFrame, PhoneScreen, RecordingVideo } from '../../../components/devices/DeviceFrames'
import { projectCta } from '../analytics'

/*
 * Cinematic intro. One CSS timeline (website-development.css, "Intro"):
 *   0.0 s backdrop fades in and settles  · 0.5 s particle mesh · 0.7 s particles
 *   0.9 s light trails draw · 1.0 s headline words rise from their masks
 *   1.6 s supporting text · 1.85 s CTAs · 1.4–1.7 s devices enter
 * Mouse parallax (desktop only) reuses the site's useParallax on `.layer`
 * elements. The page-wide WebGL environment stays the only canvas; this
 * section only asks it for the "projects" atmosphere. Reduced or paused
 * motion: everything is shown at once, no loops, no parallax.
 *
 * The devices play the HVAC recordings (muted, looping). Their files attach
 * only after the devices have entered (~2 s), so they never compete with the
 * backdrop and headline; until then, and under reduced motion or Data Saver,
 * the poster frame shows. Playback pauses while the intro is off-screen.
 */

/** After the devices' entry animation (1.4–1.7 s + 0.9 s). */
const RECORDING_DELAY_MS = 2200

/** Deterministic particles (identical on the server and in the browser). */
const PARTICLES = Array.from({ length: 34 }, (_, i) => {
  const r = (n: number) => {
    const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453
    return x - Math.floor(x)
  }
  return {
    x: (r(1) * 100).toFixed(2),
    y: (r(2) * 100).toFixed(2),
    s: (1.5 + r(3) * 2.5).toFixed(2),
    d: (0.7 + r(4) * 1.4).toFixed(2),
    t: (7 + r(5) * 9).toFixed(2),
  }
})

/** Light trails: a faint ribbon that draws in, plus a pulse of light travelling along it. */
const TRAILS = [
  { d: 'M-60 720 C 300 600, 520 820, 860 700 S 1380 520, 1680 610', grad: 'wd-trail-a' },
  { d: 'M-80 820 C 260 760, 640 900, 980 790 S 1440 700, 1700 760', grad: 'wd-trail-b' },
  { d: 'M-40 180 C 240 90, 420 260, 700 150 S 1120 60, 1660 200', grad: 'wd-trail-a' },
]

const hvac = portfolio[0]

/** Headline words rise one after another from 1.0 s (75 ms apart). */
const WORD_DELAYS = (() => {
  let n = 0
  return intro.titleLines.map((line) => line.map(() => `${(1 + n++ * 0.075).toFixed(3)}s`))
})()

export function CinematicIntro() {
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  useParallax(ref, { enabled: !reduced, ease: 0.06 })
  const inView = useInView(ref) // also sets data-inview: CSS loops pause when the intro is scrolled away
  const [loadRecordings, setLoadRecordings] = useState(false)

  useEffect(() => {
    if (reduced) return
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
    if (saveData) return
    const t = window.setTimeout(() => setLoadRecordings(true), RECORDING_DELAY_MS)
    return () => window.clearTimeout(t)
  }, [reduced])

  const playRecordings = loadRecordings && inView && !reduced

  return (
    <header ref={ref} id={ids.intro} className="wd-intro" data-atmos="projects" aria-labelledby="wd-title">
      <div className="wd-intro__backdrop" aria-hidden="true">
        <div className="wd-intro__photo layer" style={{ '--depth': -8 } as CSSProperties}>
          <img
            src={backdrop.src}
            srcSet={`${backdrop.small!.src} ${backdrop.small!.width}w, ${backdrop.src} ${backdrop.width}w`}
            sizes="100vw"
            width={backdrop.width}
            height={backdrop.height}
            alt=""
            fetchPriority="high"
            decoding="async"
          />
        </div>
        <div className="wd-intro__mesh layer" style={{ '--depth': -14 } as CSSProperties} />
        <svg className="wd-intro__trails layer" style={{ '--depth': 10 } as CSSProperties} viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="wd-trail-a" x1="0" x2="1">
              <stop offset="0" stopColor="#00c8ff" stopOpacity="0" />
              <stop offset="0.45" stopColor="#8ceaff" stopOpacity="0.95" />
              <stop offset="1" stopColor="#086eff" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="wd-trail-b" x1="1" x2="0">
              <stop offset="0" stopColor="#086eff" stopOpacity="0" />
              <stop offset="0.5" stopColor="#00c8ff" stopOpacity="0.85" />
              <stop offset="1" stopColor="#8ceaff" stopOpacity="0" />
            </linearGradient>
          </defs>
          {TRAILS.map((t, i) => (
            <g key={i} className={`wd-trail wd-trail--${i + 1}`}>
              <path className="wd-trail__base" d={t.d} stroke={`url(#${t.grad})`} pathLength={1} />
              <path className="wd-trail__pulse" d={t.d} pathLength={1} />
            </g>
          ))}
        </svg>
        <div className="wd-intro__particles">
          {PARTICLES.map((p, i) => (
            <i key={i} style={{ '--x': `${p.x}%`, '--y': `${p.y}%`, '--s': `${p.s}px`, '--d': `${p.d}s`, '--t': `${p.t}s` } as CSSProperties} />
          ))}
        </div>
        <div className="wd-intro__scrim" />
      </div>

      <div className="wd-intro__inner">
        <div className="wd-intro__copy">
          <div className="wd-intro__crumbs wd-in" style={{ '--in': '0.85s' } as CSSProperties}>
            <Breadcrumbs items={[homeCrumb, { label: 'Website Development' }]} />
          </div>
          <p className="eyebrow wd-in" style={{ '--in': '0.95s' } as CSSProperties}>
            {intro.eyebrow}
          </p>
          <h1 id="wd-title" className="wd-intro__title">
            {intro.titleLines.map((line, li) => (
              <span key={li} className={`wd-intro__line${li === 1 ? ' wd-intro__line--accent' : ''}`}>
                {line.map((w, wi) => (
                  // The space stays outside the inline-block mask (trailing spaces inside one collapse).
                  <Fragment key={wi}>
                    <span className="wd-word">
                      <span className="wd-word__in" style={{ '--in': WORD_DELAYS[li][wi] } as CSSProperties}>
                        {w}
                      </span>
                    </span>
                    {wi < line.length - 1 ? ' ' : ''}
                  </Fragment>
                ))}
                {li < intro.titleLines.length - 1 ? ' ' : ''}
              </span>
            ))}
          </h1>
          <p className="wd-intro__lede wd-in" style={{ '--in': '1.6s' } as CSSProperties}>
            {intro.lede}
          </p>
          <div className="wd-intro__actions wd-in" style={{ '--in': '1.85s' } as CSSProperties}>
            <PrimaryButton href={intro.primary.href} icon="arrowRight">
              {intro.primary.label}
            </PrimaryButton>
            <SecondaryButton href={intro.secondary.href} event={projectCta('intro')}>
              {intro.secondary.label}
            </SecondaryButton>
          </div>
          <ul className="wd-intro__signals wd-in" style={{ '--in': '2.05s' } as CSSProperties} aria-label="Included in every build">
            {intro.signals.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>

        {/* Decorative preview of the HVAC build, playing (the interactive version with controls is in #portfolio). */}
        <div className="wd-intro__devices" aria-hidden="true">
          <div className="wd-intro__halo layer" style={{ '--depth': 6 } as CSSProperties} />
          <div className="wd-intro__laptop layer" style={{ '--depth': 14 } as CSSProperties}>
            <div className="wd-intro__enter" style={{ '--in': '1.4s' } as CSSProperties}>
              <LaptopFrame sizes="(min-width: 1024px) 46vw, 92vw" priority>
                <BrowserScreen address={hvac.address} ratio={`${hvac.desktop.width} / ${hvac.desktop.height}`}>
                  <RecordingVideo rec={hvac.desktop} label={`${hvac.tab}, desktop screen recording`} load={loadRecordings} play={playRecordings} restartToken={0} />
                </BrowserScreen>
              </LaptopFrame>
            </div>
          </div>
          <div className="wd-intro__phone layer" style={{ '--depth': 26 } as CSSProperties}>
            <div className="wd-intro__enter wd-intro__enter--phone" style={{ '--in': '1.7s' } as CSSProperties}>
              <PhoneFrame sizes="(min-width: 1024px) 14vw, 30vw" priority>
                <PhoneScreen ratio={`${hvac.mobile.width} / ${hvac.mobile.height}`}>
                  <RecordingVideo rec={hvac.mobile} label={`${hvac.tab}, mobile screen recording`} load={loadRecordings} play={playRecordings} restartToken={0} />
                </PhoneScreen>
              </PhoneFrame>
            </div>
          </div>
        </div>
      </div>

      <a className="wd-intro__cue wd-in" style={{ '--in': '2.3s' } as CSSProperties} href={`#${ids.showcase}`}>
        <span className="visually-hidden">Skip to the showreel</span>
        <span className="wd-intro__cue-line" aria-hidden="true" />
      </a>
    </header>
  )
}
