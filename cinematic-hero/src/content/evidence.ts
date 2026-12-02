import { links } from '../config/links'
import { media, type VideoAsset } from './media'

/* ───────── Featured evidence (#featured-work) ───────── */

export interface FeaturedCase {
  index: string
  kind: string
  title: string
  summary: string
  /** Figures exactly as published, each with its qualifying note. */
  figures: string[]
  status: string
  note: string
  cta: string
  href: string
  technologies: string[]
  video: VideoAsset
  videoLabel: string
}

export const featuredIntro = {
  eyebrow: 'Featured evidence',
  title: 'Real work. Specific scope. Clear status.',
  intro: 'Start with three projects showing how I diagnose systems, implement integrations and evaluate the full lead journey.',
  disclaimer: 'Project figures describe documented work or findings. They are not guaranteed results or claims of client revenue improvement.',
}

export const featuredCases: FeaturedCase[] = [
  {
    index: '01',
    kind: 'CRM systems audit',
    title: 'Find what is putting leads and access at risk.',
    summary: "Reviewed a credit-repair client's GHL account and website, including permissions, missed calls, booking errors and attribution.",
    figures: ['46% missed calls', '5 ranked findings'],
    status: 'Audit findings & proposed remediation',
    note: 'Audit findings and proposed remediation, not a claim that fixes were completed.',
    cta: 'Review systems audit and findings',
    href: links.caseSystemsAudit,
    technologies: ['GoHighLevel', 'Website audit', 'Permissions', 'Attribution'],
    video: media.cases.audit,
    videoLabel: 'Systems audit case study overview (30 seconds)',
  },
  {
    index: '02',
    kind: 'GHL + n8n build',
    title: 'Connect the CRM to workflows that teams can maintain.',
    summary: 'Built donor-lifecycle CRM structures and an n8n-based branded content publishing pipeline with a FastAPI service.',
    figures: ['23 custom fields', '11 workflows', '6 templates'],
    status: 'Built · redacted screenshots in case study',
    note: 'Detailed case study includes redacted screenshots and implementation scope.',
    cta: 'See automation architecture and proof',
    href: links.caseAutomationBuild,
    technologies: ['GoHighLevel', 'n8n', 'FastAPI', 'OpenAI'],
    video: media.cases.build,
    videoLabel: 'Automation build case study overview (30 seconds)',
  },
  {
    index: '03',
    kind: 'Conversion and ads QA',
    title: 'Follow the lead from search to a qualified booking.',
    summary: 'Researched paid-search options and checked Google Ads, GA4, landing pages, booking events and CRM reporting for a confidential U.S. business services firm.',
    figures: ['Research delivered', 'Tracking issues open'],
    status: 'Proposed pilot pending approval',
    note: 'Proposed pilot pending approval; no new ad campaign or ROAS is claimed.',
    cta: 'Read Google Ads research and QA',
    href: links.caseGoogleAds,
    technologies: ['Google Ads', 'GA4', 'Landing pages', 'CRM reporting'],
    video: media.cases.ads,
    videoLabel: 'Google Ads research and conversion QA case study overview (30 seconds)',
  },
]

/* ───────── Introduction (#intro-video) ───────── */

export const introduction = {
  eyebrow: 'Meet Velonie',
  title: 'What I do, in under a minute.',
  intro: 'A quick look at the CRM, automation and website systems I build, and how I work.',
  videoLabel: 'Velonie Baluarte introduction video',
  /** The 30-second reel from the old hero card, kept with its own description. */
  reel: {
    title: 'From inquiry to booking',
    meta: '30-sec overview',
    label: '30-second animation of a connected CRM workflow',
    description:
      'The animation shows common lead and workflow problems, such as missed inquiries, booking issues and broken automations, then a connected CRM workflow that captures each lead, qualifies it, follows up, books the appointment and notifies the team.',
  },
}

/** Stats bar, exactly as published. `count` only where the value is a number. */
export const credibilityStats = [
  { value: 'GHL', label: 'CRM setup, follow-up, audits and automation work' },
  { value: '6+', count: 6, suffix: '+', label: 'Industries: real estate, coaching, healthcare, photography & more' },
  { value: '4+', count: 4, suffix: '+', label: 'Automation platforms: GHL, Zapier, n8n, Pabbly' },
  { value: 'SOP-Ready', label: 'Workflow notes, test results and handover guidance' },
] as const

/* ───────── Visitor pathways (audience section) ───────── */

export const pathways = {
  business: {
    tag: 'FOR BUSINESS OWNERS & AGENCIES',
    title: 'Need a system you can trust?',
    copy: 'Audit the gaps, connect the tools, automate follow-up and hand over a workflow your team can actually maintain.',
    cta: { label: 'Discuss your project', href: links.bookCall },
    /** Routes into the existing service pages and on-page sections. */
    routes: [
      { label: 'System audits', detail: 'Find gaps, risks, and broken workflows', href: links.ghlSystemsAudit },
      { label: 'CRM implementation', detail: 'Pipelines, fields, calendars, and routing', href: links.ghlCrmSetup },
      { label: 'Automation', detail: 'Follow-up, booking, nurture, and handoffs', href: links.ghlWorkflowAutomation },
      { label: 'Website solutions', detail: 'Landing pages, funnels and live builds', href: '#works' },
      { label: 'Booking', detail: 'Review your lead follow-up in a 20-minute call', href: links.bookCall },
    ],
  },
  employer: {
    tag: 'FOR RECRUITERS & HIRING TEAMS',
    title: 'Looking for a technical problem-solver?',
    copy: 'Explore my projects, engineering background and experience owning CRM, automation and operations workflows.',
    cta: { label: 'View employer profile', href: links.hireMe },
    resume: { label: 'Request Resume', href: links.emailResume },
    routes: [
      { label: 'Professional expertise', detail: 'CRM expertise, automation and practical AI', href: '#roles' },
      { label: 'Technical experience', detail: 'From engineering project delivery to digital systems', href: '#background' },
      { label: 'Portfolio evidence', detail: 'Case studies with specific scope and status', href: '#featured-work' },
    ],
  },
}

/* ───────── Projects (#projects) ───────── */

export type ProjectCategory = 'audit' | 'crm' | 'automation' | 'website'
export type ProjectKind = 'research' | 'configuration' | 'active' | 'built' | 'overview' | 'audit'

export interface Project {
  id: string
  client: string
  title: string
  summary: string
  technologies: string[]
  flow: string[]
  details: string[]
  statusLabel: string
  statusNote: string
  kind: ProjectKind
  category: ProjectCategory
  caseStudy?: { label: string; href: string }
}

export const projectsIntro = {
  eyebrow: 'Project work',
  title: 'CRM, automation and website projects I have worked on.',
  intro: 'Examples of the systems I configured, tested or audited, with delivery status noted. Start with the three evidence-led case studies above.',
}

/** Filters derived from the projects' own subject matter. */
export const projectFilters: { id: 'all' | ProjectCategory; label: string }[] = [
  { id: 'all', label: 'All projects' },
  { id: 'audit', label: 'Audits, research & QA' },
  { id: 'crm', label: 'CRM & AI operations' },
  { id: 'automation', label: 'Automation pipelines' },
  { id: 'website', label: 'Websites & funnels' },
]

/**
 * Status kinds → how each status reads. Never upgrades proposals to delivered
 * work: projects whose live copy states no delivery status are 'overview'
 * (flagged for the owner to confirm).
 */
export const statusKinds: Record<ProjectKind, string> = {
  research: 'Research · proposal pending',
  configuration: 'Configuration & staged QA',
  active: 'Active support',
  built: 'Built and tested',
  overview: 'System overview · status not stated',
  audit: 'Audit & remediation roadmap',
}

export const projects: Project[] = [
  {
    id: 'google-ads',
    client: 'Confidential Client · Paid Search Research & Conversion QA',
    title: 'Google Ads Research, Campaign Strategy & Lead Tracking',
    summary: 'Reviewed an existing local Google Search campaign, compared South Florida and national search opportunities, and checked what happens after visitors click through to booking.',
    technologies: ['Google Ads', 'Keyword Planner', 'GA4', 'Conversion QA'],
    flow: ['Keyword forecast', 'Ad and landing page', 'Booking event', 'CRM outcome'],
    details: [
      'Compared keyword demand and forecasts across five South Florida service categories and three national offer categories.',
      'Reviewed Auction Insights, impression share, Quality Scores and landing-page destinations.',
      'Documented booking-event discrepancies, GA4 measurement differences and mobile landing-page concerns.',
      'Recommended a conditional national AI receptionist pilot, subject to budget, tracking and owner approval.',
    ],
    statusLabel: 'Status · Research completed, proposal pending',
    statusNote: 'The existing campaign was reviewed. No new campaign was launched or tracking modified during this work.',
    kind: 'research',
    category: 'audit',
    caseStudy: { label: 'Read Google Ads case study', href: links.caseGoogleAds },
  },
  {
    id: 'voice-ai',
    client: 'US Business Consulting · CRM & AI Operations',
    title: 'GHL Onboarding + Voice AI Qualification',
    summary: 'Coordinated lead intake, qualification, consultation booking, onboarding and website/checkout processes within a service-business CRM.',
    technologies: ['GoHighLevel', 'Voice AI', 'Calendars', 'Workflow QA'],
    flow: ['Inquiry', 'AI qualification', 'CRM routing', 'Human handoff'],
    details: [
      'Designed and iterated inbound/outbound Voice AI call paths for qualification, booking and escalation.',
      'Configured and reviewed onboarding stages, lead routing, intake fields, nurture and lifecycle conditions.',
      'Tested service-store checkout behavior and reviewed purchase-trigger notification risks.',
      'Documented QA scenarios for re-entry, duplicate outreach, consent, and stage changes.',
    ],
    statusLabel: 'Project status · Configuration and staged QA',
    statusNote: 'Worked through the CRM, website and Voice AI components in stages. Some lifecycle checks remained open after the initial testing.',
    kind: 'configuration',
    category: 'crm',
  },
  {
    id: 'b2b-email',
    client: 'B2B Services Agency · CRM Campaign Operations',
    title: 'GHL Outbound Email + Nurture Automation',
    summary: 'Supported multi-step prospect outreach and campaign evaluation, focusing on lead segmentation, timely follow-up, booking exits and reliable reporting.',
    technologies: ['GoHighLevel', 'Email Campaigns', 'If/Else', 'Analytics'],
    flow: ['Segment', 'Email sequence', 'Reply/booking check', 'Next action'],
    details: [
      'Configured and reviewed cold-introduction sequences, nurture branches and campaign variations.',
      'Assessed booking, reply, opt-out and stage-change conditions to reduce conflicting follow-up.',
      'Reviewed active campaign send, open, click and reply reporting to identify engagement gaps.',
      'Prepared operational recommendations for pacing, suppression, testing and lead-response handling.',
    ],
    statusLabel: 'Project status · Active campaign support',
    statusNote: 'Reviewed the active campaign data and recommended changes to targeting, pacing and follow-up rules. The work was focused on engagement and deliverability.',
    kind: 'active',
    category: 'crm',
  },
  {
    id: 'social-approval',
    client: 'Florida Service Brand · Social Automation',
    title: 'n8n + GHL Social Content Approval System',
    summary: 'Used n8n to pull content ideas, prepare drafts and send them for review before posts move to GHL Social Planner.',
    technologies: ['n8n', 'GHL Social Planner', 'Meta', 'AI Content'],
    flow: ['Trends & RSS', 'Draft', 'Approval', 'Schedule'],
    details: [
      'Connected research inputs, reusable image assets, and AI-assisted draft generation in n8n.',
      'Added reviewer approval and revision handling before content moves to scheduling.',
      'Used webhook and CRM integration logic with safeguards against repeat topics and duplicate actions.',
      'Tracked draft, approved, scheduled and published/failed states for safer recovery and QA.',
    ],
    statusLabel: 'Project status · Built and tested',
    statusNote: 'Drafts need approval before scheduling. The workflow also records the publishing state so failed steps can be investigated.',
    kind: 'built',
    category: 'automation',
  },
  {
    id: 'real-estate',
    client: 'Real Estate & Condominiums',
    title: 'GHL CRM & Lead Follow-Up System',
    summary: 'Buyer inquiries were coming from Facebook Ads, website forms, and referrals, but follow-up depended heavily on manual tracking. Leads could wait hours for a response, with limited visibility across buyer stages.',
    technologies: ['GoHighLevel', 'Zapier', 'Landing Pages', 'SEO/AEO'],
    flow: ['Lead inquiry', 'GHL routing', 'Follow-up', 'Booking'],
    details: [
      'Multi-stage GoHighLevel pipeline with automatic lead-source tagging and routing',
      'Instant SMS and email follow-up triggered by form submissions and stage changes',
      'Landing pages, contact forms, calendar booking, and inquiry routing',
      'SEO/AEO-ready page structure with service content, FAQs, and search-intent headings',
    ],
    statusLabel: 'CRM lead-handling flow',
    statusNote: 'Forms feed new inquiries into GHL, where source tags, follow-up actions and pipeline stages make the next step easier to track.',
    kind: 'overview',
    category: 'crm',
  },
  {
    id: 'coaching',
    client: 'Business Coaching & Content',
    title: 'Consultation Funnel + AI Content System',
    summary: 'Weekly content production required long writing sessions, while lead magnets, consultation bookings, follow-up, and onboarding were handled through disconnected processes.',
    technologies: ['GHL Funnels', 'AI Prompts', 'WordPress', 'SEO/AEO'],
    flow: ['Content brief', 'AI content', 'CRM nurture', 'Consultation'],
    details: [
      'GoHighLevel consultation funnel, lead-magnet delivery, and automated booking workflow',
      'AI prompt system for articles, FAQs, emails, and client-facing content',
      'WordPress SEO/AEO content structure with publishing SOP and internal-linking plan',
      'CRM segmentation, onboarding automation, and automated lead follow-up',
    ],
    statusLabel: 'Content and booking workflow',
    statusNote: 'Reusable content prompts and a publishing SOP sit alongside the consultation funnel, booking steps and CRM follow-up.',
    kind: 'overview',
    category: 'website',
  },
  {
    id: 'hospitality',
    client: 'Hospitality & Photography',
    title: 'Website + Booking + CRM Automation',
    summary: 'Customer inquiries, quotations, confirmations, scheduling, and booking coordination relied on repetitive manual WhatsApp communication that consumed several hours every day.',
    technologies: ['WordPress', 'GoHighLevel', 'n8n', 'Ops Docs'],
    flow: ['Web inquiry', 'CRM pipeline', 'Reminders', 'Delivery'],
    details: [
      'Conversion-focused website with inquiry forms and package presentation',
      'CRM flow covering inquiry → quote → confirmation → session → delivery',
      'Automated inquiry routing, booking confirmations, reminders, and follow-up',
      'Workflow documentation and SOP for client communication and booking handoff',
    ],
    statusLabel: 'Booking coordination',
    statusNote: 'The booking flow brings inquiry details, confirmations, reminders and status updates into one process instead of relying on separate WhatsApp messages.',
    kind: 'overview',
    category: 'website',
  },
  {
    id: 'credit-repair',
    client: 'Credit Repair & Funding',
    title: 'GoHighLevel + Website Systems Audit',
    summary: 'The engagement began as a straightforward GoHighLevel cleanup. A deeper audit uncovered account-access risk, a broken public booking path, and a 46% missed-call rate.',
    technologies: ['GoHighLevel', 'Account Audit', 'SEO/AEO', 'Systems Analysis'],
    flow: ['Access audit', 'Risk findings', 'Fix priority', 'Roadmap'],
    details: [
      '14-page GoHighLevel review and 8-page SEO/AEO audit, ranked by business risk',
      'Account-access and permissions audit after unauthorized administrator-level access was identified',
      'Root-cause investigation and rebuild of the public booking widget after a recurring 500 error',
      'Phase 1 remediation scope of 66–70 hours tied directly to prioritized findings',
    ],
    statusLabel: 'Business impact',
    statusNote: 'What looked like routine cleanup became a prioritized remediation roadmap covering lead leakage, account security, booking failures, CRM structure, and search visibility.',
    kind: 'audit',
    category: 'audit',
    caseStudy: { label: 'View full case study', href: links.caseSystemsAudit },
  },
  {
    id: 'nonprofit',
    client: 'Nonprofit & Community Organization',
    title: 'AI-Assisted Social Content Automation',
    summary: 'The same content tasks kept coming up: select a topic, prepare a graphic, apply the brand and publish. The workflow was designed to handle those steps consistently.',
    technologies: ['GoHighLevel', 'n8n', 'FastAPI', 'OpenAI'],
    flow: ['Content queue', 'n8n + AI', 'Brand controls', 'Publishing'],
    details: [
      'Google Sheets → n8n → OpenAI → brand overlay → Facebook publishing pipeline',
      '23 custom fields and 11 documented workflows mapped to the operating process',
      'Automated image generation, branding, publishing integration, and repeatable workflow logic',
      'Documentation designed so routine content operations remain editable without a developer',
    ],
    statusLabel: 'Result · From manual process to repeatable system',
    statusNote: 'The content queue, image generation, branding step and Facebook publishing action are connected in one documented workflow.',
    kind: 'built',
    category: 'automation',
    caseStudy: { label: 'View full case study', href: links.caseAutomationBuild },
  },
]
