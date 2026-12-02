import type { CSSProperties } from 'react'
import { clean } from '../logic/core.ts'
import { formatDate, formatMoney, toNumber } from '../logic/invoice.ts'

/*
 * The invoice document: a React rendering of buildPaper() from
 * assets/tools/js/invoice.js, same elements and class names, styled only by
 * INVOICE_CSS (the client's document look, not site chrome). Its outerHTML is
 * what "Download .html" wraps with buildInvoiceDocument(), as on the live page.
 *
 * One deliberate difference: rows sit in an explicit <tbody> (the live script
 * appended <tr> straight to <table>, which React does not allow). Browsers add
 * that <tbody> themselves when parsing the downloaded file, so the result is
 * the same document.
 */

export interface InvoiceData {
  fromName: string
  fromDetails: string
  toName: string
  toDetails: string
  number: string
  issueDate: string
  dueDate: string
  currency: string
  discountType: string
  discountValue: string
  taxLabel: string
  taxRate: string
  notes: string
  accent: string
}

export interface InvoiceTotals {
  lines: { description: string; quantity: number; price: number; amount: number }[]
  subtotal: number
  discount: number
  taxable: number
  tax: number
  total: number
}

export function InvoicePaper({ data, totals, logo }: { data: InvoiceData; totals: InvoiceTotals; logo: string }) {
  const money = (n: number) => formatMoney(n, data.currency)
  const style = /^#[0-9a-f]{6}$/i.test(data.accent) ? ({ '--inv-accent': data.accent } as CSSProperties) : undefined
  const meta = (
    [
      ['Invoice no.', clean(data.number)],
      ['Issue date', formatDate(data.issueDate)],
      ['Due date', formatDate(data.dueDate)],
    ] as [string, string][]
  ).filter(([, value]) => value)

  const sums: [string, string, string?][] = [['Subtotal', money(totals.subtotal)]]
  if (totals.discount > 0) sums.push([data.discountType === 'percent' ? `Discount (${toNumber(data.discountValue)}%)` : 'Discount', '-' + money(totals.discount)])
  if (toNumber(data.taxRate) > 0) sums.push([`${clean(data.taxLabel) || 'Tax'} (${toNumber(data.taxRate)}%)`, money(totals.tax)])
  sums.push(['Total due', money(totals.total), 'inv-grand'])

  return (
    <div className="inv" style={style}>
      <div className="inv-head">
        <div className="inv-from">
          {logo && <img className="inv-logo" src={logo} alt={`${clean(data.fromName)} logo`} />}
          <p className="inv-name">{clean(data.fromName)}</p>
          <p className="inv-pre">{data.fromDetails.trim()}</p>
        </div>
        <div className="inv-meta">
          <p className="inv-title">INVOICE</p>
          <table>
            <tbody>
              {meta.map(([label, value]) => (
                <tr key={label}>
                  <th>{label}</th>
                  <td>{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="inv-to">
        <p className="inv-label">Bill to</p>
        <p className="inv-name">{clean(data.toName)}</p>
        <p className="inv-pre">{data.toDetails.trim()}</p>
      </div>
      <table className="inv-items">
        <thead>
          <tr>
            {['Description', 'Qty', 'Unit price', 'Amount'].map((h) => (
              <th key={h} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {totals.lines.map((line, i) => (
            <tr key={i}>
              <td>{line.description}</td>
              <td>{String(line.quantity)}</td>
              <td>{money(line.price)}</td>
              <td>{money(line.amount)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <table className="inv-totals">
        <tbody>
          {sums.map(([label, value, className], i) => (
            <tr key={i} className={className}>
              <th scope="row">{label}</th>
              <td>{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {data.notes.trim() && (
        <div className="inv-notes">
          <p className="inv-label">Notes and payment terms</p>
          <p className="inv-pre">{data.notes.trim()}</p>
        </div>
      )}
    </div>
  )
}
