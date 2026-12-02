import { useRef, type CSSProperties } from 'react'
import { useInView } from '../../hooks/useInView'

export interface FlowNode {
  label: string
  /** Optional stage tag, e.g. INPUT / PROCESSING / AUTOMATION / OUTPUT / QA. */
  stage?: string
}

interface FlowDiagramProps {
  nodes: FlowNode[]
  /** Accessible description of what the diagram shows. */
  label: string
  variant?: 'lab' | 'service' | 'mini'
  /** Shown under the diagram, e.g. "Illustrative workflow". */
  note?: string
  className?: string
}

/**
 * Animated workflow: nodes light up in sequence while data packets travel
 * along the links. Pure HTML/CSS (transform/opacity), so labels wrap naturally
 * and the motion pauses when off-screen or when motion is reduced.
 * Rendered as an ordered list, so screen readers get the sequence as text.
 */
export function FlowDiagram({ nodes, label, variant = 'service', note, className }: FlowDiagramProps) {
  const ref = useRef<HTMLDivElement>(null)
  useInView(ref, { rootMargin: '100px' })
  const step = variant === 'mini' ? 0.7 : 0.9

  return (
    <div
      ref={ref}
      className={`flow flow--${variant}${className ? ` ${className}` : ''}`}
      style={{ '--flow-n': nodes.length, '--flow-step': `${step}s` } as CSSProperties}
    >
      <ol className="flow__list" aria-label={label}>
        {nodes.map((node, i) => (
          <li className="flow__item" key={`${node.stage ?? ''}${node.label}`} style={{ '--i': i } as CSSProperties}>
            <div className="flow__node">
              {node.stage && <span className="flow__stage">{node.stage}</span>}
              <span className="flow__label">{node.label}</span>
            </div>
            {i < nodes.length - 1 && (
              <span className="flow__link" aria-hidden="true">
                <span className="flow__packet" />
              </span>
            )}
          </li>
        ))}
      </ol>
      {note && <p className="flow__note">{note}</p>}
    </div>
  )
}
