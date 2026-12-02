import { Fragment, type ReactNode } from 'react'

/**
 * Inline rich text for content files. A deliberately tiny syntax, so copy can
 * be migrated verbatim without HTML strings:
 *
 *   **strong**   *emphasis*   `code`   [label](href)
 *
 * Links to other sites open in a new tab (with a screen-reader note); links to
 * pages of this site stay in the tab and use client-side navigation.
 */
export type Rich = string

const TOKEN = /(\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\))/g

export const isExternalHref = (href: string) => /^https?:\/\//.test(href)

export function renderRich(text: Rich): ReactNode {
  const out: ReactNode[] = []
  let last = 0
  let i = 0
  for (const m of text.matchAll(TOKEN)) {
    if (m.index! > last) out.push(text.slice(last, m.index))
    const key = i++
    if (m[2] !== undefined) out.push(<strong key={key}>{m[2]}</strong>)
    else if (m[3] !== undefined) out.push(<em key={key}>{m[3]}</em>)
    else if (m[4] !== undefined) out.push(<code key={key}>{m[4]}</code>)
    else {
      const label = m[5]
      const href = m[6]
      const external = isExternalHref(href)
      out.push(
        <a key={key} href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
          {label}
          {external && <span className="visually-hidden"> (opens in a new tab)</span>}
        </a>,
      )
    }
    last = m.index! + m[0].length
  }
  if (last < text.length) out.push(text.slice(last))
  return out.length === 1 ? out[0] : <>{out.map((n, k) => <Fragment key={k}>{n}</Fragment>)}</>
}

/** Plain text of a rich string (for aria labels and analytics). */
export const plainRich = (text: Rich) => text.replace(TOKEN, (_m, _a, b, c, d, e) => b ?? c ?? d ?? e ?? '')

/** One or more paragraphs. */
export function Paragraphs({ text, className }: { text?: Rich | Rich[]; className?: string }) {
  if (!text) return null
  const list = Array.isArray(text) ? text : [text]
  return (
    <>
      {list.map((p, i) => (
        <p key={i} className={className}>
          {renderRich(p)}
        </p>
      ))}
    </>
  )
}

export function RichList({ items, ordered, className }: { items?: Rich[]; ordered?: boolean; className?: string }) {
  if (!items?.length) return null
  const L = ordered ? 'ol' : 'ul'
  return (
    <L className={className ?? 'ds-list'}>
      {items.map((it, i) => (
        <li key={i}>{renderRich(it)}</li>
      ))}
    </L>
  )
}
