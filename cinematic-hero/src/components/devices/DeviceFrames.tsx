import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Icon } from '../ui/Icon'
import { devices, type Img, type Recording } from './devices'
import './devices.css'

/*
 * Device mockups built from the supplied PNGs. Each PNG has a fully transparent
 * screen opening (alpha 0), so the screen content is placed BEHIND the frame,
 * inside the measured opening: bezel, notch, Dynamic Island, reflections and
 * rounded edges all stay on top, untouched. Nothing is drawn over the screen.
 *
 * Recordings keep their own aspect ratio (never stretched or cropped). The
 * space they leave in a screen of a different shape is filled the way a real
 * device fills it: a browser toolbar and taskbar on the laptop, the status bar
 * and home indicator on the phone.
 */

const pct = (v: number) => `${(v * 100).toFixed(3)}%`

const srcSet = (img: Img) => (img.small ? `${img.small.src} ${img.small.width}w, ${img.src} ${img.width}w` : undefined)

function frameStyle(device: (typeof devices)['laptop' | 'phone']): CSSProperties {
  const { img, screen } = device
  return {
    aspectRatio: `${img.width} / ${img.height}`,
    '--scr-x': pct(screen.x / img.width),
    '--scr-y': pct(screen.y / img.height),
    '--scr-w': pct(screen.w / img.width),
    '--scr-h': pct(screen.h / img.height),
  } as CSSProperties
}

interface FrameProps {
  children: ReactNode
  /** `sizes` for the frame image's srcset. */
  sizes: string
  priority?: boolean
  className?: string
}

export function LaptopFrame({ children, sizes, priority, className }: FrameProps) {
  const { img } = devices.laptop
  return (
    <div className={`wd-device wd-device--laptop${className ? ` ${className}` : ''}`} style={frameStyle(devices.laptop)}>
      <div className="wd-device__screen">{children}</div>
      <img className="wd-device__frame" src={img.src} srcSet={srcSet(img)} sizes={sizes} width={img.width} height={img.height} alt="" loading={priority ? 'eager' : 'lazy'} decoding="async" draggable={false} />
    </div>
  )
}

export function PhoneFrame({ children, sizes, priority, className }: FrameProps) {
  const { img } = devices.phone
  return (
    <div className={`wd-device wd-device--phone${className ? ` ${className}` : ''}`} style={frameStyle(devices.phone)}>
      <div className="wd-device__screen">{children}</div>
      <img className="wd-device__frame" src={img.src} srcSet={srcSet(img)} sizes={sizes} width={img.width} height={img.height} alt="" loading={priority ? 'eager' : 'lazy'} decoding="async" draggable={false} />
    </div>
  )
}

/** Laptop screen: browser toolbar, the page at its own aspect ratio, taskbar. */
export function BrowserScreen({ address, ratio, children }: { address: string; ratio: string; children: ReactNode }) {
  return (
    <div className="wd-browser">
      <div className="wd-browser__bar" aria-hidden="true">
        <span className="wd-browser__dots">
          <i />
          <i />
          <i />
        </span>
        <span className="wd-browser__url">
          <Icon name="shield" size={12} />
          <span>{address}</span>
        </span>
      </div>
      <div className="wd-browser__view" style={{ aspectRatio: ratio }}>
        {children}
      </div>
      <div className="wd-browser__dock" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>
    </div>
  )
}

/** Phone screen: status bar (beside the Dynamic Island), the page, home indicator. */
export function PhoneScreen({ ratio, children }: { ratio: string; children: ReactNode }) {
  return (
    <div className="wd-phone-ui">
      <div className="wd-phone-ui__status" aria-hidden="true">
        <span>9:41</span>
        <span className="wd-phone-ui__icons">
          <i />
          <i />
          <i />
        </span>
      </div>
      <div className="wd-phone-ui__view" style={{ aspectRatio: ratio }}>
        {children}
      </div>
      <div className="wd-phone-ui__home" aria-hidden="true">
        <i />
      </div>
    </div>
  )
}

interface RecordingVideoProps {
  rec: Recording
  /** Accessible name. */
  label: string
  /** Attach the source (the section is near the viewport). Until then only the poster shows. */
  load: boolean
  /** Should be playing now (visible, allowed, not paused by the visitor). */
  play: boolean
  /** Changes → jump back to the start. */
  restartToken: number
  onPlayingChange?: (playing: boolean) => void
}

let av1Support: boolean | undefined
/** Whether to try AV1 encodes (about half the size). Set to false if one ever fails. Browser only. */
const canPlayAv1 = () => (av1Support ??= document.createElement('video').canPlayType('video/mp4; codecs="av01.0.05M.08"') !== '')

/**
 * A muted, looping screen recording. Mounted only while its device is shown
 * (callers unmount it otherwise), so hidden videos never play or download.
 * A missing or broken file shows a short notice instead of a black box.
 */
export function RecordingVideo({ rec, label, load, play, restartToken, onPlayingChange }: RecordingVideoProps) {
  const ref = useRef<HTMLVideoElement>(null)
  const [failed, setFailed] = useState(false)
  // Some browsers say they play AV1 and then cannot: the first error switches to H.264.
  const [h264Only, setH264Only] = useState(false)
  const src = !load ? undefined : rec.av1 && !h264Only && canPlayAv1() ? rec.av1 : rec.src

  const onError = () => {
    if (src && src === rec.av1) {
      av1Support = false
      setH264Only(true)
    } else setFailed(true)
  }

  useEffect(() => {
    const v = ref.current
    if (!v || !load || failed) return
    if (play) {
      v.muted = true // property, not just the attribute: required for muted autoplay
      v.play().catch(() => onPlayingChange?.(false))
    } else if (!v.paused) v.pause()
  }, [play, load, failed, src, onPlayingChange])

  useEffect(() => {
    if (restartToken && ref.current) ref.current.currentTime = 0
  }, [restartToken])

  if (failed)
    return (
      <div className="wd-rec wd-rec--missing" role="note">
        <Icon name="video" size={18} />
        <span>Recording unavailable</span>
      </div>
    )

  return (
    <video
      ref={ref}
      className="wd-rec"
      src={src}
      poster={rec.poster}
      width={rec.width}
      height={rec.height}
      muted
      loop
      playsInline
      preload={load ? 'metadata' : 'none'}
      aria-label={label}
      onPlaying={() => onPlayingChange?.(true)}
      onPause={() => onPlayingChange?.(false)}
      onError={onError}
    />
  )
}
