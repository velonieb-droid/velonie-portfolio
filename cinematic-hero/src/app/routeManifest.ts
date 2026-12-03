/**
 * Every public URL of velonieautomation.com, with its exact output file.
 * Data only (no imports), so vite.config.ts and the build scripts can read it.
 *
 * Paths are the live URLs, unchanged: directory routes keep their trailing
 * slash, `.html` routes keep their extension. `file` is where the static build
 * writes the prerendered HTML, so GitHub Pages serves the same URL as today.
 * See docs/URL-PRESERVATION-MAP.md.
 */
export type RouteKind = 'home' | 'service' | 'case-study' | 'hire-me' | 'tools' | 'tool' | 'app' | 'legal'

/** How strongly the shared background is allowed to perform on this page. */
export type BackgroundProfile = 'home' | 'content' | 'utility'

export interface RouteInfo {
  /** Key into src/seo/legacyHead.json (the original page's head metadata) or, for new pages, src/seo/pageHead.json. */
  id: string
  path: string
  file: string
  kind: RouteKind
  background: BackgroundProfile
  /** Breadcrumb label (also used in navigation and QA reports). */
  label: string
  /** The page module (routes.ts lazy-loads it; the build preloads its JS and CSS). */
  module: string
}

export const ROUTE_MANIFEST: RouteInfo[] = [
  { id: 'home', path: '/', file: 'index.html', kind: 'home', background: 'home', label: 'Home', module: 'src/pages/Home/HomePage.tsx' },
  { id: 'hireMe', path: '/hire-me/', file: 'hire-me/index.html', kind: 'hire-me', background: 'content', label: 'Hire Me', module: 'src/pages/HireMe/HireMePage.tsx' },
  { id: 'ghlSpecialist', path: '/go-highlevel-automation-specialist/', file: 'go-highlevel-automation-specialist/index.html', kind: 'service', background: 'content', label: 'GoHighLevel Automation Specialist', module: 'src/pages/Services/pages/GhlSpecialistPage.tsx' },
  { id: 'ghlCrmSetup', path: '/ghl-crm-setup/', file: 'ghl-crm-setup/index.html', kind: 'service', background: 'content', label: 'GHL CRM Setup', module: 'src/pages/Services/pages/GhlCrmSetupPage.tsx' },
  { id: 'ghlWorkflowAutomation', path: '/ghl-workflow-automation/', file: 'ghl-workflow-automation/index.html', kind: 'service', background: 'content', label: 'GHL Workflow Automation', module: 'src/pages/Services/pages/GhlWorkflowAutomationPage.tsx' },
  { id: 'n8nGhlIntegration', path: '/n8n-go-highlevel-integration/', file: 'n8n-go-highlevel-integration/index.html', kind: 'service', background: 'content', label: 'n8n + GoHighLevel Integration', module: 'src/pages/Services/pages/N8nGhlIntegrationPage.tsx' },
  { id: 'ghlSystemsAudit', path: '/ghl-systems-audit/', file: 'ghl-systems-audit/index.html', kind: 'service', background: 'content', label: 'GHL Systems Audit', module: 'src/pages/Services/pages/GhlSystemsAuditPage.tsx' },
  // New page (no original HTML): its head metadata lives in src/seo/pageHead.json.
  { id: 'websiteDevelopment', path: '/website-development/', file: 'website-development/index.html', kind: 'service', background: 'content', label: 'Website Development', module: 'src/pages/WebsiteDevelopment/WebsiteDevelopmentPage.tsx' },
  { id: 'caseSystemsAudit', path: '/case-study-systems-audit.html', file: 'case-study-systems-audit.html', kind: 'case-study', background: 'content', label: 'Systems Audit Case Study', module: 'src/pages/CaseStudies/pages/SystemsAuditCasePage.tsx' },
  { id: 'caseAutomationBuild', path: '/case-study-automation-build.html', file: 'case-study-automation-build.html', kind: 'case-study', background: 'content', label: 'Automation Build Case Study', module: 'src/pages/CaseStudies/pages/AutomationBuildCasePage.tsx' },
  { id: 'caseGoogleAds', path: '/case-study-google-ads-conversion-qa.html', file: 'case-study-google-ads-conversion-qa.html', kind: 'case-study', background: 'content', label: 'Google Ads & Conversion QA Case Study', module: 'src/pages/CaseStudies/pages/GoogleAdsCasePage.tsx' },
  { id: 'tools', path: '/tools/', file: 'tools/index.html', kind: 'tools', background: 'content', label: 'Free Tools', module: 'src/pages/Tools/ToolsIndexPage.tsx' },
  { id: 'toolSeoMeta', path: '/tools/seo-meta-generator/', file: 'tools/seo-meta-generator/index.html', kind: 'tool', background: 'utility', label: 'SEO Meta Tag Generator', module: 'src/pages/Tools/pages/SeoMetaGeneratorPage.tsx' },
  { id: 'toolFaqSchema', path: '/tools/faq-schema-generator/', file: 'tools/faq-schema-generator/index.html', kind: 'tool', background: 'utility', label: 'FAQ Schema Generator', module: 'src/pages/Tools/pages/FaqSchemaGeneratorPage.tsx' },
  { id: 'toolPromptBuilder', path: '/tools/ai-prompt-builder/', file: 'tools/ai-prompt-builder/index.html', kind: 'tool', background: 'utility', label: 'AI Prompt Builder', module: 'src/pages/Tools/pages/AiPromptBuilderPage.tsx' },
  { id: 'toolInvoice', path: '/tools/invoice-generator/', file: 'tools/invoice-generator/index.html', kind: 'tool', background: 'utility', label: 'Invoice Generator', module: 'src/pages/Tools/pages/InvoiceGeneratorPage.tsx' },
  { id: 'toolRoi', path: '/tools/automation-roi-calculator/', file: 'tools/automation-roi-calculator/index.html', kind: 'tool', background: 'utility', label: 'Automation ROI Calculator', module: 'src/pages/Tools/pages/AutomationRoiCalculatorPage.tsx' },
  { id: 'toolSms', path: '/tools/sms-segment-calculator/', file: 'tools/sms-segment-calculator/index.html', kind: 'tool', background: 'utility', label: 'SMS Segment Calculator', module: 'src/pages/Tools/pages/SmsSegmentCalculatorPage.tsx' },
  { id: 'seoReporting', path: '/seo-reporting.html', file: 'seo-reporting.html', kind: 'app', background: 'content', label: 'Velonie Weekly SEO Report', module: 'src/pages/Legal/SeoReportingPage.tsx' },
  { id: 'privacyPolicy', path: '/privacy-policy.html', file: 'privacy-policy.html', kind: 'legal', background: 'utility', label: 'Privacy Policy', module: 'src/pages/Legal/PrivacyPolicyPage.tsx' },
]

/**
 * URLs that exist on the live site but are not React pages. The build copies
 * the original files byte-for-byte so the URLs keep behaving exactly as today.
 */
export const PASSTHROUGH_FILES = [
  // Legacy redirect → /n8n-go-highlevel-integration/ (noindex, meta refresh + JS redirect).
  { path: '/n8n-gohighlevel-integration/', file: 'n8n-gohighlevel-integration/index.html', reason: 'legacy redirect' },
  // Older homepage drafts: noindex, canonical → /. Kept unchanged pending the owner's decision.
  { path: '/indexnew.html', file: 'indexnew.html', reason: 'legacy draft (noindex)' },
  { path: '/profile-card-v2.html', file: 'profile-card-v2.html', reason: 'legacy draft (noindex)' },
  { path: '/assets/index.html', file: 'assets/index.html', reason: 'legacy draft (noindex)' },
] as const

/** Normalizes a pathname to its route path (handles a missing slash and `index.html`). */
export function normalizePath(pathname: string): string {
  let p = pathname || '/'
  if (p.endsWith('/index.html')) p = p.slice(0, -'index.html'.length)
  if (p === '/index.html') return '/'
  if (!p.endsWith('/') && !p.endsWith('.html')) p += '/'
  return p
}
