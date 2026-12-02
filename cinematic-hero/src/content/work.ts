import { media, type Img } from './media'

/* ───────── Sample works (#sample-works) ───────── */

export interface SampleWork {
  id: string
  title: string
  description: string
  tags: string[]
  platform: 'GoHighLevel' | 'Zapier' | 'n8n'
  image: Img
  alt: string
}

export const sampleWorksIntro = {
  eyebrow: 'Sample Works',
  title: 'Real builds, live systems.',
  intro: 'Screenshots of workflows and account setups from GoHighLevel, Zapier and n8n projects.',
}

export const sampleWorks: SampleWork[] = [
  {
    id: 'pipeline',
    title: 'GoHighLevel CRM Pipeline & Workflow Automation',
    description: 'Full GHL pipeline setup with automation triggers, lead source tagging, and follow-up sequences configured for service business ops.',
    tags: ['Pipeline', 'Triggers', 'Automation'],
    platform: 'GoHighLevel',
    image: media.shots.pipeline,
    alt: 'GoHighLevel CRM pipeline and workflow automation',
  },
  {
    id: 'webhook',
    title: 'GoHighLevel Webhook Integration: Stripe & Apple Pay',
    description: 'GHL workflow triggered by Stripe and Apple Pay webhooks, handling step order logic with conditional branches for Abandon Cart and Payment Successful events.',
    tags: ['Webhook', 'Stripe', 'Apple Pay', 'Abandon Cart'],
    platform: 'GoHighLevel',
    image: media.shots.webhook,
    alt: 'GoHighLevel webhook integration for Stripe and Apple Pay',
  },
  {
    id: 'onboarding',
    title: 'GoHighLevel Client Onboarding Flow',
    description: 'GHL workflow covering intake forms, proposals, onboarding tasks and follow-up at project milestones.',
    tags: ['Pipeline', 'Email', 'Reminders'],
    platform: 'GoHighLevel',
    image: media.shots.onboarding,
    alt: 'GoHighLevel client onboarding automation flow',
  },
  {
    id: 'zapier',
    title: 'Zapier Cross-Platform Integration Zap',
    description: 'A Zapier workflow that passes form submissions through Google Sheets and creates contacts in GHL.',
    tags: ['Integration', 'Multi-step', 'Sheets'],
    platform: 'Zapier',
    image: media.shots.zapier,
    alt: 'Zapier cross-platform integration workflow',
  },
  {
    id: 'n8n',
    title: 'n8n Workflow: API Node Automation',
    description: 'n8n canvas with HTTP Request nodes, conditions and data transformations used in API-to-CRM integration work.',
    tags: ['API', 'Logic', 'Nodes'],
    platform: 'n8n',
    image: media.shots.n8n,
    alt: 'n8n workflow automation with API node integration',
  },
]

/* ───────── Live work (#works) ───────── */

export type SiteKind = 'confidential' | 'live'

export interface LiveSite {
  id: string
  kind: SiteKind
  domain: string
  overline: string
  name: string
  type: string
  description: string
  href?: string
  /** Display path when the link goes to a specific page. */
  path?: string
}

export const liveWorkIntro = {
  eyebrow: 'Live work',
  title: "Sites and systems I've personally built.",
  intro: 'A selection of websites, funnels, and AI-powered experiences. Public projects include live links; confidential engagements are shown without identifying client details.',
}

export const liveSites: LiveSite[] = [
  {
    id: 'pipeline-pilot',
    kind: 'live',
    domain: 'pipeline-pilot.ai',
    overline: 'LIVE PROJECT · GHL SERVICE SITE',
    name: 'PipelinePilot',
    type: 'Full Site Build + CRM & Automation',
    description: 'Built the full website for a part-time GoHighLevel administrator service, plus the CRM and automation behind its GHL health check and first-fix booking flow.',
    href: 'https://pipeline-pilot.ai/',
  },
  {
    id: 'scott-kiere',
    kind: 'live',
    domain: 'scottkiere.com',
    overline: 'LIVE PROJECT · PERSONAL BRAND',
    name: 'Scott Kiere',
    type: 'Coaching / Personal Brand',
    description: 'Full website build for a personal brand and coaching business. Clean layout, clear CTAs, and optimized for conversions.',
    href: 'https://scottkiere.com/',
  },
  {
    id: 'build-human',
    kind: 'live',
    domain: 'buildhuman.org',
    overline: 'LIVE PROJECT · HEALTH & PERFORMANCE',
    name: 'Build Human',
    type: 'Health & Fitness',
    description: 'Website for a fitness and human performance brand. Built for lead generation with strong visual hierarchy and mission-driven design.',
    href: 'https://buildhuman.org/',
  },
  {
    id: 'threesixnine',
    kind: 'live',
    domain: 'threesixnine.agency',
    overline: 'LIVE PROJECT · CREATIVE AGENCY',
    name: 'Threesixnine Agency',
    type: 'Digital Agency',
    description: 'Agency website with bold branding, service positioning, and conversion-focused layout for attracting high-ticket clients.',
    href: 'https://threesixnine.agency/',
  },
  {
    id: 'sarah-devido',
    kind: 'live',
    domain: 'sarahdevidohealth.com',
    overline: 'LIVE PROJECT · GHL LANDING PAGE',
    name: 'Sarah DeVido Health: Peptide',
    type: 'Health / GHL Funnel Page',
    description: "GHL-built landing page for a health practitioner's peptide program. Focused on trust-building, program details, and booking conversion.",
    href: 'https://sarahdevidohealth.com/peptide',
    path: '/peptide',
  },
  {
    id: 'hhp',
    kind: 'live',
    domain: 'hhpelvichealth.com',
    overline: 'LIVE PROJECT · BOOKING FUNNEL',
    name: 'HHP Pelvic Health: Birth Prep',
    type: 'Healthcare / GHL Funnel Page',
    description: "Specialty funnel page for a pelvic health clinic's birth preparation program. Clear patient journey, trust signals, and intake flow.",
    href: 'https://hhpelvichealth.com/birth_prep',
    path: '/birth_prep',
  },
  {
    id: 'alain-martinez',
    kind: 'live',
    domain: 'studio.alainmartinez.com',
    overline: 'LIVE PROJECT · PHOTOGRAPHY FUNNEL',
    name: 'Alain Martinez Studio: Legacy Framed',
    type: 'Photography / GHL Funnel Page',
    description: "Funnel page for a high-end photography studio's Legacy Framed offer. Emotional storytelling layout designed to convert warm leads.",
    href: 'https://studio.alainmartinez.com/legacyframed',
    path: '/legacyframed',
  },
]

/**
 * AI builds, exactly as listed on the live site. Only the Voice AI widget is
 * described there as a demonstration; the chat bot links to a client page.
 */
export const aiBuilds = [
  {
    id: 'voice-ai',
    tags: ['AI Integration', 'Voice AI'],
    title: 'Voice AI Widget',
    description: 'Conversational voice AI demonstration designed to answer general inquiries and guide visitors toward the next action.',
    availability: 'Demo available on request',
    badge: 'Demonstration',
  },
  {
    id: 'conversation-ai',
    tags: ['AI Integration', 'Conversation AI'],
    title: 'Conversation AI Bot',
    description: 'AI chat experience for general service questions and booking guidance, with sensitive information routed to appropriate human processes.',
    href: 'https://sarahdevidohealth.com/homepage',
  },
] as const
