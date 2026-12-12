import { useCallback, useRef, useState } from 'react'
import { Icon } from '../../../components/ui/Icon'
import { Tabs } from '../../../components/ui/Tabs'
import { panelId, tabId } from '../../../components/ui/tabIds'
import { useInView } from '../../../hooks/useInView'
import { useReducedMotion } from '../../../hooks/useReducedMotion'
import { deviceModes, ids, portfolio, work, type DeviceMode, type Industry } from '../data/content'
import { BrowserScreen, LaptopFrame, PhoneFrame, PhoneScreen, RecordingVideo } from '../../../components/devices/DeviceFrames'
import { Segmented, WdHeading, WdSection } from './parts'
import { wdTrack } from '../analytics'

/*
 * Interactive portfolio: the HVAC and plumbing builds as real screen
 * recordings inside the supplied laptop and phone frames.
 *
 * Playback rules
 * - Sources attach only when the section comes near the viewport (posters before).
 * - Only the devices on show have a <video> at all; switching industry remounts
 *   them (the old ones stop and unload). No hidden video ever plays.
 * - Muted previews play only while the stage is on screen, and never on their
 *   own with reduced/paused motion: the visitor presses Play.
 * - Play/Pause and Restart control every visible recording.
 */

type Intent = 'auto' | 'play' | 'pause'
const BASE = 'wd-industry'

export function InteractivePortfolio() {
  const [industry, setIndustry] = useState<Industry>('hvac')
  const [mode, setMode] = useState<DeviceMode>('both')
  const [intent, setIntent] = useState<Intent>('auto')
  const [restart, setRestart] = useState(0)
  const [live, setLive] = useState<Record<string, boolean>>({})

  const nearRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const near = useInView(nearRef, { rootMargin: '400px 0px', once: true })
  const onScreen = useInView(stageRef, { threshold: 0.3 })
  const reduced = useReducedMotion()

  const project = portfolio.find((p) => p.id === industry)!
  const showLaptop = mode !== 'mobile'
  const showPhone = mode !== 'desktop'
  const play = onScreen && (intent === 'play' || (intent === 'auto' && !reduced))
  const anyPlaying = Object.values(live).some(Boolean)

  const reportLaptop = useCallback((p: boolean) => setLive((cur) => (cur.laptop === p ? cur : { ...cur, laptop: p })), [])
  const reportPhone = useCallback((p: boolean) => setLive((cur) => (cur.phone === p ? cur : { ...cur, phone: p })), [])

  const chooseIndustry = (id: string) => {
    if (id === industry) return
    setIndustry(id as Industry)
    setLive({})
    wdTrack.industry(id)
  }
  const chooseMode = (m: DeviceMode) => {
    if (m === mode) return
    setMode(m)
    setLive((cur) => ({ laptop: m !== 'mobile' && !!cur.laptop, phone: m !== 'desktop' && !!cur.phone }))
    wdTrack.device(m, industry)
  }
  const togglePlay = () => setIntent(play && anyPlaying ? 'pause' : 'play')
  const modeLabel = deviceModes.find((m) => m.id === mode)!.label

  return (
    <WdSection id={ids.work} atmos="projects" tone="glow" labelledBy="wd-work-title" className="wd-work">
      <WdHeading id="wd-work-title" eyebrow={work.eyebrow} title={work.title} intro={work.intro} />

      <div ref={nearRef} className="wd-work__controls">
        <div className="wd-work__control">
          <span className="wd-work__control-label">Industry</span>
          <Tabs idBase={BASE} items={portfolio.map((p) => ({ id: p.id, label: p.tab }))} value={industry} onChange={chooseIndustry} label="Choose a website" className="wd-tabs" />
        </div>
        <div className="wd-work__control">
          <span className="wd-work__control-label">View on</span>
          <Segmented label="Device view" options={deviceModes} value={mode} onChange={chooseMode} />
        </div>
      </div>

      <div className="wd-work__body" role="tabpanel" id={panelId(BASE, industry)} aria-labelledby={tabId(BASE, industry)}>
        <div ref={stageRef} className="wd-stage" data-mode={mode} data-industry={industry}>
          <div className="wd-stage__floor" aria-hidden="true" />
          <div className="wd-stage__device wd-stage__device--laptop" data-shown={showLaptop} inert={!showLaptop}>
            <LaptopFrame sizes="(min-width: 1100px) 860px, 92vw">
              <BrowserScreen address={project.address} ratio={`${project.desktop.width} / ${project.desktop.height}`}>
                {showLaptop && (
                  <div className="wd-swap" key={`${industry}-desktop`}>
                    <RecordingVideo rec={project.desktop} label={`${project.tab}, desktop screen recording`} load={near} play={play} restartToken={restart} onPlayingChange={reportLaptop} />
                  </div>
                )}
              </BrowserScreen>
            </LaptopFrame>
          </div>
          <div className="wd-stage__device wd-stage__device--phone" data-shown={showPhone} inert={!showPhone}>
            <PhoneFrame sizes="(min-width: 1100px) 300px, 50vw">
              <PhoneScreen ratio={`${project.mobile.width} / ${project.mobile.height}`}>
                {showPhone && (
                  <div className="wd-swap" key={`${industry}-mobile`}>
                    <RecordingVideo rec={project.mobile} label={`${project.tab}, mobile screen recording`} load={near} play={play} restartToken={restart} onPlayingChange={reportPhone} />
                  </div>
                )}
              </PhoneScreen>
            </PhoneFrame>
          </div>
          <p className="visually-hidden" aria-live="polite">
            {`${project.tab}, ${modeLabel.toLowerCase()} view`}
          </p>
        </div>

        <div className="wd-work__info">
          <div className="wd-work__project wd-swap" key={industry}>
            <p className="wd-work__kicker">
              <span className="wd-work__live" data-on={anyPlaying} aria-hidden="true" />
              Sample build · {modeLabel}
            </p>
            <h3 className="wd-work__name">{project.name}</h3>
            <p className="wd-work__summary">{project.summary}</p>
          </div>
          <ul className="wd-work__highlights wd-swap" key={`${industry}-hl`}>
            {project.highlights.map((h) => (
              <li key={h}>
                <Icon name="check" size={16} />
                {h}
              </li>
            ))}
          </ul>
          <div className="wd-work__playback">
            <button type="button" className="wd-btn-icon" onClick={togglePlay} aria-label={play && anyPlaying ? 'Pause the recordings' : 'Play the recordings'}>
              <Icon name={play && anyPlaying ? 'pause' : 'play'} size={18} />
              <span aria-hidden="true">{play && anyPlaying ? 'Pause' : 'Play'}</span>
            </button>
            <button type="button" className="wd-btn-icon" onClick={() => setRestart((n) => n + 1)} aria-label="Restart the recordings">
              <Icon name="restart" size={18} />
              <span aria-hidden="true">Restart</span>
            </button>
          </div>
        </div>
      </div>
      <p className="wd-work__disclosure">{work.disclosure}</p>
    </WdSection>
  )
}
