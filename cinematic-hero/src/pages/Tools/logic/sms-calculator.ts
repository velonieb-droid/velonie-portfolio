// @ts-nocheck -- verbatim JavaScript port; behaviour is pinned by tests/tools-logic.test.mjs.
// Ported verbatim from assets/tools/js/sms-calculator.js (the live tool's pure logic).
// Only the DOM binding (init) was removed; the React page replaces it.
// Covered by tests/tools-logic.test.mjs (the original suite, run against this copy).
// SMS Segment and Cost Calculator. Counts characters and segments the way SMS encoding works (GSM-7 and UCS-2).
import { copyText, downloadText, CURRENCIES, toNumber } from './core.ts';

// GSM 03.38 basic character set (each counts as 1) and extension set (each counts as 2).
const GSM_BASIC = new Set('@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞ ÆæßÉ!"#¤%&\'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà');
const GSM_EXT = new Set('^{}\\[~]|€\f');

export const LIMITS = { 'GSM-7': { single: 160, multi: 153 }, 'UCS-2': { single: 70, multi: 67 } };

// Characters that often arrive from word processors and phones and have a plain equivalent.
const REPLACEMENTS = {
  '‘': "'", '’': "'", '‚': "'", '′': "'", '“': '"', '”': '"', '„': '"', '″': '"',
  '–': '-', '—': '-', '−': '-', '…': '...', ' ': ' ', ' ': ' ', ' ': ' ', ' ': ' ',
  '​': '', '‌': '', '‍': '', '﻿': '', '•': '-', '«': '"', '»': '"', '\t': ' '
};

const NAMES = { ' ': 'non-breaking space', '​': 'zero-width space', '‍': 'zero-width joiner', '﻿': 'byte order mark', '\t': 'tab', ' ': 'thin space', ' ': 'narrow space' };

export function describeChar(char) {
  const code = 'U+' + char.codePointAt(0).toString(16).toUpperCase().padStart(4, '0');
  return NAMES[char] ? `${NAMES[char]} (${code})` : `${char} (${code})`;
}

/** Replace typographic characters with plain ones. Emoji and non-Latin letters are left alone. */
export function plainText(text) {
  return Array.from(String(text ?? '')).map((char) => (char in REPLACEMENTS ? REPLACEMENTS[char] : char)).join('');
}

export function analyzeSms(text) {
  const chars = Array.from(String(text ?? '').replace(/\r\n/g, '\n'));
  const nonGsm = new Map();
  chars.forEach((char) => {
    if (!GSM_BASIC.has(char) && !GSM_EXT.has(char)) nonGsm.set(char, (nonGsm.get(char) || 0) + 1);
  });
  const encoding = nonGsm.size ? 'UCS-2' : 'GSM-7';
  const limit = LIMITS[encoding];
  // GSM-7: extension characters take two septets. UCS-2: characters outside the basic plane take two 16-bit units.
  const unitsOf = (char) => (encoding === 'GSM-7' ? (GSM_EXT.has(char) ? 2 : 1) : char.length);
  const units = chars.reduce((sum, char) => sum + unitsOf(char), 0);

  let segments = [];
  if (units > 0 && units <= limit.single) segments = [{ text: chars.join(''), units }];
  else if (units > limit.single) {
    // A two-unit character is never split across segments, so a segment can end one unit short.
    let current = { text: '', units: 0 };
    chars.forEach((char) => {
      const size = unitsOf(char);
      if (current.units + size > limit.multi) { segments.push(current); current = { text: '', units: 0 }; }
      current.text += char;
      current.units += size;
    });
    if (current.units) segments.push(current);
  }
  const perSegment = segments.length > 1 ? limit.multi : limit.single;
  const used = segments.length ? segments[segments.length - 1].units : 0;
  return {
    encoding, units, characters: chars.length, segments, segmentCount: segments.length, perSegment,
    remaining: segments.length ? perSegment - used : limit.single,
    doubleCount: encoding === 'GSM-7' ? chars.filter((char) => GSM_EXT.has(char)).length : 0,
    nonGsm: Array.from(nonGsm.entries()).map(([char, count]) => ({ char, count, fixable: char in REPLACEMENTS })),
    hasMergeFields: /\{\{[^{}]*\}\}/.test(String(text ?? ''))
  };
}

/** Cost of one send. rate is the visitor's own price per segment. */
export function campaignCost(segmentCount, recipients, rate) {
  const people = Math.max(Math.floor(toNumber(recipients)), 0);
  const totalSegments = segmentCount * people;
  return { recipients: people, totalSegments, cost: totalSegments * Math.max(toNumber(rate), 0) };
}

export function buildSmsReport(text, analysis, cost, currency) {
  const lines = [
    'SMS SEGMENT REPORT', '',
    `Encoding: ${analysis.encoding}`,
    `Length: ${analysis.units} ${analysis.encoding === 'GSM-7' ? 'GSM characters' : 'UCS-2 units'}`,
    `Segments per message: ${analysis.segmentCount}`
  ];
  if (cost.recipients > 0) {
    lines.push(`Recipients: ${cost.recipients.toLocaleString('en')}`, `Segments billed for the send: ${cost.totalSegments.toLocaleString('en')}`);
    if (cost.cost > 0) lines.push(`Estimated cost: ${currency} ${cost.cost.toFixed(2)} (at the rate you entered)`);
  }
  if (analysis.hasMergeFields) lines.push('Note: merge fields are counted as typed. Real length depends on each contact.');
  lines.push('', 'Message:', text);
  return lines.join('\n') + '\n';
}
