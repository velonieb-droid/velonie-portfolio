import { useRef, type CSSProperties, type ElementType, type ReactNode } from 'react'
import { useInView } from '../../hooks/useInView'

export type RevealVariant = 'rise' | 'clip' | 'scale' | 'slide-left' | 'slide-right' | 'focus'

interface RevealProps {
  as?: ElementType
  variant?: RevealVariant
  /** Seconds. Use small staggers (≤ 0.4 s): reveals should never hold content back. */
  delay?: number
  className?: string
  children: ReactNode
}

/**
 * Reveals its content once, the first time it scrolls into view. Different
 * sections use different variants, so the page does not repeat one fade.
 * Under reduced motion (OS setting or MotionControl) content is shown at once:
 * CSS only hides [data-reveal="pending"] when motion is allowed.
 */
export function RevealOnScroll({ as: Tag = 'div', variant = 'rise', delay = 0, className, children }: RevealProps) {
  const ref = useRef<HTMLElement>(null)
  const shown = useInView(ref, { rootMargin: '0px 0px -10% 0px', once: true })
  return (
    <Tag
      ref={ref}
      className={`reveal reveal--${variant}${className ? ` ${className}` : ''}`}
      data-reveal={shown ? 'shown' : 'pending'}
      style={{ '--reveal-delay': `${delay}s` } as CSSProperties}
    >
      {children}
    </Tag>
  )
}
