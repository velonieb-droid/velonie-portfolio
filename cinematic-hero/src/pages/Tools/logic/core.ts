// @ts-nocheck -- verbatim JavaScript port; behaviour is pinned by tests/tools-logic.test.mjs.
// Ported verbatim from assets/tools/js/core.js (the live tool's pure logic).
// Only the DOM binding (init) was removed; the React page replaces it.
// Covered by tests/tools-logic.test.mjs (the original suite, run against this copy).
// Shared utilities for the Free Tools pages.
// Pure helpers (no DOM access at import time) so the logic can also be tested in Node.

/** Escape text for safe use inside HTML text nodes and double-quoted attributes. */
export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Collapse whitespace and trim; used for single-line fields. */
export function clean(value) {
  return String(value ?? '').replace(/\s+/g, ' ').trim();
}

/** True only for absolute http(s) URLs. */
export function isHttpUrl(value) {
  try {
    const url = new URL(String(value));
    return (url.protocol === 'http:' || url.protocol === 'https:') && !!url.hostname;
  } catch {
    return false;
  }
}

/** Currencies offered by the money tools. */
export const CURRENCIES = ['USD', 'EUR', 'GBP', 'AUD', 'CAD', 'NZD', 'SGD', 'PHP', 'INR', 'JPY', 'AED', 'CHF', 'MXN', 'ZAR'];

/** Parse a number typed by a visitor. Anything unreadable is 0. */
export const toNumber = (value) => {
  const n = parseFloat(String(value ?? '').replace(/,/g, ''));
  return Number.isFinite(n) ? n : 0;
};

export function formatMoney(amount, currency) {
  try {
    return new Intl.NumberFormat('en', { style: 'currency', currency }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

/** Copy text to the clipboard. Resolves true on success, false on failure. */
export async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through to the legacy path
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

/** Download text as a file, generated in the browser. */
export function downloadText(filename, text, mime) {
  const blob = new Blob([text], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
