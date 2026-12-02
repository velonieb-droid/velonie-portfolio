import { motionPreference, useMotionPaused } from '../../engine/motionPreference'
import { useSystemReducedMotion } from '../../hooks/useReducedMotion'
import { Icon } from './Icon'

/**
 * Pause / resume all persistent decorative motion (hero WebGL, ribbons,
 * marquee, ambient loops). Remembered across visits. When the OS already asks
 * for reduced motion, it says so instead of offering a toggle that does nothing.
 */
export function MotionControl({ compact = false }: { compact?: boolean }) {
  const paused = useMotionPaused()
  const system = useSystemReducedMotion()

  if (system) {
    return (
      <span className="motion-control motion-control--system" title="Your system prefers reduced motion">
        <Icon name="motion" size={16} />
        {!compact && <span>Reduced motion</span>}
      </span>
    )
  }

  return (
    <button
      type="button"
      className="motion-control"
      aria-pressed={paused}
      onClick={() => motionPreference.set(!paused)}
      title={paused ? 'Resume background motion' : 'Pause background motion'}
    >
      <Icon name={paused ? 'play' : 'pause'} size={14} />
      <span className={compact ? 'visually-hidden' : undefined}>{paused ? 'Resume motion' : 'Pause motion'}</span>
    </button>
  )
}
