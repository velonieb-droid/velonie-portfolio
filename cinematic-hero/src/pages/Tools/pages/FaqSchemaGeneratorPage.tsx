import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Section } from '../../../design-system/components'
import { Button, Checkbox, CodeOutput, Field, Panel, TextArea, TextInput, ToolWorkspace, useStatus } from '../../../design-system/forms'
import type { Block } from '../../../design-system/types'
import { buildFaqOutput, validateFaq } from '../logic/faq-schema.ts'
import { ToolLayout, useToolTracker } from '../ToolLayout'
import '../tools-pages-b'
import { copyOutput, downloadOutput } from '../tools-pages-b-output'

/*
 * FAQ Schema Generator (live: /tools/faq-schema-generator/).
 * DOM binding of assets/tools/js/faq-schema.js init() rebuilt in React; the
 * validation and JSON-LD builders are the verbatim port in logic/faq-schema.ts.
 */

const PATH = '/tools/faq-schema-generator/'

interface Item {
  key: number
  question: string
  answer: string
}
type Focus = { key: number; control?: 'up' | 'down' }

// Row keys only need to be unique, so a module counter will do. The first row always has
// key 0, so the prerendered HTML and the hydrating client agree on it.
let nextKey = 0
const blank = (): Item => ({ key: ++nextKey, question: '', answer: '' })

const EXAMPLE = [
  { question: 'How long does a CRM setup take?', answer: 'Most small-business CRM setups take one to two weeks, depending on the number of pipelines, forms and automations involved.' },
  { question: 'Do you offer support after launch?', answer: 'Yes. Every build includes a 14-day support window for fixes and small adjustments.' },
]

export default function FaqSchemaGeneratorPage() {
  const tracker = useToolTracker('faq_schema_generator')
  const { setStatus, statusNode } = useStatus()
  const [items, setItems] = useState<Item[]>(() => [{ key: 0, question: '', answer: '' }])
  const [wrap, setWrap] = useState(true)
  // Where focus goes after the next render (add / move / remove / clear).
  const pendingFocus = useRef<Focus | null>(null)
  const setFocus = (f: Focus) => {
    pendingFocus.current = f
  }
  const listRef = useRef<HTMLOListElement>(null)

  const { rowErrors, complete, valid, message } = validateFaq(items) as {
    rowErrors: { question: string; answer: string }[]
    complete: { question: string; answer: string }[]
    valid: boolean
    message: string
  }
  const current = valid ? buildFaqOutput(complete, wrap) : ''

  useEffect(() => {
    if (valid) tracker.generate()
  }, [valid, tracker])

  // Focus after add / move / remove / clear, as the live page did after rebuilding the list:
  // the moved arrow button (or the question when that arrow is now disabled), otherwise the question.
  useLayoutEffect(() => {
    const focus = pendingFocus.current
    if (!focus || !listRef.current) return
    pendingFocus.current = null
    const row = listRef.current.querySelector<HTMLElement>(`[data-row="${focus.key}"]`)
    const question = row?.querySelector<HTMLInputElement>('input')
    const arrow = focus.control ? row?.querySelector<HTMLButtonElement>(`[data-control="${focus.control}"]`) : null
    ;(arrow && !arrow.disabled ? arrow : question)?.focus()
  })

  const update = (index: number, field: 'question' | 'answer', value: string) => setItems((prev) => prev.map((it, i) => (i === index ? { ...it, [field]: value } : it)))

  function move(index: number, delta: number) {
    const target = index + delta
    if (target < 0 || target >= items.length) return
    const next = items.slice()
    ;[next[index], next[target]] = [next[target], next[index]]
    setItems(next)
    setFocus({ key: next[target].key, control: delta < 0 ? 'up' : 'down' })
  }

  function removeItem(index: number) {
    const next = items.filter((_, i) => i !== index)
    if (next.length === 0) next.push(blank())
    setItems(next)
    setFocus({ key: next[Math.min(index, next.length - 1)].key })
    setStatus('Item removed.', 'ok')
  }

  function addItem() {
    const item = blank()
    setItems([...items, item])
    setFocus({ key: item.key })
  }

  function reset() {
    const item = blank()
    setItems([item])
    setWrap(true)
    setFocus({ key: item.key })
    setStatus('All items cleared.', 'ok')
  }

  function loadExample() {
    setItems(EXAMPLE.map((e) => ({ key: ++nextKey, ...e })))
  }

  const formPanel = (
    <Panel title="Questions and answers">
      <ol ref={listRef} className="tb-rows">
        {items.map((item, index) => {
          const n = index + 1
          const err = rowErrors[index]
          return (
            <li key={item.key} className="tb-row" data-row={item.key}>
              <div className="tb-row__head">
                <p className="tb-row__title">
                  <strong>{`Question ${n}`}</strong>
                </p>
                <div className="tb-row-tools">
                  <Button variant="quiet" className="tb-icon-btn" data-control="up" aria-label={`Move up question ${n}`} disabled={index === 0} onClick={() => move(index, -1)}>
                    ↑
                  </Button>
                  <Button variant="quiet" className="tb-icon-btn" data-control="down" aria-label={`Move down question ${n}`} disabled={index === items.length - 1} onClick={() => move(index, 1)}>
                    ↓
                  </Button>
                  <Button variant="quiet" className="tb-icon-btn" aria-label={`Remove question ${n}`} onClick={() => removeItem(index)}>
                    ✕
                  </Button>
                </div>
              </div>
              <Field label="Question" error={err.question || undefined}>
                {({ id, describedBy, invalid }) => (
                  <TextInput
                    type="text"
                    id={id}
                    autoComplete="off"
                    placeholder="What do customers ask?"
                    aria-describedby={describedBy}
                    aria-invalid={invalid}
                    value={item.question}
                    onChange={(e) => update(index, 'question', e.target.value)}
                  />
                )}
              </Field>
              <Field label="Answer" error={err.answer || undefined}>
                {({ id, describedBy, invalid }) => (
                  <TextArea
                    id={id}
                    rows={3}
                    placeholder="Write the full answer in plain text."
                    aria-describedby={describedBy}
                    aria-invalid={invalid}
                    value={item.answer}
                    onChange={(e) => update(index, 'answer', e.target.value)}
                  />
                )}
              </Field>
            </li>
          )
        })}
      </ol>
      <div className="tb-actions">
        <Button className="btn--sm" onClick={addItem}>
          + Add question
        </Button>
        <Button variant="secondary" className="btn--sm" onClick={loadExample}>
          Load example
        </Button>
        <Button variant="quiet" onClick={reset}>
          Clear all
        </Button>
      </div>
    </Panel>
  )

  const outputPanel = (
    <Panel title="Generated JSON-LD">
      <Checkbox label="Include the <script> tag so it can be pasted straight into HTML" checked={wrap} onChange={(e) => setWrap(e.target.checked)} />
      <div className="tb-output-body">{valid ? <CodeOutput value={current} label="Generated FAQ schema" /> : <p className="tb-empty">{message}</p>}</div>
      <p className="tb-hint">{valid ? `${complete.length} question${complete.length === 1 ? '' : 's'} in the schema` : ''}</p>
      <div className="tb-actions">
        <Button disabled={!valid} onClick={() => void copyOutput(current, setStatus, tracker)}>
          Copy schema
        </Button>
        <Button
          variant="secondary"
          disabled={!valid}
          onClick={() => downloadOutput(current, wrap ? 'faq-schema.html' : 'faq-schema.json', wrap ? 'text/html' : 'application/ld+json', setStatus, tracker)}
        >
          Download
        </Button>
      </div>
      {statusNode}
    </Panel>
  )

  return (
    <ToolLayout
      path={PATH}
      hero={{
        eyebrow: 'Free structured data tool',
        title: 'FAQ Schema Generator',
        lede: 'Add your questions and answers and get valid Schema.org FAQPage markup in JSON-LD, ready to paste into your page.',
      }}
      localNote="Runs in your browser. Nothing you type is uploaded or stored."
      noscript="This tool needs JavaScript to build the schema. The guide further down the page shows the FAQPage format so you can write it by hand."
      guide={GUIDE}
    >
      <div className="tb-page">
        <ToolWorkspace form={formPanel} output={outputPanel} />
      </div>
    </ToolLayout>
  )
}

const EXAMPLE_OUTPUT = `{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "How long does a CRM setup take?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Most small-business CRM setups take one to two weeks."
      }
    }
  ]
}`

const GUIDE: Block[] = [
  {
    type: 'prose',
    title: 'How to use the generator',
    body: [],
    ordered: true,
    list: [
      'Type a question and its answer. Use **Add question** for more.',
      'Use the arrows to change the order, or the ✕ button to remove an item.',
      'Copy or download the result and paste it into the HTML of the page that shows the same questions and answers.',
    ],
  },
  {
    type: 'prose',
    title: 'What FAQ schema is',
    body: [
      'FAQPage is a Schema.org type that describes a list of questions and their answers in a format machines can read. It is added to a page as JSON-LD inside a `<script type="application/ld+json">` element. It does not change how the page looks to visitors.',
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
    title: 'Will this give me rich results in Google?',
    body: [
      'No, and no tool can promise that. Valid structured data does not guarantee any special appearance in search results. Google has also retired the FAQ rich result, so FAQ markup no longer produces the expandable questions that used to appear under a listing. The markup is still valid Schema.org data that describes your content clearly to search engines and other systems that read structured data.',
    ],
  },
  {
    type: 'prose',
    title: 'Good to know',
    body: [],
    list: [
      'Only mark up questions and answers that are visible on the same page.',
      'Answers are treated as plain text. Quotation marks, emoji and other Unicode characters are handled for you.',
      // Verbatim from the live page, which renders "<" here (its source has a bare "<" where "<" was presumably meant).
      'The tool writes the `<` character as `<`. This is standard JSON, and it means text such as `</script>` in an answer cannot break the page you paste it into.',
      'Rows that are completely empty are ignored. A row with only a question or only an answer must be completed or removed.',
    ],
  },
  {
    type: 'prose',
    title: 'Need this automated?',
    body: ['Need schema, indexing and AEO checked across a whole site? See [SEO, AEO and analytics support](/website-development/#built-to-be-found).'],
  },
  {
    type: 'prose',
    title: 'Related tools',
    body: [],
    list: [
      '[SEO Meta Tag Generator](/tools/seo-meta-generator/): title, description, canonical and social tags.',
      '[AI Prompt Builder](/tools/ai-prompt-builder/): build structured prompts for AI assistants.',
      '[Back to all free tools](/tools/)',
    ],
  },
]
