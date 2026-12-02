import { useEffect, useRef, useState } from 'react'
import { Icon } from '../../../components/ui/Icon'
import { renderRich } from '../../../design-system/RichText'
import { Button, CodeOutput, Field, Panel, Select, TextInput, ToolWorkspace, useStatus } from '../../../design-system/forms'
import type { Block } from '../../../design-system/types'
import { copyText, CURRENCIES, downloadText, formatMoney } from '../logic/core'
import { buildRoiSummary, computeRoi, paybackText, roiProblem, TASK_PRESETS } from '../logic/roi-calculator'
import { ToolLayout, useToolTracker } from '../ToolLayout'
import '../tools-pages.css'

/*
 * Automation ROI Calculator (live: /tools/automation-roi-calculator/).
 * The arithmetic is the live tool's (logic/roi-calculator.ts, unchanged); this
 * file mirrors the DOM binding of assets/tools/js/roi-calculator.js init():
 * task rows with suggestions, live calculation, Load example / Clear,
 * Copy summary / Download .txt, and the same GA4 tool events.
 */

const PATH = '/tools/automation-roi-calculator/'
const FILENAME = 'automation-roi-estimate.txt'

interface Task {
  id: number
  name: string
  hours: string
  people: string
  automatable: string
}

let nextTaskId = 0
const blankTask = (): Task => ({ id: ++nextTaskId, name: '', hours: '', people: '1', automatable: '70' })
const makeTask = (t: Omit<Task, 'id'>): Task => ({ id: ++nextTaskId, ...t })

type GlobalKey = 'hourlyCost' | 'weeksPerYear' | 'missedLeads' | 'recoverable' | 'closeRate' | 'averageSale' | 'setupCost' | 'monthlyCost'
type Globals = Record<GlobalKey, string>

/** The form's default values (what form.reset() restores on the live page). */
const DEFAULTS: Globals = { hourlyCost: '', weeksPerYear: '48', missedLeads: '', recoverable: '', closeRate: '', averageSale: '', setupCost: '', monthlyCost: '' }
const DEFAULT_CURRENCY = CURRENCIES[0] as string

const PRESETS = TASK_PRESETS as unknown as { group: string; tasks: [string, number][] }[]
const ALL_PRESETS = PRESETS.flatMap((g) => g.tasks)

type FocusTarget = { id: number; field: 'name' | 'hours' }

function TaskRow({
  task,
  n,
  onChange,
  onRemove,
  register,
}: {
  task: Task
  n: number
  onChange: (patch: Partial<Task>, focus?: FocusTarget['field']) => void
  onRemove: () => void
  register: (field: FocusTarget['field'], el: HTMLInputElement | null) => void
}) {
  return (
    <li className="tl-task-row">
      <Field label={`Suggestions for task ${n}`} className="tl-task-row__wide">
        {({ id }) => (
          <Select
            id={id}
            value=""
            onChange={(e) => {
              const found = ALL_PRESETS.find(([label]) => label === e.target.value)
              if (!found) return
              // Suggestions fill the task name and a starting percentage. Both stay editable.
              onChange({ name: found[0], automatable: String(found[1]) }, 'hours')
            }}
          >
            <option value="">Choose a common task…</option>
            {PRESETS.map(({ group, tasks }) => (
              <optgroup key={group} label={group}>
                {tasks.map(([label, percent]) => (
                  <option key={label} value={label}>{`${label} (about ${percent}%)`}</option>
                ))}
              </optgroup>
            ))}
          </Select>
        )}
      </Field>
      <Field label={`Task ${n} name`} className="tl-task-row__wide">
        {({ id }) => (
          <input
            id={id}
            className="ds-input"
            ref={(el) => register('name', el)}
            type="text"
            placeholder="Pick a suggestion above or type your own"
            autoComplete="off"
            value={task.name}
            onChange={(e) => onChange({ name: e.target.value })}
          />
        )}
      </Field>
      <Field label="Hours per week">
        {({ id }) => (
          <input
            id={id}
            className="ds-input"
            ref={(el) => register('hours', el)}
            type="number"
            min="0"
            step="any"
            inputMode="decimal"
            value={task.hours}
            onChange={(e) => onChange({ hours: e.target.value })}
          />
        )}
      </Field>
      <Field label="People">
        {({ id }) => <TextInput id={id} type="number" min="0" step="1" inputMode="numeric" value={task.people} onChange={(e) => onChange({ people: e.target.value })} />}
      </Field>
      <Field label="% automatable">
        {({ id }) => (
          <TextInput id={id} type="number" min="0" max="100" step="1" inputMode="numeric" value={task.automatable} onChange={(e) => onChange({ automatable: e.target.value })} />
        )}
      </Field>
      <button type="button" className="ds-btn-quiet tl-icon-btn" aria-label={`Remove task ${n}`} onClick={onRemove}>
        <Icon name="close" size={16} />
      </button>
    </li>
  )
}

function NumberField({
  label,
  value,
  onChange,
  hint,
  optional,
  ...attrs
}: {
  label: string
  value: string
  onChange: (v: string) => void
  hint?: string
  optional?: boolean
  min?: string
  max?: string
  step?: string
  inputMode?: 'decimal' | 'numeric'
  autoComplete?: string
}) {
  return (
    <Field label={label} hint={hint} optional={optional}>
      {({ id, describedBy }) => <TextInput id={id} type="number" aria-describedby={describedBy} value={value} onChange={(e) => onChange(e.target.value)} {...attrs} />}
    </Field>
  )
}

function RoiCalculator() {
  const tracker = useToolTracker('automation_roi_calculator')
  const { setStatus, statusNode } = useStatus()
  const [tasks, setTasks] = useState<Task[]>(() => [blankTask()])
  const [g, setG] = useState<Globals>(DEFAULTS)
  const [currency, setCurrency] = useState(DEFAULT_CURRENCY)

  // Focus handling of the live renderTasks(focusIndex) / the suggestion picker.
  const inputs = useRef(new Map<string, HTMLInputElement>())
  const pendingFocus = useRef<FocusTarget | null>(null)
  useEffect(() => {
    const target = pendingFocus.current
    if (!target) return
    pendingFocus.current = null
    inputs.current.get(`${target.id}-${target.field}`)?.focus()
  })

  const set = (key: GlobalKey) => (v: string) => setG((prev) => ({ ...prev, [key]: v }))

  // render(): the live calculation, on every change.
  const input = { ...g, tasks }
  const r = computeRoi(input)
  const problem: string = roiProblem(input)
  const ok = r.valid && !problem
  const summary: string = ok ? buildRoiSummary(r, currency) : ''
  const money = (n: number) => formatMoney(n, currency) as string

  useEffect(() => {
    if (ok) tracker.generate()
  })

  const updateTask = (index: number, patch: Partial<Task>, focus?: FocusTarget['field']) => {
    if (focus) pendingFocus.current = { id: tasks[index].id, field: focus }
    setTasks((prev) => prev.map((t, i) => (i === index ? { ...t, ...patch } : t)))
  }

  const removeTask = (index: number) => {
    const next = tasks.filter((_, i) => i !== index)
    if (!next.length) next.push(blankTask())
    pendingFocus.current = { id: next[Math.min(index, next.length - 1)].id, field: 'name' }
    setTasks(next)
  }

  const addTask = () => {
    const task = blankTask()
    pendingFocus.current = { id: task.id, field: 'name' }
    setTasks((prev) => [...prev, task])
  }

  const reset = () => {
    setG(DEFAULTS)
    setCurrency(DEFAULT_CURRENCY)
    setTasks([blankTask()])
    setStatus('Calculator cleared.', 'ok')
  }

  const loadExample = () => {
    // form.reset() first, so the currency returns to its default too.
    setCurrency(DEFAULT_CURRENCY)
    setTasks([
      makeTask({ name: 'Following up new leads by hand', hours: '6', people: '1', automatable: '80' }),
      makeTask({ name: 'Booking and rescheduling appointments', hours: '4', people: '1', automatable: '70' }),
      makeTask({ name: 'Copying data between tools', hours: '3', people: '2', automatable: '90' }),
    ])
    setG({ hourlyCost: '28', weeksPerYear: '48', missedLeads: '10', recoverable: '30', closeRate: '20', averageSale: '400', setupCost: '2500', monthlyCost: '150' })
  }

  const copy = async () => {
    if (!summary) return
    const done = await copyText(summary)
    setStatus(done ? 'Copied to clipboard.' : 'Copy failed. Select the text and copy it manually.', done ? 'ok' : 'bad')
    if (done) tracker.copy()
  }

  const download = () => {
    if (!summary) return
    try {
      downloadText(FILENAME, summary, 'text/plain')
      setStatus('Download started.', 'ok')
      tracker.download()
    } catch {
      setStatus('Download failed in this browser. Use Copy instead.', 'bad')
    }
  }

  const top = Math.max(r.benefit, r.cost, 1)
  const bar = (value: number) => ({ width: `${Math.max((value / top) * 100, value > 0 ? 2 : 0)}%` })

  const form = (
    <Panel title="Your numbers">
      <form noValidate onSubmit={(e) => e.preventDefault()}>
        <fieldset className="ds-fieldset">
          <legend>Manual work you could automate</legend>
          <ol className="tl-task-list">
            {tasks.map((task, index) => (
              <TaskRow
                key={task.id}
                task={task}
                n={index + 1}
                onChange={(patch, focus) => updateTask(index, patch, focus)}
                onRemove={() => removeTask(index)}
                register={(field, el) => {
                  const key = `${task.id}-${field}`
                  if (el) inputs.current.set(key, el)
                  else inputs.current.delete(key)
                }}
              />
            ))}
          </ol>
          <div className="tl-actions">
            <Button variant="primary" className="btn--sm" onClick={addTask}>
              + Add task
            </Button>
          </div>
          <p className="ds-field__hint">
            {
              'Pick a common task to fill in its name and a starting percentage, or type your own. "% automatable" is how much of the task a workflow could take over. The suggested percentages are starting estimates, not measured statistics, so adjust them to your business.'
            }
          </p>
          <div className="ds-field-row">
            <NumberField
              label="Cost per hour"
              hint="Pay plus overheads for the people doing this work."
              min="0"
              step="any"
              inputMode="decimal"
              autoComplete="off"
              value={g.hourlyCost}
              onChange={set('hourlyCost')}
            />
            <Field label="Currency">
              {({ id }) => (
                <Select id={id} value={currency} onChange={(e) => setCurrency(e.target.value)}>
                  {CURRENCIES.map((code: string) => (
                    <option key={code} value={code}>
                      {code}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <NumberField label="Working weeks a year" min="1" max="52" step="1" inputMode="numeric" value={g.weeksPerYear} onChange={set('weeksPerYear')} />
          </div>
        </fieldset>

        <fieldset className="ds-fieldset">
          <legend>
            Leads you currently miss <span className="ds-field__optional">(optional)</span>
          </legend>
          <div className="ds-field-row tl-row-2">
            <NumberField label="Leads missed or answered late, per month" min="0" step="any" inputMode="decimal" autoComplete="off" value={g.missedLeads} onChange={set('missedLeads')} />
            <NumberField label="Share faster follow-up could recover (%)" min="0" max="100" step="1" inputMode="numeric" value={g.recoverable} onChange={set('recoverable')} />
            <NumberField label="Your close rate (%)" min="0" max="100" step="1" inputMode="numeric" value={g.closeRate} onChange={set('closeRate')} />
            <NumberField label="Average sale value" min="0" step="any" inputMode="decimal" autoComplete="off" value={g.averageSale} onChange={set('averageSale')} />
          </div>
        </fieldset>

        <fieldset className="ds-fieldset">
          <legend>Cost of automating</legend>
          <div className="ds-field-row tl-row-2">
            <NumberField label="One-time setup cost" optional min="0" step="any" inputMode="decimal" autoComplete="off" value={g.setupCost} onChange={set('setupCost')} />
            <NumberField label="Monthly software cost" optional min="0" step="any" inputMode="decimal" autoComplete="off" value={g.monthlyCost} onChange={set('monthlyCost')} />
          </div>
        </fieldset>

        <div className="tl-actions">
          <Button variant="secondary" onClick={loadExample}>
            Load example
          </Button>
          <Button variant="quiet" onClick={reset}>
            Clear
          </Button>
        </div>
      </form>
    </Panel>
  )

  const output = (
    <Panel title="Your estimate">
      <div className="tl-output">
        {!ok ? (
          <p className="tl-empty-state">{problem || 'Enter your numbers to see the estimate.'}</p>
        ) : (
          <div>
            <dl className="ds-results tl-results">
              <div className="ds-result ds-result--accent">
                <dt>Hours saved per year</dt>
                <dd>{Math.round(r.hoursSaved).toLocaleString('en')}</dd>
                <dd className="tl-result-note">{`about ${(r.hoursSaved / r.weeks).toFixed(1)} hours a week`}</dd>
              </div>
              <div className="ds-result ds-result--accent">
                <dt>Yearly benefit</dt>
                <dd>{money(r.benefit)}</dd>
              </div>
              <div className="ds-result">
                <dt>First-year net result</dt>
                <dd className={r.net < 0 ? 'tl-neg' : undefined}>{money(r.net)}</dd>
              </div>
              <div className="ds-result">
                <dt>First-year ROI</dt>
                <dd>{r.roiPercent === null ? 'n/a' : `${Math.round(r.roiPercent).toLocaleString('en')}%`}</dd>
              </div>
              <div className="ds-result tl-result--full">
                <dt>Payback period</dt>
                <dd>{paybackText(r.paybackMonths)}</dd>
              </div>
            </dl>
            {!(r.cost > 0) && <p className="ds-field__hint">Enter a setup or monthly cost to see ROI and payback.</p>}
            <div className="tl-bars" aria-hidden="true">
              <div className="tl-bar-row">
                <span>Value of saved time</span>
                <div className="tl-bar-track">
                  <div className="tl-bar tl-bar--good" style={bar(r.labourValue)} />
                </div>
                <b>{money(r.labourValue)}</b>
              </div>
              {r.recoveredRevenue > 0 && (
                <div className="tl-bar-row">
                  <span>Recovered revenue</span>
                  <div className="tl-bar-track">
                    <div className="tl-bar tl-bar--good2" style={bar(r.recoveredRevenue)} />
                  </div>
                  <b>{money(r.recoveredRevenue)}</b>
                </div>
              )}
              <div className="tl-bar-row">
                <span>First-year cost</span>
                <div className="tl-bar-track">
                  <div className="tl-bar tl-bar--cost" style={bar(r.cost)} />
                </div>
                <b>{money(r.cost)}</b>
              </div>
            </div>
            <p className="tl-sub">Summary</p>
            <CodeOutput value={summary} label="Estimate summary" />
          </div>
        )}
      </div>
      <div className="tl-actions">
        <Button variant="primary" onClick={copy} disabled={!ok}>
          Copy summary
        </Button>
        <Button variant="secondary" onClick={download} disabled={!ok}>
          Download .txt
        </Button>
      </div>
      {statusNode}
      <div className="tl-cta-box">
        <p>{renderRich('**Want a second opinion on these numbers?** I can review your workflows and tell you what is realistic to automate.')}</p>
        <a className="btn btn--ghost btn--sm" href="/#book" data-booking-cta="">
          <span>Book a 20-minute call</span>
        </a>
      </div>
    </Panel>
  )

  return <ToolWorkspace form={form} output={output} />
}

const guide: Block[] = [
  {
    type: 'prose',
    title: 'How to use the calculator',
    body: [],
    ordered: true,
    list: [
      'Pick tasks from the suggestions, or type your own, and enter the hours each takes per week and how many people do it.',
      'Check the suggested share that could be automated and adjust it, then enter what an hour of that work costs you.',
      'If slow follow-up is costing you leads, fill in the missed leads section.',
      'Enter what automating would cost to see the first-year return and the payback period.',
    ],
  },
  {
    type: 'prose',
    title: 'How the numbers are worked out',
    body: [],
    list: [
      '**Hours saved per year** = hours per week × people × share automatable × working weeks, added up across tasks.',
      '**Value of saved time** = hours saved × cost per hour.',
      '**Recovered revenue** = missed leads per month × share recoverable × close rate × average sale × 12.',
      '**Yearly benefit** = value of saved time + recovered revenue.',
      '**First-year cost** = setup cost + monthly cost × 12.',
      '**First-year ROI** = (yearly benefit − first-year cost) ÷ first-year cost.',
      '**Payback period** = setup cost ÷ (monthly benefit − monthly cost).',
    ],
  },
  {
    type: 'prose',
    title: 'Where the suggested percentages come from',
    body: [
      'The suggestions are starting estimates based on how rule-based a task is. They are not measured statistics, and no published study gives a reliable figure for each of these tasks. Change them whenever your process is different.',
    ],
    list: [
      '**About 90%:** rule-based from start to finish, such as appointment reminders, review requests and copying data between tools. A trigger starts fixed steps.',
      '**About 80%:** rule-based, with a person handling the exceptions, such as lead follow-up and booking changes.',
      '**About 70%:** mostly rule-based, but someone reviews or approves the result, such as invoices and reports.',
      '**About 60%:** the routine parts automate while the writing or decisions stay with a person, such as proposals and social posts.',
      '**About 50%:** automation handles the common cases only, such as answering frequent customer questions.',
    ],
  },
  {
    type: 'prose',
    title: 'Read the result with care',
    body: [],
    list: [
      'This is arithmetic on the numbers you enter. It is an estimate, not a forecast or a guarantee.',
      'Saved hours only become saved money if that time is used for other valuable work or the cost is actually removed.',
      'Be conservative with the share that can be automated and the share of leads you could recover. Small changes there move the result a lot.',
      'Costs such as maintenance, training and the time to manage a new system are not included unless you add them to the cost fields.',
    ],
  },
  {
    type: 'prose',
    title: 'Need this automated?',
    body: [
      'If the estimate shows hours worth automating, see [GoHighLevel CRM workflow automation](/ghl-workflow-automation/) for lead follow-up, booking reminders and pipeline updates built with clear rules and testing.',
    ],
  },
  {
    type: 'prose',
    title: 'Related tools',
    body: [],
    list: [
      '[SMS Segment and Cost Calculator](/tools/sms-segment-calculator/): check message length and campaign cost.',
      '[Invoice Generator](/tools/invoice-generator/): create a branded invoice and save it as a PDF.',
      '[Back to all free tools](/tools/)',
    ],
  },
]

export default function AutomationRoiCalculatorPage() {
  return (
    <div className="tl-page">
      <ToolLayout
        path={PATH}
        hero={{
          eyebrow: 'Free business calculator',
          title: 'Automation ROI Calculator',
          lede: 'List the tasks your team does by hand and see how many hours and how much money they cost each year, and how quickly automating them would pay back.',
        }}
        localNote="Runs in your browser. Nothing you type is uploaded or stored. The result is arithmetic on your own numbers, not a prediction."
        noscript="This tool needs JavaScript to work. The guide further down the page explains how the numbers are worked out."
        guide={guide}
      >
        <RoiCalculator />
      </ToolLayout>
    </div>
  )
}
