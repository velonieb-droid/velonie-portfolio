import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { BrowserScreen, LaptopFrame, PhoneFrame, PhoneScreen, RecordingVideo } from '../components/devices/DeviceFrames'
import type { Recording } from '../components/devices/devices'
import { Icon } from '../components/ui/Icon'
import { EyebrowLabel, SectionContainer, TextLink } from '../components/ui/primitives'
import { RevealOnScroll } from '../components/ui/RevealOnScroll'
import { Tabs } from '../components/ui/Tabs'
import { panelId, tabId } from '../components/ui/tabIds'
import { WebStudioLink } from '../components/ui/WebStudioLink'
import { sectionIds } from '../config/links'
import { studioProjects, studioSection, webStudio, type StudioProject } from '../content/webStudio'
import { useInView } from '../hooks/useInView'
import { useParallax } from '../hooks/useParallax'
import { useReducedMotion } from '../hooks/useReducedMotion'
import './styles/web-studio.css'

/*
 * Velonie Web Studio: one cinematic stage (angled laptop, phone in front) that
 * plays real recordings of the studio's websites, and a selector to change them.
 *
 * Media rules
 * - The page ships lazy poster images only. A <video> is created when the stage
 *   comes near the viewport, for the chosen website alone.
 * - Recordings are muted and play only while the stage is on screen. With
 *   reduced or paused motion, or Data Saver, nothing loads until Play is pressed.
 * - Changing website cross-fades: the old screens stay underneath, paused, until
 *   the new ones cover them, then unmount.
 */

const BASE = 'studio-site'
/** Matches the screen cross-fade in web-studio.css. */
const SWAP_MS = 900

type Intent = 'auto' | 'play' | 'pause'

/** The recording over its own poster image (which shows until the first frame plays, or for good). */
function Screen({ rec, video, play, onPlayingChange }: { rec: Recording; video: boolean; play: boolean; onPlayingChange?: (playing: boolean) => void }) {
  return (
    <>
      <img className="studio__poster" src={rec.poster} width={rec.width} height={rec.height} alt="" loading="lazy" decoding="async" />
      {video && <RecordingVideo rec={rec} label="" load play={play} restartToken={0} onPlayingChange={onPlayingChange} />}
    </>
  )
}

export function WebStudioSection() {
  const [currentId, setCurrentId] = useState(studioProjects[0].id)
  const [leavingId, setLeavingId] = useState<string | null>(null)
  const [intent, setIntent] = useState<Intent>('auto')
  const [playing, setPlaying] = useState(false)

  const stageRef = useRef<HTMLDivElement>(null)
  const nearRef = useRef<HTMLDivElement>(null)
  const near = useInView(nearRef, { rootMargin: '500px 0px', once: true })
  // `near` is only ever true in the browser, so navigator is safe behind it.
  const saveData = near && !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
  const onScreen = useInView(stageRef, { threshold: 0.25 })
  const reduced = useReducedMotion()
  useParallax(stageRef, { enabled: !reduced, ease: 0.05 })

  // The other posters, so the first change of website has something to fade to.
  useEffect(() => {
    if (!near || saveData) return
    for (const p of studioProjects.slice(1)) for (const rec of [p.desktop, p.mobile]) new Image().src = rec.poster
  }, [near, saveData])

  useEffect(() => {
    if (!leavingId) return
    const t = window.setTimeout(() => setLeavingId(null), SWAP_MS)
    return () => window.clearTimeout(t)
  }, [leavingId, currentId])

  const wanted = intent === 'play' || (intent === 'auto' && !reduced && !saveData)
  const play = wanted && onScreen
  // Once created, a video stays (paused) when the visitor pauses.
  const video = near && (wanted || intent === 'pause')

  const choose = (id: string) => {
    if (id === currentId) return
    setLeavingId(reduced ? null : currentId)
    setCurrentId(id)
    setPlaying(false)
  }
  const reportPlaying = useCallback((p: boolean) => setPlaying(p), [])

  const current = studioProjects.find((p) => p.id === currentId)!
  // The entering website last, so it fades in on top.
  const layers = [studioProjects.find((p) => p.id === leavingId), current].filter((p): p is StudioProject => !!p)
  const layerState = (p: StudioProject) => (p.id !== currentId ? 'leaving' : leavingId ? 'entering' : undefined)

  return (
    <SectionContainer id={sectionIds.webStudio} labelledBy="studio-title" tone="deep" className="studio">
      <RevealOnScroll variant="clip" className="studio__head">
        <EyebrowLabel>{webStudio.name}</EyebrowLabel>
        <h2 id="studio-title" className="studio__title">
          <span>{studioSection.titleLines[0]}</span> <span>{studioSection.titleLines[1]}</span>
        </h2>
      </RevealOnScroll>
      <RevealOnScroll variant="rise" className="studio__lead">
        <p className="studio__intro">{studioSection.intro}</p>
        <div className="studio__actions">
          <WebStudioLink location="homepage_section" className="btn btn--primary" iconSize={18}>
            <span>{studioSection.primary}</span>
          </WebStudioLink>
          <WebStudioLink location="homepage_section" to="work" className="btn btn--ghost" iconSize={18}>
            <span>{studioSection.secondary}</span>
          </WebStudioLink>
        </div>
      </RevealOnScroll>

      <div ref={nearRef} className="studio__show" style={{ '--studio-light': current.light } as CSSProperties}>
        <div role="tabpanel" id={panelId(BASE, currentId)} aria-labelledby={tabId(BASE, currentId)} tabIndex={0} className="studio__panel">
          <p className="visually-hidden">{`${current.name}: ${current.type} website, shown playing on a laptop and a phone.`}</p>
          <div ref={stageRef} className="studio__stage" aria-hidden="true">
            <div className="studio__light" />
            <div className="studio__floor" />
            <div className="studio__laptop layer" style={{ '--depth': 10 } as CSSProperties}>
              <div className="studio__tilt studio__tilt--laptop">
                <LaptopFrame sizes="(min-width: 1280px) 960px, 100vw">
                  {layers.map((p) => (
                    <div key={p.id} className="studio__layer" data-state={layerState(p)}>
                      <BrowserScreen address={p.address} ratio={`${p.desktop.width} / ${p.desktop.height}`}>
                        <Screen rec={p.desktop} video={video} play={play && p.id === currentId} onPlayingChange={p.id === currentId ? reportPlaying : undefined} />
                      </BrowserScreen>
                    </div>
                  ))}
                </LaptopFrame>
              </div>
            </div>
            <div className="studio__phone layer" style={{ '--depth': 22 } as CSSProperties}>
              <div className="studio__tilt studio__tilt--phone">
                <PhoneFrame sizes="(min-width: 1280px) 260px, 32vw">
                  {layers.map((p) => (
                    <div key={p.id} className="studio__layer" data-state={layerState(p)} style={{ '--phone-bar': p.phoneBar, '--phone-ink': p.phoneInk } as CSSProperties}>
                      <PhoneScreen ratio={`${p.mobile.width} / ${p.mobile.height}`}>
                        <Screen rec={p.mobile} video={video} play={play && p.id === currentId} />
                      </PhoneScreen>
                    </div>
                  ))}
                </PhoneFrame>
              </div>
            </div>
          </div>
        </div>

        <Tabs
          idBase={BASE}
          label="Choose a website"
          className="studio__tabs"
          value={currentId}
          onChange={choose}
          items={studioProjects.map((p) => ({
            id: p.id,
            label: (
              <>
                <span className="studio__tab-type">{p.type}</span> <span className="studio__tab-name">{p.name}</span> <span className="studio__tab-desc">{p.description}</span>
              </>
            ),
          }))}
        />

        <div className="studio__foot">
          {/* Phones only: the selector there shows names, so the chosen website's description goes here. */}
          <p className="studio__desc">{current.description}</p>
          <TextLink href={current.demo} className="studio__demo">
            {`Open the ${current.name} demo`}
          </TextLink>
          <p className="studio__disclosure">{studioSection.disclosure}</p>
          <button type="button" className="studio__play" onClick={() => setIntent(playing ? 'pause' : 'play')} aria-label={playing ? 'Pause the website recordings' : 'Play the website recordings'}>
            <Icon name={playing ? 'pause' : 'play'} size={16} />
            <span aria-hidden="true">{playing ? 'Pause' : 'Play'}</span>
          </button>
        </div>
      </div>
    </SectionContainer>
  )
}
