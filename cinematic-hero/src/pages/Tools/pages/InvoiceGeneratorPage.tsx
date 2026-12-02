import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ChangeEvent } from 'react'
import { Paragraphs, RichList, Section } from '../../../design-system/components'
import { Button, Field, Panel, Select, TextArea, TextInput, ToolWorkspace, useStatus } from '../../../design-system/forms'
import type { Block } from '../../../design-system/types'
import { InvoicePaper, type InvoiceData, type InvoiceTotals } from '../invoiceGenerator/InvoicePaper'
import { clean, downloadText } from '../logic/core.ts'
import { CURRENCIES, INVOICE_CSS, LOGO_TYPES, MAX_LOGO_BYTES, buildInvoiceDocument, computeInvoice, formatMoney, toNumber, validateInvoice } from '../logic/invoice.ts'
import { ToolLayout, useToolTracker } from '../ToolLayout'
import { Req } from '../tools-pages-b'

/*
 * Invoice Generator (live: /tools/invoice-generator/).
 * DOM binding of assets/tools/js/invoice.js init() rebuilt in React; totals,
 * validation and the downloadable document are the verbatim port in logic/invoice.ts.
 *
 * Printing works as on the live page: window.print() on this page, with print
 * rules that hide everything except the invoice. Those rules (and INVOICE_CSS for
 * the preview) are in a <style> that exists only while this page is mounted.
 */

const PATH = '/tools/invoice-generator/'

// Verbatim from invoice.js (module-private there, so not exported by the logic port).
const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100
const isBlankRow = (item: { description: string; quantity: string; price: string }) =>
  !clean(item.description) && String(item.quantity ?? '').trim() === '' && String(item.price ?? '').trim() === ''

/** The live stylesheet's "@media print" rules for the invoice page, mapped to this layout. */
const PRINT_CSS = `
@media print {
  body { background: #fff; }
  .ds-tool-page > :not(.ds-tool), .ds-tool .ds-pill, .ds-tool noscript,
  .tb-invoice .ds-workspace__form,
  .tb-invoice .ds-workspace__output .ds-panel > :not(.tb-output-body),
  .tb-invoice .tb-output-body > :not(.tb-paper-wrap) { display: none !important; }
  .ds-tool { padding: 0 !important; background: none !important; }
  .tb-invoice .ds-workspace { display: block; }
  .tb-invoice .ds-workspace__output { position: static; padding: 0; border: 0; background: none; box-shadow: none; }
  .tb-invoice .ds-workspace__output::before, .tb-invoice .ds-workspace__output::after { display: none; }
  .tb-invoice .tb-output-body { min-height: 0; }
  .tb-invoice .tb-paper-wrap { max-height: none; overflow: visible; padding: 0; background: none; }
  .tb-invoice .inv { max-width: none; padding: 0; border-radius: 0; }
  @page { margin: 14mm; }
}
`

type InvField = keyof InvoiceData
interface Item {
  key: number
  description: string
  quantity: string
  price: string
}

const EMPTY: InvoiceData = {
  fromName: '',
  fromDetails: '',
  toName: '',
  toDetails: '',
  number: '',
  issueDate: '',
  dueDate: '',
  currency: CURRENCIES[0],
  discountType: 'percent',
  discountValue: '',
  taxLabel: '',
  taxRate: '',
  notes: '',
  accent: '#0f9d58',
}

// Item keys only need to be unique, so a module counter will do. The first row always has
// key 0, so the prerendered HTML and the hydrating client agree on its ids.
let nextKey = 0
const blankItem = (): Item => ({ key: ++nextKey, description: '', quantity: '1', price: '' })

// Today's date for the issue-date default. The prerendered HTML has none (server snapshot ''),
// so a build-time date is never baked into the page; the browser fills it in on hydration.
const noSubscribe = () => () => {}
const serverToday = () => ''

const isoDate = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const today = () => isoDate(new Date())

export default function InvoiceGeneratorPage() {
  const tracker = useToolTracker('invoice_generator')
  const { setStatus, statusNode } = useStatus()
  const [fields, setForm] = useState<InvoiceData>(EMPTY)
  // null = the default issue date (today), as set by the live page on load and on reset.
  const [issueDate, setIssueDate] = useState<string | null>(null)
  const todayIso = useSyncExternalStore(noSubscribe, today, serverToday)
  const form: InvoiceData = { ...fields, issueDate: issueDate ?? todayIso }
  const [items, setItems] = useState<Item[]>(() => [{ key: 0, description: '', quantity: '1', price: '' }])
  const [touched, setTouched] = useState<Set<string>>(() => new Set())
  const [logo, setLogo] = useState('')
  const [logoErr, setLogoErr] = useState('')
  // The item whose description gets focus after the next render (add / move / remove).
  const focusKey = useRef<number | null>(null)
  const setFocusKey = (key: number) => {
    focusKey.current = key
  }
  const formRef = useRef<HTMLFormElement>(null)
  const listRef = useRef<HTMLOListElement>(null)
  const logoRef = useRef<HTMLInputElement>(null)
  const paperRef = useRef<HTMLDivElement>(null)
  const logoHintId = 'tb-logo-hint'
  const logoErrId = 'tb-logo-err'

  const data = { ...form, items }
  const { errors, rows, valid } = validateInvoice(data) as {
    errors: Partial<Record<InvField | 'items', string>>
    rows: { description: string; quantity: string; price: string }[]
    valid: boolean
  }
  const totals = computeInvoice(data) as InvoiceTotals

  useEffect(() => {
    if (valid) tracker.generate()
  }, [valid, tracker])

  // Focus the description of a moved / added / remaining item, as renderItems(focusIndex) did.
  useLayoutEffect(() => {
    const key = focusKey.current
    if (key === null) return
    focusKey.current = null
    listRef.current?.querySelector<HTMLInputElement>(`[data-row="${key}"] input`)?.focus()
  })

  const set = (field: InvField, value: string) => (field === 'issueDate' ? setIssueDate(value) : setForm((prev) => ({ ...prev, [field]: value })))
  const touch = (key: string) => setTouched((prev) => (prev.has(key) ? prev : new Set(prev).add(key)))
  const errorFor = (f: 'fromName' | 'toName' | 'dueDate' | 'taxRate' | 'discountValue') =>
    errors[f] && (touched.has(f) || ['dueDate', 'taxRate', 'discountValue'].includes(f)) ? errors[f] : undefined
  const itemsTouched = touched.has('items')

  const started = clean(form.fromName) || clean(form.toName) || items.some((i) => !isBlankRow({ ...i, quantity: i.quantity === '1' ? '' : i.quantity }))

  function updateItem(index: number, key: 'description' | 'quantity' | 'price', value: string) {
    setItems((prev) => prev.map((it, i) => (i === index ? { ...it, [key]: value } : it)))
  }

  function moveItem(index: number, delta: number) {
    const target = index + delta
    const next = items.slice()
    ;[next[index], next[target]] = [next[target], next[index]]
    setItems(next)
    setFocusKey(next[target].key)
  }

  function removeItem(index: number) {
    const next = items.filter((_, i) => i !== index)
    if (!next.length) next.push(blankItem())
    setItems(next)
    setFocusKey(next[Math.min(index, next.length - 1)].key)
  }

  function addItem() {
    const item = blankItem()
    setItems([...items, item])
    setFocusKey(item.key)
  }

  function onLogo(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target
    const file = input.files && input.files[0]
    setLogoErr('')
    if (!file) return
    if (!LOGO_TYPES.includes(file.type)) {
      setLogoErr('Use a PNG, JPG, WebP or GIF image.')
      input.value = ''
      return
    }
    if (file.size > MAX_LOGO_BYTES) {
      setLogoErr('That image is over 1 MB. Use a smaller file.')
      input.value = ''
      return
    }
    const reader = new FileReader()
    reader.onload = () => setLogo(String(reader.result))
    reader.onerror = () => setLogoErr('That image could not be read.')
    reader.readAsDataURL(file)
  }

  function removeLogo() {
    setLogo('')
    if (logoRef.current) logoRef.current.value = ''
  }

  /** The live page's reset(): clears everything, issue date back to today, one empty line. */
  function resetState(extra: Partial<InvoiceData> = {}, nextItems?: Omit<Item, 'key'>[]) {
    setForm({ ...EMPTY, ...extra })
    setIssueDate(null)
    setTouched(new Set())
    setLogo('')
    setLogoErr('')
    if (logoRef.current) logoRef.current.value = ''
    setItems(nextItems ? nextItems.map((it) => ({ key: ++nextKey, ...it })) : [blankItem()])
  }

  function clearInvoice() {
    resetState()
    setStatus('Invoice cleared.', 'ok')
    // "Your business or name" is the first control of the form.
    formRef.current?.querySelector<HTMLInputElement>('input')?.focus()
  }

  function loadExample() {
    const due = new Date()
    due.setDate(due.getDate() + 14)
    resetState(
      {
        fromName: 'Northside Web Studio',
        fromDetails: '128 Harbor Street\nPortland, OR 97201\nhello@northside.example',
        toName: 'Rivera Plumbing LLC',
        toDetails: 'Attn: Accounts Payable\n45 Lakeview Road\nAustin, TX 78701',
        number: 'INV-1042',
        dueDate: isoDate(due),
        taxLabel: 'Sales tax',
        taxRate: '8.25',
        discountType: 'percent',
        discountValue: '10',
        notes: 'Payment due within 14 days by bank transfer.\nThank you for your business.',
      },
      [
        { description: 'CRM pipeline setup', quantity: '1', price: '650' },
        { description: 'Automation workflow build', quantity: '3', price: '180' },
        { description: 'Training session (hours)', quantity: '2', price: '75' },
      ],
    )
  }

  function print() {
    if (!valid) return
    tracker.print()
    window.print()
  }

  function download() {
    const paper = paperRef.current?.firstElementChild
    if (!valid || !paper) return
    const number = clean(form.number)
    const name = (number || 'invoice').replace(/[^\w.-]+/g, '-').replace(/^-+|-+$/g, '') || 'invoice'
    try {
      downloadText(`${name}.html`, buildInvoiceDocument(paper.outerHTML, number ? `Invoice ${number}` : 'Invoice'), 'text/html')
      setStatus('Download started. Open the file in any browser to view or print it.', 'ok')
      tracker.download()
    } catch {
      setStatus('Download failed in this browser. Use Save as PDF instead.', 'bad')
    }
  }

  const text = (field: InvField, label: string, opts: { optional?: boolean; placeholder?: string; required?: boolean; error?: string } = {}) => (
    <Field
      label={
        opts.required ? (
          <>
            {label} <Req />
          </>
        ) : (
          label
        )
      }
      optional={opts.optional}
      error={opts.error}
    >
      {({ id, describedBy, invalid }) => (
        <TextInput
          type="text"
          id={id}
          autoComplete="off"
          required={opts.required}
          placeholder={opts.placeholder}
          aria-describedby={describedBy}
          aria-invalid={invalid}
          value={form[field]}
          onChange={(e) => set(field, e.target.value)}
          onBlur={() => touch(field)}
        />
      )}
    </Field>
  )

  const area = (field: InvField, label: string, placeholder?: string) => (
    <Field label={label} optional>
      {({ id }) => <TextArea id={id} rows={3} placeholder={placeholder} value={form[field]} onChange={(e) => set(field, e.target.value)} onBlur={() => touch(field)} />}
    </Field>
  )

  const numberField = (field: 'discountValue' | 'taxRate', label: string) => (
    <Field label={label} optional error={errorFor(field)}>
      {({ id, describedBy, invalid }) => (
        <TextInput
          type="number"
          id={id}
          min="0"
          step="any"
          inputMode="decimal"
          autoComplete="off"
          aria-describedby={describedBy}
          aria-invalid={invalid}
          value={form[field]}
          onChange={(e) => set(field, e.target.value)}
          onBlur={() => touch(field)}
        />
      )}
    </Field>
  )

  const formPanel = (
    <Panel title="Invoice details">
      <form ref={formRef} className="tb-form" noValidate onSubmit={(e) => e.preventDefault()}>
        <h3 className="tb-group-title">From</h3>
        {text('fromName', 'Your business or name', { required: true, error: errorFor('fromName') })}
        {area('fromDetails', 'Address and contact details', 'Address, email, phone, tax number')}
        <div className="ds-field-row">
          <div className="ds-field">
            <div className="ds-field__row">
              <span className="ds-field__label">
                Logo<span className="ds-field__optional"> (optional)</span>
              </span>
            </div>
            <div className="tb-logo-actions">
              <input
                ref={logoRef}
                type="file"
                id="tb-logo"
                className="visually-hidden tb-file-input"
                accept="image/png,image/jpeg,image/webp,image/gif"
                aria-describedby={logoErr ? `${logoHintId} ${logoErrId}` : logoHintId}
                aria-invalid={!!logoErr}
                onChange={onLogo}
              />
              <label className="btn btn--ghost btn--sm tb-file-label" htmlFor="tb-logo">
                Choose image
              </label>
              {logo && (
                <Button variant="quiet" onClick={removeLogo}>
                  Remove logo
                </Button>
              )}
            </div>
            <p id={logoHintId} className="ds-field__hint">
              PNG, JPG, WebP or GIF, up to 1 MB. It stays on your device.
            </p>
            {logoErr && (
              <p id={logoErrId} className="ds-field__error" role="alert">
                {logoErr}
              </p>
            )}
          </div>
          <Field label="Accent colour">
            {({ id }) => <input type="color" id={id} className="ds-input tb-color" value={form.accent} onChange={(e) => set('accent', e.target.value)} />}
          </Field>
        </div>

        <h3 className="tb-group-title">Bill to</h3>
        {text('toName', 'Client name', { required: true, error: errorFor('toName') })}
        {area('toDetails', 'Client address and details')}

        <h3 className="tb-group-title">Invoice</h3>
        <div className="ds-field-row">
          {text('number', 'Invoice number', { optional: true, placeholder: 'INV-0001' })}
          <Field label="Currency">
            {({ id }) => (
              <Select id={id} value={form.currency} onChange={(e) => set('currency', e.target.value)}>
                {(CURRENCIES as string[]).map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Issue date">
            {({ id }) => <TextInput type="date" id={id} value={form.issueDate} onChange={(e) => set('issueDate', e.target.value)} onBlur={() => touch('issueDate')} />}
          </Field>
          <Field label="Due date" optional error={errorFor('dueDate')}>
            {({ id, describedBy, invalid }) => (
              <TextInput type="date" id={id} aria-describedby={describedBy} aria-invalid={invalid} value={form.dueDate} onChange={(e) => set('dueDate', e.target.value)} onBlur={() => touch('dueDate')} />
            )}
          </Field>
        </div>

        <h3 className="tb-group-title">Line items</h3>
        <ol ref={listRef} className="tb-rows">
          {items.map((item, index) => {
            const n = index + 1
            const row = rows[index]
            const messages = [row.description, row.quantity, row.price].filter(Boolean)
            const errId = `tb-item-err-${item.key}`
            const invalid = (key: 'description' | 'quantity' | 'price') => itemsTouched && !!row[key]
            const describedBy = itemsTouched && messages.length ? errId : undefined
            const control = (key: 'description' | 'quantity' | 'price', label: string, extra: Record<string, string>) => {
              const id = `tb-item-${key}-${item.key}`
              return (
                <div className="tb-mini">
                  <label className="tb-mini__label" htmlFor={id}>
                    {label}
                  </label>
                  <TextInput
                    id={id}
                    type={key === 'description' ? 'text' : 'number'}
                    aria-label={`${label}, item ${n}`}
                    aria-describedby={describedBy}
                    aria-invalid={invalid(key)}
                    value={item[key]}
                    onChange={(e) => updateItem(index, key, e.target.value)}
                    onBlur={() => touch('items')}
                    {...extra}
                  />
                </div>
              )
            }
            return (
              <li key={item.key} className="tb-row" data-row={item.key}>
                {control('description', 'Description', { placeholder: 'Service or product', autoComplete: 'off' })}
                <div className="tb-item-numbers">
                  {control('quantity', 'Quantity', { min: '0', step: 'any', inputMode: 'decimal', placeholder: 'Qty' })}
                  {control('price', 'Unit price', { min: '0', step: 'any', inputMode: 'decimal', placeholder: 'Price' })}
                  <span className="tb-item-amount">{isBlankRow(item) ? '' : formatMoney(round2(toNumber(item.quantity) * toNumber(item.price)), form.currency)}</span>
                  <div className="tb-row-tools">
                    <Button variant="quiet" className="tb-icon-btn" aria-label={`Move up item ${n}`} disabled={index === 0} onClick={() => moveItem(index, -1)}>
                      ↑
                    </Button>
                    <Button variant="quiet" className="tb-icon-btn" aria-label={`Move down item ${n}`} disabled={index === items.length - 1} onClick={() => moveItem(index, 1)}>
                      ↓
                    </Button>
                    <Button variant="quiet" className="tb-icon-btn" aria-label={`Remove item ${n}`} onClick={() => removeItem(index)}>
                      ✕
                    </Button>
                  </div>
                </div>
                <p id={errId} className="tb-row__err">
                  {itemsTouched ? messages.join(' ') : ''}
                </p>
              </li>
            )
          })}
        </ol>
        {itemsTouched && errors.items && (
          <p className="ds-field__error" role="alert">
            {errors.items}
          </p>
        )}
        <div className="tb-actions">
          <Button className="btn--sm" onClick={addItem}>
            + Add item
          </Button>
        </div>

        <h3 className="tb-group-title">Discount and tax</h3>
        <div className="ds-field-row">
          <Field label="Discount type">
            {({ id }) => (
              <Select id={id} value={form.discountType} onChange={(e) => set('discountType', e.target.value)}>
                <option value="percent">Percentage (%)</option>
                <option value="fixed">Fixed amount</option>
              </Select>
            )}
          </Field>
          {numberField('discountValue', 'Discount')}
          {text('taxLabel', 'Tax name', { optional: true, placeholder: 'VAT, GST, Sales tax' })}
          {numberField('taxRate', 'Tax rate (%)')}
        </div>

        <h3 className="tb-group-title">Notes</h3>
        {area('notes', 'Notes and payment terms', 'Payment terms, bank details, thank-you note')}

        <div className="tb-actions">
          <Button variant="secondary" className="btn--sm" onClick={loadExample}>
            Load example
          </Button>
          <Button variant="quiet" onClick={clearInvoice}>
            Clear invoice
          </Button>
        </div>
      </form>
    </Panel>
  )

  const outputPanel = (
    <Panel title="Invoice preview">
      <div className="tb-output-body">
        {valid ? (
          <div ref={paperRef} className="tb-paper-wrap">
            <InvoicePaper data={form} totals={totals} logo={logo} />
          </div>
        ) : (
          <p className="tb-empty">
            {started
              ? 'Almost there. The invoice appears once it has your name, the client name and at least one complete line item, with no highlighted errors.'
              : 'Fill in your details, the client and at least one line item to see the invoice.'}
          </p>
        )}
      </div>
      <div className="tb-actions">
        <Button disabled={!valid} onClick={print}>
          Save as PDF / Print
        </Button>
        <Button variant="secondary" disabled={!valid} onClick={download}>
          Download .html
        </Button>
      </div>
      <p className="tb-hint tb-print-hint">
        To get a PDF, choose <strong>Save as PDF</strong> as the destination in the print window.
      </p>
      {statusNode}
    </Panel>
  )

  return (
    <ToolLayout
      path={PATH}
      hero={{
        eyebrow: 'Free business tool',
        title: 'Invoice Generator',
        lede: 'Build a clean, branded invoice with your logo, line items, tax and discount. Watch it update as you type, then save it as a PDF.',
      }}
      localNote="Runs in your browser. Your details, your client's details and your logo are never uploaded or stored."
      noscript="This tool needs JavaScript to work. The guide further down the page explains how the numbers are worked out."
      guide={GUIDE}
    >
      <div className="tb-page tb-invoice">
        <style>{INVOICE_CSS + PRINT_CSS}</style>
        <ToolWorkspace form={formPanel} output={outputPanel} />
      </div>
    </ToolLayout>
  )
}

const GUIDE: Block[] = [
  {
    type: 'prose',
    title: 'How to create an invoice',
    body: [],
    ordered: true,
    list: [
      'Enter your business name and contact details, and add a logo and accent colour if you want your branding on it.',
      'Enter the client, an invoice number, the dates and the currency.',
      'Add a line for each service or product with a quantity and a unit price. Amounts and totals update as you type.',
      'Add a discount or tax if they apply, and any payment terms in the notes.',
      'Click **Save as PDF / Print** and choose Save as PDF, or download the invoice as a standalone HTML file.',
    ],
  },
  {
    // List first, then the closing paragraph, in the live page's order (a prose block puts body before list).
    type: 'custom',
    render: () => (
      <Section title="How the totals are calculated" className="ds-prose-block">
        <div className="ds-prose">
          <div className="ds-prose__main">
            <RichList
              className="ds-list ds-list--check"
              items={[
                '**Line amount** = quantity × unit price.',
                '**Subtotal** = the sum of all line amounts.',
                '**Discount** is taken off the subtotal, as a percentage or a fixed amount.',
                '**Tax** = tax rate × (subtotal − discount).',
                '**Total due** = subtotal − discount + tax.',
              ]}
            />
            <Paragraphs text="Amounts are rounded to two decimal places at each step." />
          </div>
        </div>
      </Section>
    ),
  },
  {
    type: 'prose',
    title: 'Good to know',
    body: [],
    list: [
      'Nothing is saved. If you close or reload the page the invoice is gone, so download or print it first.',
      "Your details, your client's details and your logo are processed on your device and are never uploaded.",
      'This tool formats an invoice. It is not accounting software and it is not tax or legal advice. Invoice requirements, such as tax numbers and wording, differ by country, so check what applies to you.',
    ],
  },
  {
    type: 'prose',
    title: 'Need this automated?',
    body: ['Want payments, onboarding and follow-up handled inside your CRM? See [GoHighLevel automation](/go-highlevel-automation-specialist/) for service businesses.'],
  },
  {
    type: 'prose',
    title: 'Related tools',
    body: [],
    list: [
      '[Automation ROI Calculator](/tools/automation-roi-calculator/): estimate what manual work costs each year.',
      '[SMS Segment and Cost Calculator](/tools/sms-segment-calculator/): check message length and campaign cost.',
      '[Back to all free tools](/tools/)',
    ],
  },
]
