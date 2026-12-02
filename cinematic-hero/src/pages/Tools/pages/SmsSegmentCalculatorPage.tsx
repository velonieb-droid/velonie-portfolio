import { Fragment, useEffect, useId, useRef, useState } from 'react'
import { Button, Field, Panel, Select, TextInput, ToolWorkspace, useStatus } from '../../../design-system/forms'
import type { Block } from '../../../design-system/types'
import { copyText, CURRENCIES, downloadText } from '../logic/core'
import { analyzeSms, buildSmsReport, campaignCost, describeChar, LIMITS, plainText } from '../logic/sms-calculator'
import { ToolLayout, useToolTracker } from '../ToolLayout'
import '../tools-pages.css'

/*
 * SMS Segment and Cost Calculator (live: /tools/sms-segment-calculator/).
 * The counting rules are the live tool's (logic/sms-calculator.ts, unchanged);
 * this file mirrors the DOM binding of assets/tools/js/sms-calculator.js init():
 * live count, result tiles, notes, "Replace typographic characters", segment
 * split, Load example / Clear, Copy message / Download report, GA4 tool events.
 */

const PATH = '/tools/sms-segment-calculator/'
const DEFAULT_CURRENCY = CURRENCIES[0] as string
const EXAMPLE =
  'Hi {{contact.first_name}}, it’s Maria from Northside Dental — your cleaning is due. Reply YES to book this week… or call 555-0142. Reply STOP to opt out.'

interface Analysis {
  encoding: 'GSM-7' | 'UCS-2'
  units: number
  characters: number
  segments: { text: string; units: number }[]
  segmentCount: number
  perSegment: number
  remaining: number
  doubleCount: number
  nonGsm: { char: string; count: number; fixable: boolean }[]
  hasMergeFields: boolean
}

const plural = (n: number) => (n === 1 ? '' : 's')

function SmsCalculator() {
  const tracker = useToolTracker('sms_segment_calculator')
  const { setStatus, statusNode } = useStatus()
  const [message, setMessage] = useState('')
  const [recipients, setRecipients] = useState('')
  const [rate, setRate] = useState('')
  const [currency, setCurrency] = useState(DEFAULT_CURRENCY)
  const messageRef = useRef<HTMLTextAreaElement>(null)
  const countId = useId().replace(/:/g, '') + '-count'

  // render(): the live calculation, on every change.
  const a = analyzeSms(message) as Analysis
  const has = a.segmentCount > 0
  const liveCount = has
    ? `${a.units} / ${a.perSegment * a.segmentCount} · ${a.segmentCount} segment${plural(a.segmentCount)} · ${a.remaining} left in this segment`
    : `0 / ${LIMITS['GSM-7'].single}`
  const cost = campaignCost(a.segmentCount, recipients, rate) as { recipients: number; totalSegments: number; cost: number }
  const report: string = has ? buildSmsReport(message, a, cost, currency) : ''
  const fixable = a.nonGsm.filter((n) => n.fixable)
  const plain = has && a.encoding === 'UCS-2' ? (analyzeSms(plainText(message)) as Analysis) : null

  useEffect(() => {
    if (has) tracker.generate()
  })

  const fix = () => {
    setMessage(plainText(message))
    setStatus('Typographic characters replaced with plain ones.', 'ok')
  }

  const reset = () => {
    setMessage('')
    setRecipients('')
    setRate('')
    setCurrency(DEFAULT_CURRENCY)
    setStatus('Calculator cleared.', 'ok')
    messageRef.current?.focus()
  }

  const loadExample = () => {
    setMessage(EXAMPLE)
    setRecipients('2500')
    setRate('0.01')
  }

  // Copy gives the message itself; the download is the full report.
  const copy = async () => {
    if (!message) return
    const ok = await copyText(message)
    setStatus(ok ? 'Message copied to clipboard.' : 'Copy failed. Select the text and copy it manually.', ok ? 'ok' : 'bad')
    if (ok) tracker.copy()
  }

  const download = () => {
    if (!report) return
    try {
      downloadText('sms-segment-report.txt', report, 'text/plain')
      setStatus('Download started.', 'ok')
      tracker.download()
    } catch {
      setStatus('Download failed in this browser. Use Copy instead.', 'bad')
    }
  }

  const form = (
    <Panel title="Your message">
      <form noValidate onSubmit={(e) => e.preventDefault()}>
        <Field
          label="Text message"
          hint="Paste it exactly as you will send it, including any opt-out line."
          aside={
            <span id={countId} aria-live="off">
              {liveCount}
            </span>
          }
        >
          {({ id, describedBy }) => (
            <textarea
              id={id}
              ref={messageRef}
              className="ds-input ds-textarea"
              rows={7}
              aria-describedby={[describedBy, countId].filter(Boolean).join(' ')}
              placeholder="Type or paste your SMS here"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          )}
        </Field>
        <fieldset className="ds-fieldset tl-fieldset-gap">
          <legend>
            Campaign cost <span className="ds-field__optional">(optional)</span>
          </legend>
          <div className="ds-field-row">
            <Field label="Recipients">
              {({ id }) => <TextInput id={id} type="number" min="0" step="1" inputMode="numeric" value={recipients} onChange={(e) => setRecipients(e.target.value)} />}
            </Field>
            <Field label="Your price per segment">
              {({ id }) => <TextInput id={id} type="number" min="0" step="any" inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value)} />}
            </Field>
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
          </div>
          <p className="ds-field__hint">Use the per-segment rate from your own provider or CRM billing page. Rates differ by provider, country and plan.</p>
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
    <Panel title="Result">
      <div className="tl-output">
        {!has ? (
          <p className="tl-empty-state">Type or paste a message to see its length, segments and cost.</p>
        ) : (
          <div>
            <dl className="ds-results tl-results">
              <div className="ds-result ds-result--accent">
                <dt>Segments</dt>
                <dd>{String(a.segmentCount)}</dd>
                <dd className="tl-result-note">{`billed per message, ${a.perSegment} per segment`}</dd>
              </div>
              <div className="ds-result">
                <dt>Length</dt>
                <dd>{String(a.units)}</dd>
                <dd className="tl-result-note">
                  {a.encoding === 'GSM-7'
                    ? a.doubleCount
                      ? `${a.doubleCount} character${plural(a.doubleCount)} count double: ^ { } [ ] \\ ~ | €`
                      : 'characters'
                    : a.units !== a.characters
                      ? `${a.characters} visible characters; emoji count as 2 or more`
                      : 'characters'}
                </dd>
              </div>
              <div className="ds-result">
                <dt>Encoding</dt>
                <dd>{a.encoding}</dd>
                <dd className="tl-result-note">
                  {a.encoding === 'GSM-7' ? 'Standard text: 160 per message, 153 when split' : 'Special characters: 70 per message, 67 when split'}
                </dd>
              </div>
              <div className="ds-result">
                <dt>Estimated cost</dt>
                <dd>{cost.recipients > 0 && cost.cost > 0 ? `${currency} ${cost.cost.toFixed(2)}` : '—'}</dd>
                <dd className="tl-result-note">
                  {cost.recipients > 0
                    ? `${cost.totalSegments.toLocaleString('en')} segments for ${cost.recipients.toLocaleString('en')} recipient${plural(cost.recipients)}${cost.cost > 0 ? '' : '. Enter your rate to see the cost'}`
                    : 'Enter recipients and your rate'}
                </dd>
              </div>
            </dl>

            <ul className="tl-findings">
              {a.encoding === 'UCS-2' ? (
                <>
                  <li className="tl-finding--warn">
                    These characters switch the whole message to UCS-2, which fits fewer characters per segment:{' '}
                    {a.nonGsm.map((n, i) => (
                      <Fragment key={n.char}>
                        <code>{describeChar(n.char)}</code>
                        {` ×${n.count}${i < a.nonGsm.length - 1 ? ', ' : ''}`}
                      </Fragment>
                    ))}
                  </li>
                  {plain && fixable.length > 0 && (plain.encoding !== a.encoding || plain.segmentCount < a.segmentCount) && (
                    <li className="tl-finding--ok">{`Replacing the typographic characters with plain ones would make this ${plain.segmentCount} segment${plural(plain.segmentCount)} (${plain.encoding}) instead of ${a.segmentCount}.`}</li>
                  )}
                  {fixable.length === 0 && (
                    <li className="tl-finding--warn">
                      These are emoji or non-Latin letters, which have no plain equivalent. Remove them to return to standard text, or keep them and accept the shorter limit.
                    </li>
                  )}
                </>
              ) : (
                <li className="tl-finding--ok">Every character is in the standard GSM-7 set.</li>
              )}
              {a.segmentCount > 1 && <li className="tl-finding--warn">{`This message is sent as ${a.segmentCount} segments and billed as ${a.segmentCount} messages per recipient.`}</li>}
              {a.hasMergeFields && (
                <li className="tl-finding--warn">{'Merge fields such as {{contact.first_name}} are counted as typed. The real length depends on each contact, so leave some room.'}</li>
              )}
            </ul>
            {fixable.length > 0 && (
              <div className="tl-actions">
                <Button variant="primary" className="btn--sm" onClick={fix}>
                  Replace typographic characters
                </Button>
              </div>
            )}

            <p className="tl-sub">How the message is split</p>
            <ol className="tl-segs">
              {a.segments.map((segment, index) => (
                <li key={index}>
                  <span className="tl-seg-meta">{`Segment ${index + 1} · ${segment.units} / ${a.perSegment}`}</span>
                  <p className="tl-seg-text">{segment.text}</p>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
      <div className="tl-actions">
        <Button variant="primary" onClick={copy} disabled={!has}>
          Copy message
        </Button>
        <Button variant="secondary" onClick={download} disabled={!has}>
          Download report
        </Button>
      </div>
      {statusNode}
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
      'Paste your text message. The counter shows the length, the number of segments and how much room is left.',
      'Check the notes for characters that push the message into the shorter format, and replace them with one click where a plain version exists.',
      'Enter how many people you are sending to and your price per segment to estimate the cost of the send.',
    ],
  },
  {
    type: 'prose',
    title: 'How SMS segments work',
    body: ['A text message is sent in pieces called segments, and providers bill per segment, not per message.'],
    list: [
      '**Standard text (GSM-7):** one segment holds 160 characters. A longer message is split into segments of 153, because each piece carries a small header so the phone can join them back together.',
      '**Special characters (UCS-2):** if the message contains even one character outside the standard set, such as an emoji, a curly quote or a non-Latin letter, the whole message switches format. One segment then holds 70 characters, or 67 each when split.',
      '**Double-counted characters:** in standard text, `^ { } [ ] \\ ~ |` and `€` each use two character spaces.',
    ],
  },
  {
    type: 'prose',
    title: 'Example',
    body: [
      'A 150-character message in plain text is 1 segment. Add a single emoji and it becomes UCS-2, where 150 characters need 3 segments. For a send to 2,000 people, that is 6,000 billed segments instead of 2,000.',
    ],
  },
  {
    type: 'prose',
    title: 'Good to know',
    body: [],
    list: [
      'Curly quotes, long dashes and the single-character ellipsis often arrive unnoticed when text is pasted from a document or typed on a phone.',
      'Merge fields such as `{{contact.first_name}}` are counted as typed. The real length depends on each contact, so leave some room.',
      "The cost is an estimate from the rate you enter. Your provider's billing log is the final word, and some carriers handle encoding differently.",
      'Your message is processed on your device and is not uploaded or stored.',
    ],
  },
  {
    type: 'prose',
    title: 'Need this automated?',
    body: [
      'Sending SMS from GoHighLevel? See [GoHighLevel workflow automation](/ghl-workflow-automation/) for SMS and email follow-up with clear stop conditions.',
    ],
  },
  {
    type: 'prose',
    title: 'Related tools',
    body: [],
    list: [
      '[Automation ROI Calculator](/tools/automation-roi-calculator/): estimate what manual work costs each year.',
      '[AI Prompt Builder](/tools/ai-prompt-builder/): includes a template for follow-up message sequences.',
      '[Back to all free tools](/tools/)',
    ],
  },
]

export default function SmsSegmentCalculatorPage() {
  return (
    <div className="tl-page">
      <ToolLayout
        path={PATH}
        hero={{
          eyebrow: 'Free CRM and messaging tool',
          title: 'SMS Segment and Cost Calculator',
          lede: 'Paste a text message to see how many segments it uses, which characters are making it more expensive, and what the campaign will cost to send.',
        }}
        localNote="Runs in your browser. Nothing you type is uploaded or stored."
        noscript="This tool needs JavaScript to work. The guide further down the page explains how the numbers are worked out."
        guide={guide}
      >
        <SmsCalculator />
      </ToolLayout>
    </div>
  )
}
