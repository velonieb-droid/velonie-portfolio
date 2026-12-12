import { links } from '../config/links'

/**
 * Services (#roles) and SEO / analytics (#marketing-analytics), exact copy.
 * `flow` labels for each diagram are lifted from that card's own description.
 */
export interface Service {
  id: string
  title: string
  description: string
  flow: string[]
  links: { label: string; href: string }[]
}

export const rolesIntro = {
  eyebrow: 'What I do',
  title: 'CRM expertise, cross-platform automation and practical AI integration.',
  intro: 'I choose the tool that fits the workflow, from native GoHighLevel automations to Zapier, Pabbly, n8n, webhooks and APIs. AI is used when it improves the process, not for tasks that simple rules handle better.',
}

export const roles: Service[] = [
  {
    id: 'ghl-crm',
    title: 'GoHighLevel CRM Systems',
    description: 'Pipelines, lead routing, automated follow-up, calendars, booking workflows, forms, funnels, and lifecycle automation built around how your business actually operates.',
    flow: ['Forms & funnels', 'Lead routing', 'Pipelines', 'Follow-up', 'Booking'],
    links: [
      { label: 'GHL specialist overview', href: links.ghlSpecialist },
      { label: 'CRM setup', href: links.ghlCrmSetup },
      { label: 'Workflow automation', href: links.ghlWorkflowAutomation },
    ],
  },
  {
    id: 'ai-automation',
    title: 'AI Automation & Integrations',
    description: 'Zapier, Pabbly, n8n, APIs and webhooks to connect business tools, automate repeatable work and add AI processing when it is useful. I also test the logic, errors and handoffs.',
    flow: ['Business tools', 'Webhooks & APIs', 'n8n · Zapier · Pabbly', 'AI processing', 'Tested handoff'],
    links: [
      { label: 'See a technical integration example', href: links.n8nGhlIntegration },
      { label: 'Explore systems audits', href: links.ghlSystemsAudit },
    ],
  },
  {
    id: 'websites',
    title: 'Websites & Conversion',
    description: 'Landing pages, funnels, lead forms, booking experiences, SEO/AEO structure, and conversion-focused websites connected directly to your CRM.',
    flow: ['SEO/AEO structure', 'Landing page', 'Lead form', 'Booking', 'CRM'],
    links: [
      { label: 'Explore Velonie Web Studio', href: links.webStudio },
      { label: 'See conversion-focused work', href: '#projects' },
    ],
  },
]

export const analyticsIntro = {
  eyebrow: 'SEO, Search & Marketing Analytics',
  title: 'Finding visitors matters. So does knowing what happens after the click.',
  intro: 'I use search, analytics and CRM information together to find where traffic comes from, where the booking flow stalls and which events need verification before a campaign is scaled.',
}

export const analyticsServices: Service[] = [
  {
    id: 'seo',
    title: 'SEO / AEO + Search Console',
    description: 'Technical SEO and AEO reviews, search-intent pages, indexing checks, sitemap and schema QA, and Google Search Console visibility reporting. Recommendations are based on what the site and search data show.',
    flow: ['Search intent', 'Indexing', 'Sitemap & schema', 'Search Console'],
    links: [{ label: 'See website and systems audit work', href: links.ghlSystemsAudit }],
  },
  {
    id: 'ga4',
    title: 'GA4 + Conversion Tracking QA',
    description: 'Event setup and reporting checks, traffic sources, booking funnels and discrepancies between clicks, sessions, key events, form submissions and qualified CRM leads.',
    flow: ['Clicks', 'Sessions', 'Key events', 'Form submissions', 'Qualified CRM leads'],
    links: [{ label: 'See conversion QA findings', href: links.caseGoogleAdsFindings }],
  },
  {
    id: 'ads',
    title: 'Google Ads Research + Strategy',
    description: 'Keyword Planner forecasts, regional and national targeting research, Auction Insights, Quality Scores, impression-share analysis and landing-page reviews to support informed campaign proposals.',
    flow: ['Keyword forecasts', 'Targeting research', 'Auction Insights', 'Landing pages', 'Campaign proposal'],
    links: [{ label: 'Read Google Ads case study', href: links.caseGoogleAds }],
  },
]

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
  },
]

export const engagementCta = 'Book My Free Systems Call'
