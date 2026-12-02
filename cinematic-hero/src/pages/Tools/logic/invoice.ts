// @ts-nocheck -- verbatim JavaScript port; behaviour is pinned by tests/tools-logic.test.mjs.
// Ported verbatim from assets/tools/js/invoice.js (the live tool's pure logic).
// Only the DOM binding (init) was removed; the React page replaces it.
// Covered by tests/tools-logic.test.mjs (the original suite, run against this copy).
// Invoice Generator. Runs entirely in the browser: nothing is uploaded or stored.
import { clean, escapeHtml, downloadText, CURRENCIES, toNumber, formatMoney } from './core.ts';

export { CURRENCIES, toNumber, formatMoney };

export const MAX_LOGO_BYTES = 1_000_000;
export const LOGO_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];

const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
const isBlankRow = (item) => !clean(item.description) && String(item.quantity ?? '').trim() === '' && String(item.price ?? '').trim() === '';

/** Line amounts and totals. Discount applies before tax. */
export function computeInvoice({ items, discountType, discountValue, taxRate }) {
  const lines = items.filter((item) => !isBlankRow(item)).map((item) => ({
    description: clean(item.description),
    quantity: toNumber(item.quantity),
    price: toNumber(item.price),
    amount: round2(toNumber(item.quantity) * toNumber(item.price))
  }));
  const subtotal = round2(lines.reduce((sum, line) => sum + line.amount, 0));
  const rawDiscount = Math.max(toNumber(discountValue), 0);
  const discount = round2(discountType === 'percent' ? subtotal * Math.min(rawDiscount, 100) / 100 : Math.min(rawDiscount, subtotal));
  const taxable = round2(subtotal - discount);
  const tax = round2(taxable * Math.max(toNumber(taxRate), 0) / 100);
  return { lines, subtotal, discount, taxable, tax, total: round2(taxable + tax) };
}

export function formatDate(iso) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
  if (!match) return '';
  const date = new Date(+match[1], +match[2] - 1, +match[3]);
  return date.toLocaleDateString('en', { year: 'numeric', month: 'short', day: 'numeric' });
}

/** Returns { errors: {field: message}, rows: [{description, quantity, price}], valid }. */
export function validateInvoice(data) {
  const errors = {};
  if (!clean(data.fromName)) errors.fromName = 'Enter your business or personal name.';
  if (!clean(data.toName)) errors.toName = 'Enter the client name.';
  if (data.issueDate && data.dueDate && data.dueDate < data.issueDate) errors.dueDate = 'The due date is before the issue date.';
  if (toNumber(data.taxRate) < 0 || toNumber(data.taxRate) > 100) errors.taxRate = 'Enter a tax rate between 0 and 100.';
  if (toNumber(data.discountValue) < 0) errors.discountValue = 'The discount cannot be negative.';
  else if (data.discountType === 'percent' && toNumber(data.discountValue) > 100) errors.discountValue = 'A percentage discount cannot be more than 100.';

  let complete = 0;
  const rows = data.items.map((item) => {
    const row = { description: '', quantity: '', price: '' };
    if (isBlankRow(item)) return row;
    if (!clean(item.description)) row.description = 'Describe this item.';
    if (!(toNumber(item.quantity) > 0)) row.quantity = 'Quantity must be more than 0.';
    if (String(item.price ?? '').trim() === '' || toNumber(item.price) < 0) row.price = 'Enter a price of 0 or more.';
    if (!row.description && !row.quantity && !row.price) complete++;
    return row;
  });
  const rowErrors = rows.some((r) => r.description || r.quantity || r.price);
  if (!rowErrors && complete === 0) errors.items = 'Add at least one line item with a description, quantity and price.';
  return { errors, rows, valid: Object.keys(errors).length === 0 && !rowErrors };
}

// Styles for the invoice itself. Used in the live preview and embedded in the downloaded file.
export const INVOICE_CSS = `
.inv{--inv-accent:#0f9d58;box-sizing:border-box;width:100%;max-width:800px;margin:0 auto;padding:36px;background:#fff;color:#1f2933;font:14px/1.5 Arial,Helvetica,sans-serif;border-radius:6px;overflow-wrap:anywhere;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.inv *{box-sizing:border-box;margin:0;padding:0}
.inv-head{display:flex;justify-content:space-between;gap:24px;padding-bottom:20px;border-bottom:3px solid var(--inv-accent)}
.inv-logo{display:block;max-width:160px;max-height:70px;margin-bottom:10px;object-fit:contain}
.inv-name{font-size:17px;font-weight:700;color:#111827}
.inv-pre{white-space:pre-line;color:#4b5563;font-size:13px}
.inv-meta{text-align:right;flex:none;max-width:50%}
.inv-title{font-size:28px;font-weight:700;letter-spacing:.08em;color:var(--inv-accent)}
.inv-meta table{margin-left:auto;margin-top:8px;border-collapse:collapse;font-size:13px}
.inv-meta th{padding:1px 12px 1px 0;text-align:right;font-weight:400;color:#6b7280}
.inv-meta td{padding:1px 0;text-align:right;font-weight:700;color:#111827}
.inv-to{margin:22px 0}
.inv-label{margin-bottom:3px;font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#6b7280}
.inv-items{width:100%;border-collapse:collapse}
.inv-items th{padding:9px 10px;background:var(--inv-accent);color:#fff;font-size:12px;text-align:right;text-transform:uppercase;letter-spacing:.05em}
.inv-items td{padding:9px 10px;border-bottom:1px solid #e5e7eb;text-align:right;vertical-align:top}
.inv-items th:first-child,.inv-items td:first-child{text-align:left;width:auto}
.inv-items th,.inv-items td:not(:first-child){white-space:nowrap;overflow-wrap:normal}
.inv-totals{width:290px;max-width:100%;margin:16px 0 0 auto;border-collapse:collapse}
.inv-totals th{padding:5px 10px;text-align:left;font-weight:400;color:#4b5563}
.inv-totals td{padding:5px 10px;text-align:right}
.inv-totals tr.inv-grand th,.inv-totals tr.inv-grand td{padding-top:10px;border-top:2px solid #111827;font-size:17px;font-weight:700;color:#111827}
.inv-notes{margin-top:28px;padding-top:16px;border-top:1px solid #e5e7eb}
@media (max-width:560px){.inv{padding:20px}.inv-head{flex-direction:column}.inv-meta{text-align:left;max-width:none}.inv-meta table{margin-left:0}.inv-meta th,.inv-meta td{text-align:left}}
`;

/** Wrap the rendered invoice markup in a standalone HTML document. */
export function buildInvoiceDocument(invoiceMarkup, title) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escapeHtml(title)}</title>
<style>${INVOICE_CSS}
body{margin:0;padding:24px;background:#f3f4f6}
@media print{body{padding:0;background:#fff}.inv{border-radius:0}}
</style>
</head>
<body>
${invoiceMarkup}
</body>
</html>
`;
}
