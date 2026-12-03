import { useEffect, useRef, useState } from 'react'
import type { VideoAsset } from '../../content/media'
import { useInView } from '../../hooks/useInView'
import { track, trackVideoStart } from '../../analytics'
import { Icon } from './Icon'

interface MediaPlayerProps {
  video: VideoAsset
  /** Accessible name of the video. */
  label: string
  /** Visible title over the poster (optional). */
  title?: string
  meta?: string
  /** Name used in the fallback download link ("Download the … video (MP4)"). */
  downloadName?: string
  aspect?: '16/9' | '4/3' | '9/16'
  /** Start muted (silent reels); viewers can unmute with the native controls. */
  muted?: boolean
  /**
   * GA4, as on the live site: `portfolio_video_start` once per video when playback
   * actually starts (title/context), plus an optional event on every play.
   */
  analytics?: { title: string; context: string; playEvent?: { name: string; params?: Record<string, unknown> } }
  /** Called when playback reaches the end (e.g. a completion event). */
  onEnded?: (video: HTMLVideoElement) => void
  className?: string
}

type State = 'idle' | 'loading' | 'playing' | 'paused' | 'error'

/**
 * Poster-first video. Only a lazy poster <img> loads until the viewer presses
 * play; then a <video> with native controls and captions is mounted and started.
 * Pauses when scrolled out of view. Callers that swap videos (tabs) pass a
 * `key`, so switching remounts the player: the old video stops and unloads.
 * Has loading and error states (with a download fallback, as on the live site).
 */
export function MediaPlayer({ video, label, title, meta, downloadName, aspect = '16/9', muted = false, analytics, onEnded, className }: MediaPlayerProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [state, setState] = useState<State>('idle')
  const inView = useInView(rootRef, { threshold: 0.25 })
  const mounted = state !== 'idle'

  // Pause when scrolled away.
  useEffect(() => {
    if (!inView && videoRef.current && !videoRef.current.paused) videoRef.current.pause()
  }, [inView])

  const start = () => {
    setState('loading')
  }

  useEffect(() => {
    if (state !== 'loading') return
    const v = videoRef.current
    if (!v) return
    v.play().catch(() => {
      // Autoplay with sound can be refused: keep the video ready with controls.
      setState('paused')
    })
  }, [state])

  return (
    <div ref={rootRef} className={`player player--${aspect.replace('/', 'x')}${className ? ` ${className}` : ''}`} data-state={state}>
      {mounted && (
        <video
          ref={videoRef}
          className="player__video"
          controls
          playsInline
          muted={muted}
          preload="auto"
          poster={video.poster.src}
          aria-label={label}
          onPlay={(e) => {
            // One video at a time across the page.
            document.querySelectorAll('video').forEach((o) => o !== e.currentTarget && !o.paused && o.pause())
            if (analytics?.playEvent) track(analytics.playEvent.name, analytics.playEvent.params)
          }}
          onPlaying={(e) => {
            setState('playing')
            if (analytics) trackVideoStart(e.currentTarget, analytics.title, analytics.context)
          }}
          onPause={() => setState((s) => (s === 'error' ? s : 'paused'))}
          onEnded={onEnded ? (e) => onEnded(e.currentTarget) : undefined}
          onWaiting={() => setState('loading')}
          onError={() => setState('error')}
        >
          <source src={video.src} type={video.type} onError={() => setState('error')} />
          {video.captions && <track kind="captions" src={video.captions} srcLang="en" label="English" default />}
        </video>
      )}

      {!mounted && (
        <button type="button" className="player__cover" onClick={start} aria-label={`Play video: ${label}`}>
          <img src={video.poster.src} width={video.poster.width} height={video.poster.height} alt="" loading="lazy" decoding="async" />
          <span className="player__play" aria-hidden="true">
            <Icon name="play" size={26} />
          </span>
          {(title || meta) && (
            <span className="player__caption" aria-hidden="true">
              {title && <strong>{title}</strong>}
              {meta && <span>{meta}</span>}
            </span>
          )}
        </button>
      )}

      {state === 'loading' && (
        <span className="player__status" role="status">
          <span className="player__spinner" aria-hidden="true" />
          Loading video…
        </span>
      )}

      {state === 'error' && (
        <div className="player__error" role="alert">
          <p>This video can&apos;t be played here.</p>
          <a href={video.src} download>
            Download the {downloadName ?? 'video'} video (MP4)
          </a>
        </div>
      )}
    </div>
  )
}
