import { useEffect, useId, useRef, useState, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { Icon } from '../components/ui/Icon'

/*
 * Form kit for the Free Tools (and any future form). Usability first:
 * visible labels, hints and errors wired with aria-describedby / aria-invalid,
 * 44 px minimum targets, a polite live region for status messages.
 * Styles: design-system/pages.css (.ds-field …).
 */

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

interface FieldProps {
  label: ReactNode
  hint?: ReactNode
  error?: string
  /** Right side of the label row (e.g. a character counter). */
  aside?: ReactNode
  optional?: boolean
  className?: string
  children: (ids: { id: string; describedBy?: string; invalid: boolean }) => ReactNode
}

export function Field({ label, hint, error, aside, optional, className, children }: FieldProps) {
  const id = useId().replace(/:/g, '')
  const hintId = hint ? `${id}-hint` : undefined
  const errId = error ? `${id}-err` : undefined
  const describedBy = [hintId, errId].filter(Boolean).join(' ') || undefined
  return (
    <div className={cx('ds-field', error && 'ds-field--error', className)}>
      <div className="ds-field__row">
        <label className="ds-field__label" htmlFor={id}>
          {label}
          {optional && <span className="ds-field__optional"> (optional)</span>}
        </label>
        {aside && <span className="ds-field__aside">{aside}</span>}
      </div>
      {children({ id, describedBy, invalid: !!error })}
      {hint && (
        <p id={hintId} className="ds-field__hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={errId} className="ds-field__error">
          {error}
        </p>
      )}
    </div>
  )
}

export const TextInput = (p: InputHTMLAttributes<HTMLInputElement>) => <input {...p} className={cx('ds-input', p.className)} />
export const TextArea = (p: TextareaHTMLAttributes<HTMLTextAreaElement>) => <textarea {...p} className={cx('ds-input ds-textarea', p.className)} />
export const Select = (p: SelectHTMLAttributes<HTMLSelectElement>) => (
  <span className="ds-select">
    <select {...p} className={cx('ds-input', p.className)} />
    <Icon name="chevronDown" size={16} className="ds-select__icon" />
  </span>
)

export function Checkbox({ label, ...p }: InputHTMLAttributes<HTMLInputElement> & { label: ReactNode }) {
  return (
    <label className="ds-check">
      <input type="checkbox" {...p} />
      <span>{label}</span>
    </label>
  )
}

export function Button({ variant = 'primary', icon, children, className, ...p }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'quiet'; icon?: Parameters<typeof Icon>[0]['name'] }) {
  return (
    <button type="button" {...p} className={cx('btn', variant === 'primary' ? 'btn--primary' : variant === 'secondary' ? 'btn--ghost' : 'ds-btn-quiet', className)}>
      {icon && <Icon name={icon} size={18} className="btn__icon" />}
      <span>{children}</span>
    </button>
  )
}

/** Polite status line (copied, downloaded, errors). Clears itself after 4 s like the live tools. */
export function useStatus() {
  const [status, setStatusState] = useState<{ text: string; kind?: 'ok' | 'bad' }>({ text: '' })
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const setStatus = (text: string, kind?: 'ok' | 'bad') => {
    window.clearTimeout(timer.current)
    setStatusState({ text, kind })
    if (text) timer.current = window.setTimeout(() => setStatusState({ text: '' }), 4000)
  }
  const node = (
    <p className={cx('ds-status-line', status.kind && `ds-status-line--${status.kind}`)} role="status" aria-live="polite">
      {status.text}
    </p>
  )
  return { setStatus, statusNode: node }
}

/** Two-column tool workspace: inputs (form) + live output. Stacks on small screens. */
export function ToolWorkspace({ form, output, className }: { form: ReactNode; output: ReactNode; className?: string }) {
  return (
    <div className={cx('ds-workspace', className)}>
      <div className="ds-workspace__form glass">{form}</div>
      <div className="ds-workspace__output glass glass--raised">{output}</div>
    </div>
  )
}

export function Panel({ title, actions, children, className }: { title: string; actions?: ReactNode; children: ReactNode; className?: string }) {
  const id = useId().replace(/:/g, '')
  return (
    <section className={cx('ds-panel', className)} aria-labelledby={id}>
      <div className="ds-panel__head">
        <h2 id={id} className="ds-panel__title">
          {title}
        </h2>
        {actions && <div className="ds-panel__actions">{actions}</div>}
      </div>
      {children}
    </section>
  )
}

/** Generated code / text output (read-only, keyboard-scrollable). */
export function CodeOutput({ value, label, placeholder }: { value: string; label: string; placeholder?: string }) {
  return (
    <pre className="ds-code" tabIndex={0} aria-label={label}>
      <code>{value || placeholder}</code>
    </pre>
  )
}
