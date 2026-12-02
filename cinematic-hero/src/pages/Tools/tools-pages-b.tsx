import './tools-pages-b.css'

/* Small presentational helpers shared by the group-B tool pages (SEO meta, FAQ schema, AI prompt builder, invoice). */

const MARKS = {
  ok: { symbol: '✓', label: 'Pass: ' },
  warn: { symbol: '!', label: 'Warning: ' },
  bad: { symbol: '✕', label: 'Problem: ' },
} as const

/** The ✓ / ! / ✕ marker the live pages drew with CSS, plus a hidden label for screen readers. */
export function Mark({ level, label }: { level: keyof typeof MARKS; label?: string }) {
  return (
    <>
      <span className={`tb-mark tb-mark--${level}`} aria-hidden="true">
        {MARKS[level].symbol}
      </span>
      <span className="visually-hidden">{label ?? MARKS[level].label}</span>
    </>
  )
}

/** Visual required marker, as on the live pages (the control itself carries `required`). */
export const Req = () => (
  <span className="tb-req" aria-hidden="true">
    *
  </span>
)
