// @ts-nocheck -- verbatim JavaScript port; behaviour is pinned by tests/tools-logic.test.mjs.
// Ported verbatim from assets/tools/js/prompt-builder.js (the live tool's pure logic).
// Only the DOM binding (init) was removed; the React page replaces it.
// Covered by tests/tools-logic.test.mjs (the original suite, run against this copy).
// AI Prompt Builder. Deterministic text assembly in the browser: no AI model or API is called.

import { TEMPLATES, TONES } from './prompt-templates.ts';

const FIELDS = ['role', 'objective', 'context', 'input', 'instructions', 'constraints', 'tone', 'format'];
const trim = (value) => String(value ?? '').trim();

/** Split a multi-line field into clean lines, removing any list markers the visitor typed. */
export function toLines(value) {
  return trim(value)
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, '').trim())
    .filter(Boolean);
}

/** Assemble the prompt. Returns '' when there is no objective, so nothing misleading is shown. */
export function buildPrompt(raw) {
  const v = Object.fromEntries(FIELDS.map((f) => [f, trim(raw[f])]));
  if (!v.objective) return '';
  const sections = [];
  if (v.role) {
    const role = v.role.replace(/^you are\s+/i, '').replace(/\.$/, '');
    sections.push(`# Role\nYou are ${role}.`);
  }
  sections.push(`# Objective\n${v.objective}`);
  if (v.context) sections.push(`# Context\n${v.context}`);
  if (v.input) sections.push(`# Input\n${v.input}`);
  const steps = toLines(v.instructions);
  if (steps.length) sections.push('# Instructions\n' + steps.map((line, i) => `${i + 1}. ${line}`).join('\n'));
  const limits = toLines(v.constraints);
  if (limits.length) sections.push('# Constraints\n' + limits.map((line) => `- ${line}`).join('\n'));
  if (v.tone) sections.push(`# Tone\n${v.tone}`);
  if (v.format) sections.push(`# Output format\n${v.format}`);
  return sections.join('\n\n') + '\n';
}

/** Rule-based quality checks. Each item is { ok, text }. */
export function promptTips(raw) {
  const v = Object.fromEntries(FIELDS.map((f) => [f, trim(raw[f])]));
  const all = FIELDS.map((f) => v[f]).join('\n');
  return [
    { ok: v.objective.length >= 25, text: 'State the objective as a specific task with a clear result.' },
    { ok: !!v.role, text: 'Give the assistant a role so it answers from the right expertise.' },
    { ok: v.context.length >= 20, text: 'Add context: who it is for, the business and the situation.' },
    { ok: toLines(v.instructions).length >= 2, text: 'Break the work into at least two instruction steps.' },
    { ok: toLines(v.constraints).length >= 1, text: 'Add constraints such as length limits or things to avoid.' },
    { ok: !!v.format, text: 'Describe the output format you want back.' },
    { ok: !/\[[^\]\n]+\]/.test(all), text: 'Replace every [placeholder] with your own details.' }
  ];
}
