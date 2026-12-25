import { media } from '../../../content/media'
import { relatedCaseStudiesBlock } from '../../../design-system/templates'
import type { PageContent } from '../../../design-system/types'

/** Copy migrated verbatim from the live case-study-systems-audit.html. */
export const PATH = '/case-study-systems-audit.html'

const video = media.cases.audit

const proposed = { label: 'Proposed work', tone: 'proposed' } as const

export const systemsAuditContent: PageContent = {
  hero: {
    eyebrow: 'Case Study',
    status: { label: 'GHL + Website Systems Audit', tone: 'audit' },
    title: 'A CRM cleanup request led to findings in',
    titleAccent: 'account access, booking and lead-source tracking.',
    lede: 'I reviewed the GHL account and public website for a credit repair and funding consultancy. The audit covered user access, SMS registration, booking, lead handling and reporting.',
    meta: [
      { label: 'Industry', value: 'Credit repair & funding consultancy' },
      { label: 'Engagement', value: 'GHL account audit + website audit' },
      { label: 'Role', value: 'Auditor, GHL specialist' },
      { label: 'Duration', value: 'Audit phase, single engagement' },
    ],
    note: '30-second walkthrough of this audit',
    media: {
      video: {
        src: video.src,
        type: video.type,
        poster: video.poster.src,
        posterWidth: video.poster.width,
        posterHeight: video.poster.height,
        label: '30-second walkthrough of this audit: five findings ranked by risk, the method and what the audit produced',
        aspect: '9/16',
      },
    },
  },
  blocks: [
    {
      type: 'findings',
      eyebrow: 'Findings and proposed fixes',
      title: 'Five issues, ordered by operational risk',
      intro: 'I recorded each finding, why it mattered and the proposed work to address it. Urgent access and booking risks came before reporting improvements.',
      atmos: 'cases',
      items: [
        {
          severity: 'Critical',
          title: 'Unidentified administrator with account access',
          finding: 'An administrator-level user appeared in the account without a documented owner. The client could not confirm who added the user or why the access was needed.',
          status: proposed,
          fixTitle: 'Access audit + role re-provisioning',
          fix: 'Review user permissions, revoke access the client cannot authorize and document the owner of each remaining account role.',
        },
        {
          severity: 'High',
          title: 'Booking widget returning a 500 error',
          finding: 'The public booking widget returned a 500 error for some visitors, preventing them from completing a booking through the page.',
          status: proposed,
          fixTitle: 'Investigate and repair the booking embed',
          fix: 'Reproduce the error, inspect embed and calendar settings, repair the booking path and test it from the public page.',
        },
        {
          severity: 'High',
          title: '46% of inbound calls went unanswered',
          finding: 'Call records showed a 46% missed-call rate. I also found gaps in text-back and follow-up handling, creating a risk of lost inquiries.',
          status: proposed,
          fixTitle: 'Missed-call text-back + routing rebuild',
          fix: 'Configure missed-call text-back where consent and messaging rules allow, review call routing and test the follow-up sequence.',
        },
        {
          severity: 'Medium',
          title: 'A2P 10DLC status: Rejected',
          finding: 'A2P 10DLC registration was rejected. I flagged the SMS-dependent workflows for review because delivery could be affected until registration was resolved.',
          status: proposed,
          fixTitle: 'A2P review and fallback options',
          fix: 'Review the rejected registration, prepare corrections for resubmission and define compliant alternatives while SMS approval is pending.',
        },
        {
          severity: 'Medium',
          title: 'Zero marketing attribution',
          finding: 'The CRM did not consistently record lead sources, making it difficult to connect inquiries with the relevant campaign, page or referral.',
          status: proposed,
          fixTitle: 'UTM + source tracking implementation',
          fix: 'Define source fields and UTM capture rules, then test how the information reaches CRM contact and opportunity reports.',
        },
      ],
    },
    {
      type: 'steps',
      eyebrow: 'Method',
      title: 'How the audit was run',
      layout: 'row',
      atmos: 'process',
      items: [
        {
          label: '01',
          title: 'GHL account review',
          body: 'Reviewed the pipelines, workflows, user access, messaging compliance and automation behavior against the client’s lead process.',
        },
        {
          label: '02',
          title: 'Website audit, cross-referenced',
          body: 'Reviewed the website separately, then compared the booking error with the CRM lead and call records to determine its priority.',
        },
        {
          label: '03',
          title: 'Severity-ranked reporting',
          body: 'Findings ordered by business risk, not by where they sit in the platform, so the client knows what breaks first if left alone.',
        },
      ],
    },
    {
      type: 'stats',
      eyebrow: 'Scope proof',
      title: 'What the audit produced',
      atmos: 'cases',
      items: [
        { value: '8', label: 'Page SEO / AEO report' },
        { value: '14', label: 'Page GHL account review' },
        { value: '5', label: 'Findings, severity-ranked with fixes' },
        { value: '66–70', label: 'Hour Phase 1 estimate, scoped from findings' },
      ],
    },
    {
      type: 'prose',
      eyebrow: 'My role',
      title: 'Audit, not just build',
      atmos: 'about',
      body: [],
      list: [
        '**Diagnosed** the account and site independently, then cross-referenced findings before writing anything up.',
        '**Documented** every finding in a client-facing GHL account review and a separate SEO/AEO report.',
        '**Scoped** Phase 1 remediation as an hours-based estimate tied directly to the findings, not a flat retainer guess.',
        "**Left a system behind:** updated GHL SOPs so the access and process gaps don't reopen after handoff.",
      ],
    },
    {
      type: 'cta',
      eyebrow: 'Open for work',
      title: 'Need a second look at your GHL account?',
      body: [
        'An audit can help separate urgent issues from improvements that can wait. I document what is wrong before recommending a rebuild.',
        'See what a [GoHighLevel CRM audit and cleanup plan](/ghl-systems-audit/) covers, or [hire a GoHighLevel automation specialist](/go-highlevel-automation-specialist/) for the repair work.',
      ],
      actions: [
        { label: 'Email Me', href: 'mailto:velonieb@gmail.com?subject=Portfolio%20Inquiry', variant: 'primary' },
        { label: 'Next case study: Automation Build', href: '/case-study-automation-build.html', variant: 'secondary' },
        { label: 'View more work', href: '/', variant: 'secondary' },
      ],
    },
    relatedCaseStudiesBlock(PATH),
  ],
}
