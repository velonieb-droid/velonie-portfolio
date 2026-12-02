import { useRef, useState, type FormEvent } from 'react'
import type { ToolTracker } from '../../../analytics'
import { Button, Field, TextArea, TextInput } from '../../../design-system/forms'
import { isHttpUrl } from '../logic/core.ts'
import { analyzePage, extractPage } from '../logic/page-analyzer.ts'
import { Mark } from '../tools-pages-b'

/*
 * "Check an existing page" — the DOM binding of assets/tools/js/page-analyzer.js init(),
 * rebuilt in React. The analysis itself is the verbatim port in logic/page-analyzer.ts.
 */

/** Same limit as MAX_HTML in page-analyzer.js (not exported by the logic port). Characters for HTML, bytes for files, as on the live page. */
const MAX_HTML = 3_000_000

export type FillField = 'title' | 'description' | 'canonical' | 'siteName' | 'ogTitle' | 'ogDescription' | 'ogImage'

type Analysis = ReturnType<typeof analyzePage>
type Option = { text: string; note: string }

interface Props {
  tracker: ToolTracker
  /** Put a value into the generator form (the live page set .value and dispatched 'input'). */
  fill: (field: FillField, value: string) => void
}

export function PageChecker({ tracker, fill }: Props) {
  const [url, setUrl] = useState('')
  const [urlErr, setUrlErr] = useState('')
  const [html, setHtml] = useState('')
  const [pasteOpen, setPasteOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  // The live page's say(): stays until replaced (it does not clear itself).
  const [status, setStatusState] = useState<{ text: string; kind?: 'ok' | 'bad' }>({ text: '' })
  const [last, setLast] = useState<Analysis | null>(null)
  const [showResults, setShowResults] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const say = (text: string, kind?: 'ok' | 'bad') => setStatusState({ text, kind })

  function show(source: string, pageUrl: string, kind: 'url' | 'paste' | 'file') {
    if (!source.trim()) {
      say('There is no HTML to check yet.', 'bad')
      return
    }
    if (source.length > MAX_HTML) {
      say('That page is too large to check here (over 3 MB of HTML).', 'bad')
      return
    }
    const data = extractPage(source, pageUrl)
    if (!data.title && !data.h1.length && data.wordCount === 0) {
      setShowResults(false)
      say('No title, headings or readable text were found. Check that you pasted the full HTML source of the page.', 'bad')
      return
    }
    setLast(analyzePage(data))
    setShowResults(true)
    say(`Checked: about ${data.wordCount} words of text read${pageUrl ? ' from ' + pageUrl : ''}.`, 'ok')
    tracker.analyze(kind)
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    const address = url.trim()
    setUrlErr('')
    if (!isHttpUrl(address)) {
      setUrlErr('Enter a full page address that starts with https:// or http://.')
      return
    }
    setBusy(true)
    say('Requesting the page…')
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 10000)
    try {
      const response = await fetch(address, { signal: controller.signal, credentials: 'omit', redirect: 'follow' })
      if (!response.ok) throw new Error('status')
      const type = response.headers.get('content-type') || ''
      if (type && !/html|xml|text\/plain/i.test(type)) throw new Error('type')
      show(await response.text(), response.url || address, 'url')
    } catch (error) {
      setShowResults(false)
      setPasteOpen(true)
      say(
        error instanceof Error && error.message === 'type'
          ? 'That address did not return an HTML page.'
          : 'This page could not be read directly. Most websites do not allow other sites to read their pages from a browser. Paste the HTML source or upload the saved page below instead.',
        'bad',
      )
    } finally {
      clearTimeout(timer)
      setBusy(false)
    }
  }

  function checkPasted() {
    const address = url.trim()
    show(html, isHttpUrl(address) ? address : '', 'paste')
  }

  async function onFile(files: FileList | null) {
    const file = files && files[0]
    if (!file) return
    if (file.size > MAX_HTML) {
      say('That file is too large to check here (over 3 MB).', 'bad')
      return
    }
    try {
      const address = url.trim()
      show(await file.text(), isHttpUrl(address) ? address : '', 'file')
    } catch {
      say('That file could not be read.', 'bad')
    }
  }

  function fillCurrent() {
    if (!last) return
    const d = last.data
    fill('title', d.title)
    fill('description', d.description)
    fill('canonical', isHttpUrl(d.canonical) ? d.canonical : isHttpUrl(d.url) ? d.url : '')
    fill('siteName', d.siteName)
    fill('ogTitle', d.ogTitle && d.ogTitle !== d.title ? d.ogTitle : '')
    fill('ogDescription', d.ogDescription && d.ogDescription !== d.description ? d.ogDescription : '')
    fill('ogImage', isHttpUrl(d.ogImage) ? d.ogImage : '')
    say("The page's current tags were copied into the form below.", 'ok')
  }

  function clearCheck() {
    setUrl('')
    setHtml('')
    if (fileRef.current) fileRef.current.value = ''
    setUrlErr('')
    setShowResults(false)
    setLast(null)
    say('')
  }

  const suggestionList = (options: Option[], field: 'title' | 'description', emptyText: string) => (
    <ul className="tb-suggest">
      {options.length === 0 ? (
        <li className="tb-hint">{emptyText}</li>
      ) : (
        options.map((option) => (
          <li key={option.text} className="tb-suggest__item">
            <div className="tb-suggest__body">
              <p className="tb-suggest__text">{option.text}</p>
              <p className="tb-hint">
                {option.text.length} characters. {option.note}
              </p>
            </div>
            <Button
              variant="secondary"
              className="btn--sm"
              onClick={() => {
                fill(field, option.text)
                say(`Added to the ${field === 'title' ? 'page title' : 'meta description'} field below. Edit it to suit the page.`, 'ok')
              }}
            >
              Use this
            </Button>
          </li>
        ))
      )}
    </ul>
  )

  const data = last?.data

  return (
    <section className="glass tb-box" aria-labelledby="an-title">
      <h2 id="an-title" className="tb-analyzer__head">
        Check an existing page <span className="ds-field__optional">(optional)</span>
      </h2>
      <p className="tb-analyzer__intro">
        Give it a page and it reads the current tags and text, points out problems, and suggests a title, a description and focus keywords. The suggestions follow fixed rules and use the page's own words. This is not AI.
      </p>

      <form noValidate onSubmit={onSubmit}>
        <Field label="Page address" hint="Your browser requests the page directly from that website. Many websites block this. If it fails, use the option below." error={urlErr || undefined}>
          {({ id, describedBy, invalid }) => (
            <div className="tb-inline">
              <TextInput
                type="url"
                id={id}
                inputMode="url"
                autoComplete="off"
                placeholder="https://www.example.com/page/"
                aria-describedby={describedBy}
                aria-invalid={invalid}
                value={url}
                onChange={(e) => setUrl(e.target.value)}
              />
              <Button type="submit" disabled={busy}>
                Check page
              </Button>
            </div>
          )}
        </Field>
      </form>

      <details className="tb-details" open={pasteOpen} onToggle={(e) => setPasteOpen(e.currentTarget.open)}>
        <summary>Or paste the HTML source, or upload a saved page</summary>
        <div className="tb-details__body">
          <p className="tb-hint">
            To get the source: open the page, press <kbd className="tb-kbd">Ctrl</kbd> + <kbd className="tb-kbd">U</kbd> (<kbd className="tb-kbd">⌥</kbd> + <kbd className="tb-kbd">⌘</kbd> + <kbd className="tb-kbd">U</kbd> on a Mac), select everything and copy it. Or save the page with <kbd className="tb-kbd">Ctrl</kbd> +{' '}
            <kbd className="tb-kbd">S</kbd> and upload the .html file.
          </p>
          <Field label="HTML source">
            {({ id }) => <TextArea id={id} rows={5} spellCheck={false} placeholder="<!DOCTYPE html> …" value={html} onChange={(e) => setHtml(e.target.value)} />}
          </Field>
          <div className="tb-actions">
            <Button className="btn--sm" onClick={checkPasted}>
              Check pasted HTML
            </Button>
            <input
              ref={fileRef}
              type="file"
              id="tb-page-file"
              className="visually-hidden tb-file-input"
              accept=".html,.htm,text/html"
              onChange={(e) => void onFile(e.target.files)}
            />
            <label className="btn btn--ghost btn--sm tb-file-label" htmlFor="tb-page-file">
              Upload .html file
            </label>
          </div>
        </div>
      </details>

      <p className={`tb-status${status.kind ? ` tb-status--${status.kind}` : ''}`} role="status" aria-live="polite">
        {status.text}
      </p>

      {showResults && last && data && (
        <div className="tb-an-results">
          <div className="tb-an-grid">
            <div>
              <h3>What the page has now</h3>
              <dl className="tb-an-current">
                {(
                  [
                    ['Title', data.title],
                    ['Description', data.description],
                    ['Main heading (H1)', data.h1[0]],
                  ] as [string, string | undefined][]
                ).map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd className={value ? undefined : 'tb-missing'}>{value || 'Not found'}</dd>
                  </div>
                ))}
              </dl>
              <h3>Checks</h3>
              <ul className="tb-marks">
                {last.findings.map((f: { level: 'ok' | 'warn' | 'bad'; text: string }, i: number) => (
                  <li key={i}>
                    <Mark level={f.level} />
                    <span>{f.text}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3>Suggested titles</h3>
              {suggestionList(last.titles, 'title', 'No title suggestion could be built. Add a main heading to the page or write the title by hand.')}
              <h3>Suggested descriptions</h3>
              {suggestionList(last.descriptions, 'description', 'No description suggestion could be built because the page has little paragraph text.')}
              <h3>Focus keywords found on the page</h3>
              <ul className="tb-kwlist">
                {last.keywords.length === 0 && <li className="tb-hint">Not enough readable text to suggest keywords.</li>}
                {last.keywords.map((k: { phrase: string; count: number; inTitle: boolean; inH1: boolean }) => {
                  const where = [k.count ? `${k.count}× in text` : '', k.inTitle ? 'in title' : '', k.inH1 ? 'in H1' : ''].filter(Boolean).join(', ')
                  return (
                    <li key={k.phrase} className="tb-kw">
                      <strong>{k.phrase}</strong>
                      <span>{where}</span>
                    </li>
                  )
                })}
              </ul>
              <p className="tb-hint">Use these phrases naturally in the title, headings and text. Google ignores the keywords meta tag, so this tool does not create one.</p>
            </div>
          </div>
          <div className="tb-actions">
            <Button variant="secondary" className="btn--sm" onClick={fillCurrent}>
              Copy the page's current tags into the form
            </Button>
            <Button variant="quiet" onClick={clearCheck}>
              Clear check
            </Button>
          </div>
        </div>
      )}
    </section>
  )
}
