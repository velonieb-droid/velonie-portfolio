/** Why clients hire me, How I work and Ways to work together: exact copy. */
import { links } from '../config/links'

/* ───────── Why clients hire me (#why) ───────── */

export const reliabilityIntro = {
  eyebrow: 'Why clients hire me',
  title: 'I check the workflow before changing it.',
  intro: 'I trace where the data starts, what changes along the way and what the next system expects.',
}

/** Each principle's checklist is drawn from the principle's own sentence. */
export const reliability = [
  {
    id: 'inspect',
    title: 'Engineering Mindset',
    body: 'Before changing a workflow, I check its trigger, filters, exit conditions and downstream actions. That helps avoid breaking one process while fixing another.',
    checks: ['Trigger', 'Filters', 'Exit conditions', 'Downstream actions'],
  },
  {
    id: 'trace',
    title: 'Across the connected tools',
    body: 'When a job involves several tools, I trace the path across the CRM, webhook, n8n flow and website rather than treating each one in isolation.',
    checks: ['CRM', 'Webhook', 'n8n flow', 'Website'],
  },
  {
    id: 'handover',
    title: 'Documented handover',
    body: 'I document the trigger, important branches, dependencies and recovery steps. That gives the next person a useful starting point for maintenance.',
    checks: ['Trigger', 'Important branches', 'Dependencies', 'Recovery steps'],
  },
]

/* ───────── How I work (#process) ───────── */

export const processIntro = {
  eyebrow: 'How I work',
  title: 'Discover. Build. Test. Document.',
  intro: 'These are the steps I use to reduce surprises during testing and handover.',
}

export const processSteps = [
  { n: '01', title: 'Discover', body: 'Map your current workflow, pain points, and requirements before touching any tool. Ask the questions that prevent rework.' },
  { n: '02', title: 'Build', body: 'Set up the CRM fields and stages first. Then add workflows and any integrations the process actually needs.' },
  { n: '03', title: 'Test', body: 'Test normal and edge cases, including double submissions, opt-outs, bookings during nurture and failed webhook calls. Record anything that still needs fixing.' },
  { n: '04', title: 'Document', body: 'Leave a workflow map, configuration notes and instructions that someone else can follow when the system needs attention.' },
]

/* ───────── Ways to work together (#packages) ───────── */

export const packagesIntro = {
  eyebrow: 'Ways to work together',
  title: 'Three engagements. Pick the one that matches where you are.',
  intro: 'I scope an audit or build after reviewing the current setup. If GHL is not the right fit, I will say so.',
}

export const engagements = [
  {
    id: 'audit',
    tag: 'Start here if GHL is already set up',
    title: 'Systems Audit',
    forWho: 'For an existing GHL account with missed follow-ups, unreliable workflows or unclear user access.',
    deliverables: [
      'Account review of pipelines, workflows, calendars, forms, A2P/SMS and user access',
      'Findings ranked by business risk, not by feature',
      'Scoped remediation plan with hour estimates you can act on with me or anyone else',
    ],
    terms: 'Typical turnaround: 1–2 weeks',
    featured: false,
    related: [{ label: 'GoHighLevel CRM audit details', href: links.ghlSystemsAudit }],
  },
  {
    id: 'build',
    tag: 'Most common',
    title: 'GHL System Build',
    forWho: 'For businesses starting from scratch or replacing spreadsheets, WhatsApp threads, and manual follow-up.',
    deliverables: [
      'Pipeline, lead-source tagging, and automated email/SMS follow-up',
      'Calendar booking, forms, funnel or landing page, and integrations (Zapier / n8n / Pabbly)',
      'Scenario-based workflow testing, SOPs and a recorded handover',
    ],
    terms: 'Typical turnaround: 2–6 weeks depending on scope',
    featured: true,
    related: [
      { label: 'GoHighLevel CRM setup details', href: links.ghlCrmSetup },
      { label: 'GoHighLevel workflow automation details', href: links.ghlWorkflowAutomation },
    ],
  },
  {
    id: 'management',
    tag: 'After the build',
    title: 'Ongoing GHL Management',
    forWho: 'For businesses that want the system to keep improving without hiring an in-house operator.',
    deliverables: [
      'Workflow changes, new campaigns, and calendar/form updates as your offers change',
      'Monthly pipeline and automation health report',
      'Documentation kept current so nothing depends on me',
    ],
    terms: 'Monthly, cancel anytime',
    featured: false,
    related: [{ label: 'Working with a remote GoHighLevel specialist', href: links.ghlSpecialist }],
  },
]

export const engagementCta = 'Book My Free Systems Call'
