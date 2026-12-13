import { useEffect, useRef, useState } from 'react'
import { Section } from '../../../design-system/components'
import { Button, CodeOutput, Field, Panel, Select, TextArea, TextInput, ToolWorkspace, useStatus } from '../../../design-system/forms'
import type { Block } from '../../../design-system/types'
import { clean } from '../logic/core.ts'
import { LIMITS, buildMetaTags, lengthState, validateMeta } from '../logic/seo-meta.ts'
import { PageChecker, type FillField } from '../seoMetaGenerator/PageChecker'
import { ToolLayout, useToolTracker } from '../ToolLayout'
import { Req } from '../tools-pages-b'
import { copyOutput, downloadOutput } from '../tools-pages-b-output'

/*
 * SEO Meta Tag Generator (live: /tools/seo-meta-generator/).
 * DOM binding of assets/tools/js/seo-meta.js init() rebuilt in React; the page
 * checker (page-analyzer.js) lives in ../seoMetaGenerator/PageChecker.tsx.
 * Both live scripts created a tracker for 'seo_meta_generator' but only
 * seo-meta.js called open(), so one shared tracker sends tool_open once.
 */

const PATH = '/tools/seo-meta-generator/'

type MetaField = FillField | 'robots'
type MetaForm = Record<MetaField, string>

const FIELDS: MetaField[] = ['title', 'description', 'canonical', 'siteName', 'ogTitle', 'ogDescription', 'ogImage', 'robots']
const EMPTY: MetaForm = { title: '', description: '', canonical: '', siteName: '', ogTitle: '', ogDescription: '', ogImage: '', robots: '' }

const EXAMPLE: MetaForm = {
  title: 'Emergency Plumber in Austin, TX | Rivera Plumbing',
  description: 'Licensed Austin plumbers for leaks, clogged drains and water heater repair. Same-day appointments, upfront pricing and a 1-year workmanship warranty.',
  canonical: 'https://www.example.com/emergency-plumber-austin/',
  siteName: 'Rivera Plumbing',
  ogTitle: '',
  ogDescription: '',
  ogImage: 'https://www.example.com/images/austin-plumber-share.jpg',
  robots: 'index, follow',
}

const ROBOTS_OPTIONS: [string, string][] = [
  ['', 'Do not add a robots tag (search engines index by default)'],
  ['index, follow', 'index, follow'],
  ['noindex, follow', 'noindex, follow'],
  ['index, nofollow', 'index, nofollow'],
  ['noindex, nofollow', 'noindex, nofollow'],
]

export default function SeoMetaGeneratorPage() {
  const tracker = useToolTracker('seo_meta_generator')
  const { setStatus, statusNode } = useStatus()
  const [form, setForm] = useState<MetaForm>(EMPTY)
  const [touched, setTouched] = useState<Set<MetaField>>(() => new Set())
  const formRef = useRef<HTMLFormElement>(null)

  const set = (field: MetaField, value: string) => setForm((prev) => ({ ...prev, [field]: value }))
  const touch = (field: MetaField) => setTouched((prev) => (prev.has(field) ? prev : new Set(prev).add(field)))

  const result = validateMeta(form)
  const errors = result.errors as Partial<Record<MetaField, string>>
  const values = result.values
  const valid = Object.keys(errors).length === 0
  const current = valid ? buildMetaTags(values) : ''
  // Required-field messages wait until the visitor has left the field; format errors show at once.
  const errorFor = (f: MetaField): string | undefined => (errors[f] && (touched.has(f) || form[f].trim() !== '') ? errors[f] : undefined)
  const hasInput = FIELDS.some((f) => f !== 'robots' && form[f].trim() !== '')

  useEffect(() => {
    if (valid) tracker.generate()
  }, [valid, tracker])

  const counter = (field: 'title' | 'description', id: string) => {
    const len = clean(form[field]).length
    const state = lengthState(len, LIMITS[field])
    return (
      <span id={id} aria-live="off" className={state.cls ? `tb-count--${state.cls}` : undefined}>
        {`${len} characters, ${state.note}`}
      </span>
    )
  }

  function reset() {
    setForm(EMPTY)
    setTouched(new Set())
    setStatus('Form cleared.', 'ok')
    // The page title is the first control of the form.
    formRef.current?.querySelector<HTMLInputElement>('input')?.focus()
  }

  const blur = (field: MetaField) => () => touch(field)

  const formPanel = (
    <Panel title="Page details">
      <form ref={formRef} className="tb-form" noValidate onSubmit={(e) => e.preventDefault()}>
        <Field
          label={
            <>
              Page title <Req />
            </>
          }
          hint="Around 30 to 60 characters usually displays in full."
          error={errorFor('title')}
          aside={counter('title', 'tb-title-count')}
        >
          {({ id, describedBy, invalid }) => (
            <TextInput
              type="text"
              id={id}
              autoComplete="off"
              required
              aria-describedby={[describedBy, 'tb-title-count'].filter(Boolean).join(' ')}
              aria-invalid={invalid}
              value={form.title}
              onChange={(e) => set('title', e.target.value)}
              onBlur={blur('title')}
            />
          )}
        </Field>

        <Field
          label={
            <>
              Meta description <Req />
            </>
          }
          hint="Around 70 to 160 characters. Describe the page and give a reason to click."
          error={errorFor('description')}
          aside={counter('description', 'tb-description-count')}
        >
          {({ id, describedBy, invalid }) => (
            <TextArea
              id={id}
              rows={3}
              required
              aria-describedby={[describedBy, 'tb-description-count'].filter(Boolean).join(' ')}
              aria-invalid={invalid}
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
              onBlur={blur('description')}
            />
          )}
        </Field>

        <Field label="Canonical URL" optional error={errorFor('canonical')}>
          {({ id, describedBy, invalid }) => (
            <TextInput
              type="url"
              id={id}
              inputMode="url"
              autoComplete="off"
              placeholder="https://www.example.com/page/"
              aria-describedby={describedBy}
              aria-invalid={invalid}
              value={form.canonical}
              onChange={(e) => set('canonical', e.target.value)}
              onBlur={blur('canonical')}
            />
          )}
        </Field>

        <Field label="Robots meta tag">
          {({ id }) => (
            <Select id={id} value={form.robots} onChange={(e) => set('robots', e.target.value)} onBlur={blur('robots')}>
              {ROBOTS_OPTIONS.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          )}
        </Field>

        <h3 className="tb-group-title">Social sharing</h3>

        <Field label="Website name" optional>
          {({ id }) => <TextInput type="text" id={id} autoComplete="off" value={form.siteName} onChange={(e) => set('siteName', e.target.value)} onBlur={blur('siteName')} />}
        </Field>

        <Field label="Social title" optional hint="Leave empty to reuse the page title.">
          {({ id, describedBy }) => (
            <TextInput type="text" id={id} autoComplete="off" aria-describedby={describedBy} value={form.ogTitle} onChange={(e) => set('ogTitle', e.target.value)} onBlur={blur('ogTitle')} />
          )}
        </Field>

        <Field label="Social description" optional hint="Leave empty to reuse the meta description.">
          {({ id, describedBy }) => (
            <TextArea id={id} rows={2} aria-describedby={describedBy} value={form.ogDescription} onChange={(e) => set('ogDescription', e.target.value)} onBlur={blur('ogDescription')} />
          )}
        </Field>

        <Field label="Share image URL" optional hint="A 1200 × 630 pixel image is a common choice for large previews." error={errorFor('ogImage')}>
          {({ id, describedBy, invalid }) => (
            <TextInput
              type="url"
              id={id}
              inputMode="url"
              autoComplete="off"
              placeholder="https://www.example.com/images/share.jpg"
              aria-describedby={describedBy}
              aria-invalid={invalid}
              value={form.ogImage}
              onChange={(e) => set('ogImage', e.target.value)}
              onBlur={blur('ogImage')}
            />
          )}
        </Field>

        <div className="tb-actions">
          <Button variant="secondary" className="btn--sm" onClick={() => setForm(EXAMPLE)}>
            Load example
          </Button>
          <Button variant="quiet" onClick={reset}>
            Clear form
          </Button>
        </div>
      </form>
    </Panel>
  )

  const outputPanel = (
    <Panel title="Generated HTML">
      <div className="tb-output-body">
        {valid ? (
          <div>
            <p className="tb-sub">Search result preview (approximate)</p>
            <div className="tb-serp" role="group" aria-label="Approximate search result preview">
              <div className="tb-serp__url">{values.canonical || 'https://example.com/your-page'}</div>
              <div className="tb-serp__title">{values.title}</div>
              <div className="tb-serp__desc">{values.description}</div>
            </div>
            <p className="tb-sub">Paste inside &lt;head&gt;</p>
            <CodeOutput value={current} label="Generated meta tags" />
          </div>
        ) : (
          <p className="tb-empty">
            {hasInput ? 'Fix the highlighted fields to generate your tags. A title and a description are required.' : 'Enter a page title and a meta description to generate your tags.'}
          </p>
        )}
      </div>
      <div className="tb-actions">
        <Button disabled={!valid} onClick={() => void copyOutput(current, setStatus, tracker)}>
          Copy HTML
        </Button>
        <Button variant="secondary" disabled={!valid} onClick={() => downloadOutput(current, 'meta-tags.html', 'text/html', setStatus, tracker)}>
          Download .html
        </Button>
      </div>
      {statusNode}
    </Panel>
  )

  return (
    <ToolLayout
      path={PATH}
      hero={{
        eyebrow: 'Free SEO tool',
        title: 'SEO Meta Tag Generator',
        lede: 'Check an existing page for title, description and keyword suggestions, or fill in the details yourself. Then get clean, ready-to-paste HTML for the title, meta description, canonical link, Open Graph and Twitter/X cards.',
      }}
      localNote="Runs in your browser. Nothing you type is uploaded or stored."
      noscript="This tool needs JavaScript to generate the tags. The guide further down the page explains what each tag does and how to write it by hand."
      guide={GUIDE}
    >
      <div className="tb-page tb-stack">
        <PageChecker tracker={tracker} fill={set} />
        <ToolWorkspace form={formPanel} output={outputPanel} />
      </div>
    </ToolLayout>
  )
}

const EXAMPLE_OUTPUT = `<title>Emergency Plumber in Austin, TX | Rivera Plumbing</title>
<meta name="description" content="Licensed Austin plumbers for leaks, clogged drains and water heater repair.">
<link rel="canonical" href="https://www.example.com/emergency-plumber-austin/">`

const GUIDE: Block[] = [
  {
    type: 'prose',
    title: 'How to use the generator',
    body: [],
    ordered: true,
    list: [
      'Optionally check an existing page first and click **Use this** on a suggested title or description.',
      'Enter or adjust the page title and meta description. The counters show when each one is a comfortable length.',
      'Add the canonical URL, which is the single preferred address for the page.',
      'Optionally add a website name, a share image and separate social wording.',
      'Copy the HTML, or download it, and paste it inside the `<head>` of your page. Replace any older versions of the same tags so none are duplicated.',
    ],
  },
  {
    type: 'prose',
    title: 'Checking an existing page',
    body: [
      "The page checker reads a page's HTML and reports what it finds: the current title and description and their lengths, the number of H1 headings, whether a canonical link and social tags are present, a noindex instruction, and images with no alt attribute. It then suggests titles and descriptions built from the page's own heading and opening text, and lists the words and two-word phrases the page uses most, giving extra weight to the title and headings.",
    ],
    list: [
      '**It is rule-based, not AI.** Suggestions are drafts made from text already on the page. Read and edit them before you use them.',
      '**Why an address may not work.** Browsers stop one website from reading another unless that website allows it, and most do not. When that happens, paste the HTML source or upload the saved page. The result is the same.',
      '**Privacy.** Pasted or uploaded HTML is processed on your device and is not sent anywhere. When you enter an address, your browser requests that page from its own website, as it would if you visited it.',
      '**Limits.** It checks one page at a time, not a whole site, and it reads the HTML source only. Text that a page adds later with JavaScript will not be seen.',
    ],
  },
  {
    type: 'cards',
    title: 'What each tag does',
    columns: 2,
    variant: 'compact',
    items: [
      {
        title: 'Title tag',
        body: 'The title appears in the browser tab and is usually the clickable headline in search results. Put the main topic first and keep it specific to the page. Search engines can rewrite or shorten titles, so treat the length guide as a guide, not a rule.',
      },
      {
        title: 'Meta description',
        body: 'A short summary that search engines may show under the title. It does not directly affect rankings, but a clear description can help people decide to click.',
      },
      {
        title: 'Canonical link',
        body: 'Tells search engines which URL is the main version when the same content can be reached at more than one address, for example with and without tracking parameters.',
      },
      {
        title: 'Robots meta tag',
        body: 'Controls indexing for the page. Pages are indexed and links followed by default, so you only need this tag when you want something different, such as `noindex` on a thank-you page.',
      },
      {
        title: 'Open Graph and Twitter/X cards',
        body: 'These control the title, description and image shown when the page is shared on platforms such as Facebook, LinkedIn, WhatsApp and X. When a share image is provided the tool uses the large image card, otherwise the compact summary card.',
      },
    ],
  },
  {
    type: 'custom',
    render: () => (
      <Section title="Example output">
        <pre className="ds-code" tabIndex={0} aria-label="Example output">
          <code>{EXAMPLE_OUTPUT}</code>
        </pre>
      </Section>
    ),
  },
  {
    type: 'prose',
    title: 'Good to know',
    body: [],
    list: [
      'Special characters such as `&`, `<` and quotation marks are converted to HTML entities, so the output stays valid.',
      'Correct meta tags help search engines and social platforms understand a page. They do not guarantee higher rankings or a particular appearance in results.',
      'Every page on a site should have its own title and description.',
    ],
  },
  {
    type: 'prose',
    title: 'Need this automated?',
    body: ['Need a review of titles, indexing, structured data and analytics across a whole site? See [SEO, AEO and analytics support](/website-development/#built-to-be-found).'],
  },
  {
    type: 'prose',
    title: 'Related tools',
    body: [],
    list: [
      '[FAQ Schema Generator](/tools/faq-schema-generator/): create FAQPage structured data in JSON-LD.',
      '[AI Prompt Builder](/tools/ai-prompt-builder/): build structured prompts, including SEO content briefs.',
      '[Back to all free tools](/tools/)',
    ],
  },
]
