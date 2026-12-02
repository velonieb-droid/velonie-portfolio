import { useRef, type KeyboardEvent, type ReactNode } from 'react'
import { panelId, tabId } from './tabIds'

export interface TabItem {
  id: string
  label: ReactNode
}

interface TabsProps {
  /** Prefix for tab/panel ids (must be unique on the page). */
  idBase: string
  items: TabItem[]
  value: string
  onChange: (id: string) => void
  label: string
  className?: string
  orientation?: 'horizontal' | 'vertical'
}

/**
 * WAI-ARIA tablist with roving tabindex: Arrow keys move and select,
 * Home/End jump. Panels are rendered by the caller with `panelId()`.
 */
export function Tabs({ idBase, items, value, onChange, label, className, orientation = 'horizontal' }: TabsProps) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const prev = orientation === 'vertical' ? 'ArrowUp' : 'ArrowLeft'
    const next = orientation === 'vertical' ? 'ArrowDown' : 'ArrowRight'
    let to = -1
    if (e.key === next) to = (index + 1) % items.length
    else if (e.key === prev) to = (index - 1 + items.length) % items.length
    else if (e.key === 'Home') to = 0
    else if (e.key === 'End') to = items.length - 1
    if (to < 0) return
    e.preventDefault()
    onChange(items[to].id)
    refs.current[to]?.focus()
  }

  return (
    <div role="tablist" aria-label={label} aria-orientation={orientation} className={className}>
      {items.map((item, i) => {
        const selected = item.id === value
        return (
          <button
            key={item.id}
            ref={(el) => {
              refs.current[i] = el
            }}
            type="button"
            role="tab"
            id={tabId(idBase, item.id)}
            aria-controls={panelId(idBase, item.id)}
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            className="tab"
            onClick={() => onChange(item.id)}
            onKeyDown={(e) => onKeyDown(e, i)}
          >
            {item.label}
          </button>
        )
      })}
    </div>
  )
}
