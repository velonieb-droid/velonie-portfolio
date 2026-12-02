import { links } from '../config/links'

/* ───────── Stack (#stack) ───────── */

export type StackLogo = 'highlevel' | 'n8n' | 'zapier' | 'wordpress'

export interface StackItem {
  name: string
  /** Official logo file supplied for the hero; text label otherwise. */
  logo?: StackLogo
}

export interface StackGroup {
  id: string
  title: string
  /** The group's sentence exactly as published (or, for Analytics & Search, as listed elsewhere on the homepage). */
  copy: string
  items: StackItem[]
  source: string
}

export const stackIntro = {
  eyebrow: 'Stack',
  title: 'Tools: and the habit behind them.',
  intro: "The operating habit matters more than the tool list: map the process, build the workflow, test the handoff, document the logic, then improve what isn't working.",
}

export const stackGroups: StackGroup[] = [
  {
    id: 'crm',
    title: 'CRM',
    copy: 'GoHighLevel, lead lifecycle design, pipelines, custom fields, calendars, forms, booking, consent and nurture logic.',
    items: [{ name: 'GoHighLevel', logo: 'highlevel' }, { name: 'Pipelines' }, { name: 'Custom fields' }, { name: 'Calendars' }, { name: 'Forms' }, { name: 'Consent & nurture logic' }],
    source: 'Stack · CRM',
  },
  {
    id: 'automation',
    title: 'Automation',
    copy: 'n8n, Zapier, Pabbly, APIs, webhooks, JSON, email/SMS sequences, social approvals, logging and exception handling.',
    items: [{ name: 'n8n', logo: 'n8n' }, { name: 'Zapier', logo: 'zapier' }, { name: 'Pabbly' }, { name: 'APIs' }, { name: 'Webhooks' }, { name: 'JSON' }, { name: 'Email/SMS sequences' }],
    source: 'Stack · Automation',
  },
  {
    id: 'ai',
    title: 'AI & Content',
    copy: 'Voice AI qualification flows, ChatGPT, Claude, Gemini, AI-assisted content pipelines, validation and prompt templates.',
    items: [{ name: 'Voice AI' }, { name: 'ChatGPT' }, { name: 'Claude' }, { name: 'Gemini' }, { name: 'Prompt templates' }],
    source: 'Stack · AI & Content',
  },
  {
    id: 'web',
    title: 'Web',
    copy: 'HTML, CSS, WordPress, Lovable, VS Code, responsive pages, landing pages, forms.',
    items: [{ name: 'WordPress', logo: 'wordpress' }, { name: 'HTML' }, { name: 'CSS' }, { name: 'Lovable' }, { name: 'VS Code' }],
    source: 'Stack · Web',
  },
  {
    id: 'analytics',
    title: 'Analytics & Search',
    copy: 'Google Search Console, GA4, GTM, Google Ads and Keyword Planner, used to check what happens after the click.',
    items: [{ name: 'GA4' }, { name: 'Google Search Console' }, { name: 'GTM' }, { name: 'Google Ads' }, { name: 'Keyword Planner' }],
    source: 'Homepage · SEO, Search & Marketing Analytics and How I solve it',
  },
  {
    id: 'ops',
    title: 'Ops & Creative',
    copy: 'ClickUp, Airtable, Excel, Google Workspace, Premiere, Photoshop, reporting.',
    items: [{ name: 'ClickUp' }, { name: 'Airtable' }, { name: 'Excel' }, { name: 'Google Workspace' }, { name: 'Premiere' }, { name: 'Photoshop' }],
    source: 'Stack · Ops & Creative',
  },
]

/* ───────── About (#about) ───────── */

export const about = {
  eyebrow: 'About Velonie Baluarte',
  title: 'CRM and automation, backed by real technical project experience.',
  intro:
    'My work includes service-business CRM systems, B2B outreach, Voice AI, social automation, SEO/AEO reviews, GSC and GA4 measurement, and Google Ads research. My engineering and project-management background influences how I map requirements, troubleshoot dependencies and document the results.',
  cards: [
    {
      title: 'Primary specialty',
      body: 'GoHighLevel CRM architecture, contact lifecycle and pipeline design, lead routing, email/SMS sequences, booking and onboarding, Voice AI handoffs, and systems audits.',
    },
    {
      title: 'Supporting capabilities',
      body: 'n8n and Zapier integrations, REST APIs, webhooks, Meta/GHL publishing workflows, WordPress, technical SEO/AEO, Google Search Console, GA4 reporting, Google Ads keyword and campaign research, SOPs and workflow QA.',
    },
  ],
  location: 'Philippines-based, available for remote projects with US-based businesses.',
}

/* ───────── Career story (#background) ───────── */

export const background = {
  eyebrow: 'Career story',
  title: 'From engineering project delivery to digital systems.',
  intro:
    'Before building digital workflows, I spent years coordinating technical projects, estimates, schedules and operations. That experience shaped how I plan, test and document systems today.',
  applies: {
    title: 'How this applies to your build',
    paragraphs: [
      'In CRM work, a small detail can change the outcome. A tag, wait condition or appointment status can send a contact down the wrong path.',
      'I trace inputs, decisions, actions and exits before changing anything. Then I test the relevant scenarios and record what happened.',
      'I learned to work this way managing engineering projects, where unclear requirements and missed handoffs cause expensive rework.',
    ],
  },
  /** Newest first, as published. Roles/companies only where the live copy names them. */
  timeline: [
    {
      period: '2024–Now',
      role: 'Freelance CRM & Automation Specialist',
      body: 'GoHighLevel lifecycle systems, B2B email automation, Voice AI, n8n social workflows, SEO/AEO, GSC, GA4, Google Ads research and documented QA for service businesses.',
      track: 'digital',
    },
    {
      period: '2019–2024',
      role: 'Project Manager, Inovus Building Solutions',
      body: 'HVAC design, BIM coordination, estimates, schedules, suppliers, subcontractors, and client management across multiple concurrent technical projects.',
      track: 'engineering',
    },
    {
      period: '2013–2019',
      role: 'Operations & Maintenance Manager, Pristine Energy Transfer',
      body: 'Led O&M, preventive maintenance, troubleshooting, estimates, proposals, staff training, and project execution.',
      track: 'engineering',
    },
    {
      period: '2002–2013',
      role: 'Technical operations, field coordination and client delivery',
      body: 'The foundation for my process-first approach to automation.',
      track: 'engineering',
    },
  ],
}

/* ───────── FAQ (#faq) ───────── */

export const faqIntro = {
  eyebrow: 'Before you book',
  title: 'Common questions before starting a project.',
  intro: 'Short answers so you can decide whether a call is worth your time.',
}

export const faqs = [
  {
    q: 'Do I need a GoHighLevel account before we start?',
    a: "No. If you don't have one, I'll tell you on the call whether GHL is even the right tool for your situation. If it is, I'll walk you through getting the account and take it from there.",
  },
  {
    q: 'My GHL is half-built and half-working. Do you fix or rebuild?',
    a: 'I prefer to inspect the current setup first. If a workflow can be repaired safely, I keep it. If duplicated triggers or hidden dependencies make it unreliable, I explain the rebuild options before changing anything.',
  },
  {
    q: 'How do you price?',
    a: "Fixed scope for audits and builds, quoted in writing after the systems call once I've seen your account and workflow. Ongoing management is a flat monthly rate. You won't get an hourly bill that grows.",
  },
  {
    q: 'What time zone are you in, and will we overlap?',
    a: 'I work from the Philippines (GMT+8) and coordinate call times with clients in other regions. I also share written progress notes between meetings.',
  },
  {
    q: 'What happens after handover? Do you keep access?',
    a: 'The handover includes operating notes and walkthroughs based on the scope. Your account remains yours. Access can be reduced or removed after the work is complete, unless ongoing support is agreed.',
  },
  {
    q: 'What do I actually get on the free call?',
    a: 'We review where your leads come from, how they are assigned and what happens before booking. I follow up with the practical next steps discussed on the call.',
  },
]

/* ───────── Book (#book) and Contact (#contact) ───────── */

export const booking = {
  eyebrow: 'Book a call',
  title: 'Review your lead follow-up in a 20-minute call.',
  intro: "Pick a time below. You'll leave with a written next-step plan whether or not we work together.",
  proof: {
    figure: '46%',
    text: 'missed-call rate uncovered in a credit-repair client\'s account on a "simple cleanup" request: surfaced in the first review.',
    link: { label: 'Read the case study', href: links.caseSystemsAudit },
  },
  emailNote: "Prefer email? Send me a note and I'll reply within one business day with available times.",
  emailCta: { label: 'Email Me for Times', href: links.emailCallRequest },
  reassurance: 'No pitch deck. No obligation. Your account details stay confidential.',
}

export const contact = {
  eyebrow: 'Taking new projects now',
  title: 'Still chasing inquiries and booking updates manually?',
  intro: 'I can review the current process, identify which steps belong in GHL and set up the follow-up, calendar and handoff logic that fits your team.',
  actions: [
    { label: 'Book My Free Systems Call', href: links.bookCall, kind: 'primary' },
    { label: 'WhatsApp Me', href: links.whatsapp, kind: 'ghost' },
    { label: 'Email Me', href: links.emailInquiry, kind: 'ghost' },
  ],
} as const

export const footer = {
  tagline: 'Velonie Baluarte · GoHighLevel CRM · AI Automation & Integrations · Systems QA',
  location: 'Philippines-based, available for remote projects with US-based businesses.',
  links: [
    { label: 'Email', href: links.email },
    { label: 'For Employers', href: links.hireMe },
    { label: 'Free Tools', href: links.freeTools },
    { label: 'LinkedIn', href: links.linkedin },
    { label: 'WhatsApp', href: links.whatsapp },
    { label: 'Request Resume', href: links.emailResume },
  ],
  stickyCta: { text: 'Losing leads to slow follow-up?', label: 'Book a free call', href: links.bookCall },
}
