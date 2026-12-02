// @ts-nocheck -- verbatim JavaScript port; behaviour is pinned by tests/tools-logic.test.mjs.
// Ported verbatim from assets/tools/js/seo-meta.js (the live tool's pure logic).
// Only the DOM binding (init) was removed; the React page replaces it.
// Covered by tests/tools-logic.test.mjs (the original suite, run against this copy).
// SEO Meta Tag Generator. Runs entirely in the browser.
import { escapeHtml, clean, isHttpUrl } from './core.ts';

export const LIMITS = {
  title: { min: 30, max: 60 },
  description: { min: 70, max: 160 }
};

const ROBOTS = ['', 'index, follow', 'noindex, follow', 'index, nofollow', 'noindex, nofollow'];

/** Validate raw field values. Returns { errors, values } with cleaned values. */
export function validateMeta(raw) {
  const values = {
    title: clean(raw.title),
    description: clean(raw.description),
    canonical: clean(raw.canonical),
    siteName: clean(raw.siteName),
    ogTitle: clean(raw.ogTitle),
    ogDescription: clean(raw.ogDescription),
    ogImage: clean(raw.ogImage),
    robots: ROBOTS.includes(raw.robots) ? raw.robots : ''
  };
  const errors = {};
  if (!values.title) errors.title = 'Enter a page title.';
  if (!values.description) errors.description = 'Enter a meta description.';
  if (values.canonical && !isHttpUrl(values.canonical)) {
    errors.canonical = 'Use a full URL that starts with https:// or http://.';
  }
  if (values.ogImage && !isHttpUrl(values.ogImage)) {
    errors.ogImage = 'Use a full image URL that starts with https:// or http://.';
  }
  return { errors, values };
}

/** Build the HTML snippet from already validated values. Every value is entity-escaped. */
export function buildMetaTags(v) {
  const e = escapeHtml;
  const ogTitle = v.ogTitle || v.title;
  const ogDescription = v.ogDescription || v.description;
  const lines = [
    '<!-- Primary meta tags -->',
    `<title>${e(v.title)}</title>`,
    `<meta name="description" content="${e(v.description)}">`
  ];
  if (v.canonical) lines.push(`<link rel="canonical" href="${e(v.canonical)}">`);
  if (v.robots) lines.push(`<meta name="robots" content="${e(v.robots)}">`);

  lines.push('', '<!-- Open Graph -->', '<meta property="og:type" content="website">');
  lines.push(`<meta property="og:title" content="${e(ogTitle)}">`);
  lines.push(`<meta property="og:description" content="${e(ogDescription)}">`);
  if (v.canonical) lines.push(`<meta property="og:url" content="${e(v.canonical)}">`);
  if (v.ogImage) lines.push(`<meta property="og:image" content="${e(v.ogImage)}">`);
  if (v.siteName) lines.push(`<meta property="og:site_name" content="${e(v.siteName)}">`);

  lines.push('', '<!-- Twitter / X -->');
  lines.push(`<meta name="twitter:card" content="${v.ogImage ? 'summary_large_image' : 'summary'}">`);
  lines.push(`<meta name="twitter:title" content="${e(ogTitle)}">`);
  lines.push(`<meta name="twitter:description" content="${e(ogDescription)}">`);
  if (v.ogImage) lines.push(`<meta name="twitter:image" content="${e(v.ogImage)}">`);

  return lines.join('\n') + '\n';
}

/** Describe a character count against a recommended range. */
export function lengthState(length, { min, max }) {
  if (length === 0) return { cls: '', note: `aim for ${min} to ${max}` };
  if (length < min) return { cls: 'warn', note: 'short' };
  if (length > max) return { cls: 'warn', note: 'may be cut off' };
  return { cls: 'good', note: 'good length' };
}
