// @ts-nocheck -- verbatim JavaScript port; behaviour is pinned by tests/tools-logic.test.mjs.
// Ported verbatim from assets/tools/js/roi-calculator.js (the live tool's pure logic).
// Only the DOM binding (init) was removed; the React page replaces it.
// Covered by tests/tools-logic.test.mjs (the original suite, run against this copy).
// Automation ROI Calculator. Plain arithmetic on the visitor's own numbers, in the browser.
import { clean, CURRENCIES, formatMoney, toNumber } from './core.ts';

const pos = (value) => Math.max(toNumber(value), 0);
const pct = (value) => Math.min(pos(value), 100) / 100;
const blank = (value) => String(value ?? '').trim() === '';

/**
 * Common tasks with a starting estimate of how much of each a workflow can take over.
 * These are judgement-based starting points, not measured statistics:
 *   90 = rule-based from start to finish (a trigger, then fixed steps)
 *   80 = rule-based, with a person handling the exceptions
 *   70 = mostly rule-based, but someone reviews or approves the result
 *   60 = the routine parts automate; the writing or decisions stay with a person
 *   50 = automation handles the common cases only
 */
export const TASK_PRESETS = [
  { group: 'Leads and sales', tasks: [
    ['Following up new leads', 80],
    ['Entering lead details into the CRM', 90],
    ['Moving deals and creating follow-up tasks', 80],
    ['Asking qualifying questions before a call', 60],
    ['Preparing quotes or proposals from a template', 60]
  ] },
  { group: 'Scheduling', tasks: [
    ['Booking and rescheduling appointments', 80],
    ['Sending appointment reminders', 90],
    ['Following up missed appointments', 80]
  ] },
  { group: 'Customer communication', tasks: [
    ['Answering common customer questions', 50],
    ['Sending onboarding emails and forms', 80],
    ['Requesting reviews and feedback', 90],
    ['Chasing documents or missing information', 70]
  ] },
  { group: 'Admin and data', tasks: [
    ['Copying data between tools', 90],
    ['Building weekly or monthly reports', 70],
    ['Creating invoices and payment reminders', 70],
    ['Updating spreadsheets from forms or emails', 80]
  ] },
  { group: 'Marketing', tasks: [
    ['Sending email nurture sequences', 60],
    ['Scheduling social media posts', 60]
  ] }
];

/**
 * hours saved per year = sum of (hours per week x people x share that can be automated) x working weeks
 * labour value         = hours saved x hourly cost
 * recovered revenue    = missed leads per month x share recoverable x close rate x average sale x 12
 * first-year cost      = setup cost + monthly cost x 12
 */
export function computeRoi(input) {
  const weeks = Math.min(Math.max(blank(input.weeksPerYear) ? 48 : toNumber(input.weeksPerYear), 1), 52);
  const tasks = (input.tasks || [])
    .map((task) => {
      const people = blank(task.people) ? 1 : pos(task.people);
      const share = blank(task.automatable) ? 1 : pct(task.automatable);
      return { name: clean(task.name) || 'Unnamed task', weeklyHours: pos(task.hours) * people, hoursSaved: pos(task.hours) * people * share * weeks };
    })
    .filter((task) => task.weeklyHours > 0);
  const hoursSaved = tasks.reduce((sum, task) => sum + task.hoursSaved, 0);
  const labourValue = hoursSaved * pos(input.hourlyCost);
  const recoveredRevenue = pos(input.missedLeads) * pct(input.recoverable) * pct(input.closeRate) * pos(input.averageSale) * 12;
  const benefit = labourValue + recoveredRevenue;
  const setup = pos(input.setupCost);
  const monthly = pos(input.monthlyCost);
  const cost = setup + monthly * 12;
  const net = benefit - cost;
  const monthlyNet = benefit / 12 - monthly;
  let paybackMonths = null;
  if (benefit > 0 && monthlyNet > 0) paybackMonths = setup / monthlyNet;
  return {
    weeks, tasks, hoursSaved, labourValue, recoveredRevenue, benefit, setup, monthly, cost, net,
    roiPercent: cost > 0 ? (net / cost) * 100 : null,
    paybackMonths,
    valid: benefit > 0
  };
}

export function roiProblem(input) {
  const hasHours = (input.tasks || []).some((task) => pos(task.hours) > 0);
  const hasLeads = pos(input.missedLeads) > 0;
  if (!hasHours && !hasLeads) return 'Add at least one task with hours per week, or fill in the missed leads section.';
  if (hasHours && !(pos(input.hourlyCost) > 0) && !hasLeads) return 'Enter an hourly cost so the saved time can be valued.';
  if (!hasHours && hasLeads && !(pos(input.recoverable) > 0 && pos(input.closeRate) > 0 && pos(input.averageSale) > 0)) return 'To value missed leads, enter the share you could recover, your close rate and the average sale.';
  return '';
}

const hours = (n) => `${Math.round(n).toLocaleString('en')} hours`;
export const paybackText = (months) => {
  if (months === null) return 'Not reached at these numbers';
  if (months <= 0) return 'Immediate (no setup cost)';
  if (months < 1) return 'Less than 1 month';
  return `${months.toFixed(1)} months`;
};

export function buildRoiSummary(result, currency) {
  const money = (n) => formatMoney(n, currency);
  const lines = ['AUTOMATION ROI ESTIMATE', '(Based on the numbers entered. An estimate, not a guarantee.)', ''];
  if (result.tasks.length) {
    lines.push('Time that could be automated per year:');
    result.tasks.forEach((task) => lines.push(`- ${task.name}: ${hours(task.hoursSaved)}`));
    lines.push(`Total: ${hours(result.hoursSaved)} (${result.weeks} working weeks)`, `Value of that time: ${money(result.labourValue)}`, '');
  }
  if (result.recoveredRevenue > 0) lines.push(`Revenue from leads that are currently missed: ${money(result.recoveredRevenue)} per year`, '');
  lines.push(
    `Total yearly benefit: ${money(result.benefit)}`,
    `First-year cost: ${money(result.cost)} (setup ${money(result.setup)} + ${money(result.monthly)} per month)`,
    `First-year net result: ${money(result.net)}`,
    `First-year ROI: ${result.roiPercent === null ? 'n/a (no cost entered)' : Math.round(result.roiPercent) + '%'}`,
    `Payback period: ${paybackText(result.paybackMonths)}`
  );
  return lines.join('\n') + '\n';
}
