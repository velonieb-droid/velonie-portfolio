/**
 * Every destination on the site, verified against the live portfolio
 * (index.html, service pages, case studies, tools, hire-me, legal pages).
 *
 * - All pages are now part of this app, so links are root-relative and keep the
 *   live URLs exactly (directory routes end in `/`, `.html` routes keep it).
 * - Homepage anchors keep the original section ids and are written as `/#id`,
 *   so they work from every page (…/#book, …/#projects, …/#how-i-solve-it).
 */
const page = (path: string) => `/${path}`

export const EMAIL = 'velonieb@gmail.com'
const mail = (subject?: string) => `mailto:${EMAIL}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`

/** Section ids preserved from the live homepage. */
export const sectionIds = {
  top: 'top',
  freeTools: 'free-tools',
  howISolveIt: 'how-i-solve-it',
  featuredWork: 'featured-work',
  introVideo: 'intro-video',
  pathways: 'pathways',
  projects: 'projects',
  sampleWorks: 'sample-works',
  works: 'works',
  webStudio: 'web-studio',
  roles: 'roles',
  marketingAnalytics: 'marketing-analytics',
  why: 'why',
  process: 'process',
  packages: 'packages',
  stack: 'stack',
  about: 'about',
  background: 'background',
  faq: 'faq',
  book: 'book',
  contact: 'contact',
} as const

const hash = (id: string) => `/#${id}`

export const links = {
  home: '/',
  top: hash(sectionIds.top),
  bookCall: hash(sectionIds.book),
  work: hash(sectionIds.projects),
  services: hash(sectionIds.roles),
  about: hash(sectionIds.about),
  contact: hash(sectionIds.contact),
  howISolveIt: hash(sectionIds.howISolveIt),

  // Pages (same URLs as the live site)
  freeTools: page('tools/'),
  hireMe: page('hire-me/'),
  ghlSpecialist: page('go-highlevel-automation-specialist/'),
  ghlCrmSetup: page('ghl-crm-setup/'),
  ghlWorkflowAutomation: page('ghl-workflow-automation/'),
  n8nGhlIntegration: page('n8n-go-highlevel-integration/'),
  ghlSystemsAudit: page('ghl-systems-audit/'),
  websiteDevelopment: page('website-development/'),
  caseSystemsAudit: page('case-study-systems-audit.html'),
  caseAutomationBuild: page('case-study-automation-build.html'),
  caseGoogleAds: page('case-study-google-ads-conversion-qa.html'),
  caseGoogleAdsFindings: page('case-study-google-ads-conversion-qa.html#findings'),
  privacyPolicy: page('privacy-policy.html'),
  seoReporting: page('seo-reporting.html'),
  toolSeoMeta: page('tools/seo-meta-generator/'),
  toolFaqSchema: page('tools/faq-schema-generator/'),
  toolPromptBuilder: page('tools/ai-prompt-builder/'),
  toolInvoice: page('tools/invoice-generator/'),
  toolRoi: page('tools/automation-roi-calculator/'),
  toolSms: page('tools/sms-segment-calculator/'),

  // Velonie Web Studio: the website design division's own site (external, plain URL: no utm_ values,
  // which would overwrite the visitor's original acquisition source)
  webStudio: 'https://studio.velonieautomation.com/',
  webStudioWork: 'https://studio.velonieautomation.com/#work',

  // Contact methods (unchanged from the live site)
  emailInquiry: mail('Portfolio Inquiry - Velonie Baluarte'),
  emailCallRequest: mail('Systems Call Request'),
  emailResume: mail('Resume Request'),
  email: mail(),
  whatsapp: 'https://wa.me/639152845260?text=Hi%20Velonie%2C%20I%20found%20your%20portfolio',
  linkedin: 'https://www.linkedin.com/in/velonie-baluarte',

  // Live booking (Cal.com), same event as production
  calLink: 'velonie-baluarte/systems-call',
  calPage: 'https://cal.com/velonie-baluarte/systems-call',
} as const

/** Existing service pages (live site nav "Services" menu). */
export const servicePages = [
  { label: 'Website Development', desc: 'Responsive sites with SEO, AEO and tracking', href: links.websiteDevelopment },
  { label: 'GHL Automation Specialist', desc: 'Complete CRM and automation systems', href: links.ghlSpecialist },
  { label: 'GHL CRM Setup', desc: 'Pipelines, fields, calendars, and routing', href: links.ghlCrmSetup },
  { label: 'GHL Workflow Automation', desc: 'Follow-up, booking, nurture, and handoffs', href: links.ghlWorkflowAutomation },
  { label: 'n8n + GoHighLevel Integration', desc: 'APIs, webhooks, AI, and external tools', href: links.n8nGhlIntegration },
  { label: 'GHL Systems Audit', desc: 'Find gaps, risks, and broken workflows', href: links.ghlSystemsAudit },
] as const

/** Existing case studies (live site nav "Case Studies" menu). */
export const caseStudyPages = [
  { label: 'Systems Audit', desc: 'GHL + Website Audit, Credit Repair Client', href: links.caseSystemsAudit },
  { label: 'Automation Build', desc: 'n8n + GHL, Nonprofit Client', href: links.caseAutomationBuild },
  { label: 'Google Ads & Conversion QA', desc: 'Confidential client, research and strategy', href: links.caseGoogleAds },
] as const

/** True for links that leave the page (open in a new tab, marked as external). */
export const isExternal = (href: string) => /^https?:\/\//.test(href)
