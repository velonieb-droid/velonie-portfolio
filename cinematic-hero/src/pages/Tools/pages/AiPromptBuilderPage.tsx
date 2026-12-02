import { useId, useRef, useState } from 'react'
import { Section } from '../../../design-system/components'
import { Button, Field, Panel, Select, TextArea, TextInput, ToolWorkspace, useStatus } from '../../../design-system/forms'
import type { Block } from '../../../design-system/types'
import { buildPrompt, promptTips } from '../logic/prompt-builder.ts'
import { TEMPLATES, TONES } from '../logic/prompt-templates.ts'
import { ToolLayout, useToolTracker } from '../ToolLayout'
import { Mark, Req } from '../tools-pages-b'
import { copyOutput, downloadOutput } from '../tools-pages-b-output'

/*
 * AI Prompt Builder (live: /tools/ai-prompt-builder/).
 * DOM binding of assets/tools/js/prompt-builder.js init() rebuilt in React; the
 * prompt assembly, checklist and templates are the verbatim ports in logic/.
 */

const PATH = '/tools/ai-prompt-builder/'

type PromptField = 'role' | 'objective' | 'context' | 'input' | 'instructions' | 'constraints' | 'tone' | 'format'
type PromptForm = Record<PromptField, string>
interface Template {
  id: string
  category: string
  name: string
  fields: Partial<PromptForm>
}

const FIELDS: PromptField[] = ['role', 'objective', 'context', 'input', 'instructions', 'constraints', 'tone', 'format']
const EMPTY: PromptForm = { role: '', objective: '', context: '', input: '', instructions: '', constraints: '', tone: '', format: '' }
const trim = (value: string) => String(value ?? '').trim()

// The template menu, grouped by category (same order as the live page).
const GROUPS = (() => {
  const groups = new Map<string, Template[]>()
  ;(TEMPLATES as Template[]).forEach((t) => {
    if (!groups.has(t.category)) groups.set(t.category, [])
    groups.get(t.category)!.push(t)
  })
  return Array.from(groups.entries())
})()

export default function AiPromptBuilderPage() {
  const tracker = useToolTracker('ai_prompt_builder')
  const { setStatus, statusNode } = useStatus()
  const [form, setForm] = useState<PromptForm>(EMPTY)
  const [template, setTemplate] = useState('')
  const [output, setOutput] = useState('')
  const [edited, setEdited] = useState(false)
  const [shown, setShown] = useState(false)
  const [available, setAvailable] = useState(false)
  const [objectiveErr, setObjectiveErr] = useState('')
  const formRef = useRef<HTMLFormElement>(null)
  const toneListId = useId().replace(/:/g, '') + '-tones'
  const outputId = useId().replace(/:/g, '') + '-output'

  const tips = promptTips(form) as { ok: boolean; text: string }[]

  /** The live page's render(force): never overwrite a hand-edited prompt unless asked to. */
  function render(values: PromptForm, force: boolean) {
    const prompt = buildPrompt(values)
    const hasObjective = !!prompt
    setObjectiveErr('')
    if (edited && !force) return
    setEdited(false)
    setOutput(prompt)
    setShown(hasObjective)
    setAvailable(hasObjective)
    if (hasObjective) tracker.generate()
  }

  function change(field: PromptField, value: string) {
    const next = { ...form, [field]: value }
    setForm(next)
    render(next, false)
  }

  function onObjectiveBlur() {
    const others = FIELDS.some((f) => f !== 'objective' && trim(form[f]))
    if (!trim(form.objective) && others) setObjectiveErr('Enter the main objective to build the prompt.')
  }

  function onTemplate(value: string) {
    // The select sits inside the live form, so its 'input' event ran render(false) first (clearing the objective error).
    render(form, false)
    setTemplate(value)
    const chosen = (TEMPLATES as Template[]).find((t) => t.id === value)
    if (!chosen) return
    const hasWork = edited || FIELDS.some((f) => trim(form[f]))
    if (hasWork && !window.confirm('Load this template? It replaces what is in the form now.')) {
      setTemplate('')
      return
    }
    const next = Object.fromEntries(FIELDS.map((f) => [f, chosen.fields[f] || ''])) as PromptForm
    setForm(next)
    render(next, true)
    setStatus('Template loaded. Replace the [placeholders] with your details.', 'ok')
  }

  function reset() {
    setForm(EMPTY)
    setTemplate('')
    render(EMPTY, true)
    setStatus('Form cleared.', 'ok')
    // "AI role" is the first text input of the form.
    formRef.current?.querySelector<HTMLInputElement>('input')?.focus()
  }

  const getOutput = () => (trim(output) ? output : '')

  const textField = (field: PromptField, label: string, opts: { rows: number; placeholder: string; hint?: string }) => (
    <Field label={label} hint={opts.hint}>
      {({ id, describedBy }) => <TextArea id={id} rows={opts.rows} aria-describedby={describedBy} placeholder={opts.placeholder} value={form[field]} onChange={(e) => change(field, e.target.value)} />}
    </Field>
  )

  const formPanel = (
    <Panel title="Prompt details">
      <form ref={formRef} className="tb-form" noValidate onSubmit={(e) => e.preventDefault()}>
        <Field label="Start from a template" optional hint="Templates fill the form with a starting point. Replace the [placeholders] with your own details.">
          {({ id, describedBy }) => (
            <Select id={id} aria-describedby={describedBy} value={template} onChange={(e) => onTemplate(e.target.value)}>
              <option value="">Choose a template…</option>
              {GROUPS.map(([category, list]) => (
                <optgroup key={category} label={category}>
                  {list.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </optgroup>
              ))}
            </Select>
          )}
        </Field>

        <Field label="AI role">
          {({ id }) => <TextInput type="text" id={id} autoComplete="off" placeholder="an experienced email copywriter" value={form.role} onChange={(e) => change('role', e.target.value)} />}
        </Field>

        <Field
          label={
            <>
              Main task or objective <Req />
            </>
          }
          error={objectiveErr || undefined}
        >
          {({ id, describedBy, invalid }) => (
            <TextArea
              id={id}
              rows={2}
              required
              aria-describedby={describedBy}
              aria-invalid={invalid}
              placeholder="What should the assistant produce?"
              value={form.objective}
              onChange={(e) => change('objective', e.target.value)}
              onBlur={onObjectiveBlur}
            />
          )}
        </Field>

        {textField('context', 'Business or project context', { rows: 3, placeholder: 'Who is this for? What is the business and the situation?' })}
        {textField('input', 'Input information', { rows: 3, placeholder: 'Notes, data or text the assistant should work from', hint: 'Remove passwords, API keys and personal data before pasting a prompt into any AI assistant.' })}
        {textField('instructions', 'Instructions', { rows: 4, placeholder: 'One step per line', hint: 'One step per line. They are numbered for you.' })}
        {textField('constraints', 'Constraints', { rows: 3, placeholder: 'One rule per line, such as length limits or things to avoid', hint: 'One rule per line. They become a bullet list.' })}

        <Field label="Preferred tone">
          {({ id }) => (
            <>
              <TextInput type="text" id={id} list={toneListId} autoComplete="off" placeholder="Choose or type a tone" value={form.tone} onChange={(e) => change('tone', e.target.value)} />
              <datalist id={toneListId}>
                {(TONES as string[]).map((tone) => (
                  <option key={tone} value={tone} />
                ))}
              </datalist>
            </>
          )}
        </Field>

        {textField('format', 'Expected output format', { rows: 2, placeholder: 'For example: a table, a bullet list, or an email with a subject line' })}

        <div className="tb-actions">
          <Button variant="quiet" onClick={reset}>
            Clear form
          </Button>
        </div>
      </form>
    </Panel>
  )

  const outputPanel = (
    <Panel title="Your prompt">
      <div className="tb-output-body">
        {shown ? (
          <div className="ds-field">
            <label htmlFor={outputId} className="ds-field__label">
              Editable: adjust the wording before you copy
            </label>
            <TextArea
              id={outputId}
              className="tb-prompt-output"
              spellCheck
              value={output}
              onChange={(e) => {
                setOutput(e.target.value)
                setEdited(true)
                setAvailable(!!trim(e.target.value))
              }}
            />
            {edited && (
              <p className="tb-edited">
                You edited the prompt, so form changes will not overwrite it.
                <Button
                  variant="secondary"
                  className="btn--sm"
                  onClick={() => {
                    render(form, true)
                    setStatus('Prompt rebuilt from the form.', 'ok')
                  }}
                >
                  Rebuild from form
                </Button>
              </p>
            )}
          </div>
        ) : (
          <p className="tb-empty">Enter the main objective, or choose a template, to build your prompt.</p>
        )}
      </div>
      <div className="tb-actions">
        <Button disabled={!available} onClick={() => void copyOutput(getOutput(), setStatus, tracker)}>
          Copy prompt
        </Button>
        <Button variant="secondary" disabled={!available} onClick={() => downloadOutput(getOutput(), 'ai-prompt.txt', 'text/plain', setStatus, tracker)}>
          Download .txt
        </Button>
      </div>
      {statusNode}

      <h3 className="tb-checklist-title">Prompt quality checklist</h3>
      <ul className="tb-marks" aria-label="Prompt quality checklist">
        {tips.map((tip) => (
          <li key={tip.text}>
            <Mark level={tip.ok ? 'ok' : 'warn'} label={tip.ok ? 'Done: ' : 'To do: '} />
            <span>{tip.text}</span>
          </li>
        ))}
      </ul>
    </Panel>
  )

  return (
    <ToolLayout
      path={PATH}
      hero={{
        eyebrow: 'Free prompt tool',
        title: 'AI Prompt Builder',
        lede: 'Turn a rough idea into a clear, structured prompt you can paste into ChatGPT, Claude, Gemini or any other AI assistant.',
      }}
      localNote="This is a prompt builder, not an AI. It arranges your text with fixed rules in your browser. Nothing is sent to an AI service, uploaded or stored."
      noscript="This tool needs JavaScript to build the prompt. The guide further down the page explains the structure so you can write one by hand."
      guide={GUIDE}
    >
      <div className="tb-page">
        <ToolWorkspace form={formPanel} output={outputPanel} />
      </div>
    </ToolLayout>
  )
}

const EXAMPLE_PROMPT = `# Role
You are an experienced B2B email copywriter.

# Objective
Write a short outreach email that introduces our bookkeeping service to dental clinics.

# Instructions
1. Open with a specific problem the reader recognises
2. End with a single clear call to action

# Constraints
- Maximum 130 words
- No invented statistics

# Output format
A subject line, then the email body in plain text.`

const GUIDE: Block[] = [
  {
    type: 'prose',
    title: 'How to use the builder',
    body: [],
    ordered: true,
    list: [
      'Pick a template or start with an empty form.',
      'Fill in the sections. Only the main objective is required, but each extra section usually improves the answer you get.',
      'Watch the checklist to see what is still missing.',
      'Edit the final prompt if you want, then copy it or download it as a text file and paste it into your AI assistant.',
    ],
  },
  {
    type: 'prose',
    title: 'What this tool does and does not do',
    body: [
      'The builder takes what you type and arranges it under clear headings: role, objective, context, input, instructions, constraints, tone and output format. That is all it does. It does not generate ideas, rewrite your text or call an AI model, and the same input always produces the same prompt.',
    ],
  },
  {
    type: 'prose',
    title: 'Why structure helps',
    body: [],
    list: [
      '**Role** points the assistant to the right expertise and vocabulary.',
      '**Objective** states the one result you need, so the answer does not drift.',
      '**Context** gives the audience and situation the assistant cannot guess.',
      '**Instructions** break the work into steps you can check.',
      '**Constraints** set limits such as length, scope and what must not be invented.',
      '**Output format** saves you from reformatting the answer afterwards.',
    ],
  },
  {
    type: 'custom',
    render: () => (
      <Section title="Example prompt">
        <pre className="ds-code" tabIndex={0} aria-label="Example prompt">
          <code>{EXAMPLE_PROMPT}</code>
        </pre>
      </Section>
    ),
  },
  {
    type: 'prose',
    title: 'Template categories',
    body: ['Templates are included for business and marketing, SEO and content, CRM automation, AI agent configuration, website development and workflow troubleshooting.'],
  },
  {
    type: 'prose',
    title: 'Need this automated?',
    body: ['To use prompts inside a working process, see [n8n and GoHighLevel integration](/n8n-go-highlevel-integration/), including AI processing steps between your tools.'],
  },
  {
    type: 'prose',
    title: 'Related tools',
    body: [],
    list: [
      '[SEO Meta Tag Generator](/tools/seo-meta-generator/): title, description, canonical and social tags.',
      '[FAQ Schema Generator](/tools/faq-schema-generator/): create FAQPage structured data in JSON-LD.',
      '[Back to all free tools](/tools/)',
    ],
  },
]
