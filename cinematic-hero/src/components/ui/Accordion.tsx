import { useId, useState, type ReactNode } from 'react'
import { Icon } from './Icon'

export interface AccordionItem {
  id: string
  title: ReactNode
  content: ReactNode
}

interface AccordionProps {
  items: AccordionItem[]
  /** Allow several open at once (default: one at a time). */
  multiple?: boolean
  defaultOpen?: string[]
  headingLevel?: 'h3' | 'h4'
  className?: string
}

/**
 * Disclosure accordion (button + region per item). Height animates with a
 * CSS grid 0fr → 1fr transition, so no measuring and no layout thrash; the
 * collapsed content is `inert`, so it is skipped by keyboard and screen readers.
 */
export function Accordion({ items, multiple = false, defaultOpen = [], headingLevel: H = 'h3', className }: AccordionProps) {
  const [open, setOpen] = useState<string[]>(defaultOpen)
  const uid = useId()

  const toggle = (id: string) =>
    setOpen((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : multiple ? [...cur, id] : [id]))

  return (
    <div className={`accordion${className ? ` ${className}` : ''}`}>
      {items.map((item) => {
        const isOpen = open.includes(item.id)
        const btn = `${uid}-${item.id}-btn`
        const region = `${uid}-${item.id}-region`
        return (
          <div className="accordion__item" data-open={isOpen} key={item.id}>
            <H className="accordion__heading">
              <button type="button" id={btn} className="accordion__trigger" aria-expanded={isOpen} aria-controls={region} onClick={() => toggle(item.id)}>
                <span>{item.title}</span>
                <span className="accordion__icon" aria-hidden="true">
                  <Icon name="plus" size={18} />
                </span>
              </button>
            </H>
            <div id={region} role="region" aria-labelledby={btn} className="accordion__panel" inert={!isOpen}>
              <div className="accordion__clip">
                <div className="accordion__body">{item.content}</div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
