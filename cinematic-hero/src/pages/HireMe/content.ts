import { site } from '../../content/media'
import type { PageContent } from '../../design-system/types'

/** Copy migrated verbatim from the live hire-me/index.html. */
export const hireMeContent: PageContent = {
  hero: {
    eyebrow: 'For recruiters, hiring managers and technical teams',
    title: 'GoHighLevel CRM,',
    titleAccent: 'AI automation and integrations with a QA-first approach.',
    lede: "I build, troubleshoot and document CRM workflows, AI-assisted processes and cross-platform integrations for service businesses and agencies. I work with GoHighLevel, Zapier, Pabbly, n8n, APIs and Voice AI, choosing the tools that best fit the process and testing the results from a user's perspective.",
    actions: [
      // Resume request: the global click tracker sends resume_request_click for this subject.
      { label: 'Request Resume', href: 'mailto:velonieb@gmail.com?subject=Resume%20Request', variant: 'primary' },
      { label: 'Review Technical Evidence', href: '#proof', variant: 'secondary' },
      { label: 'Discuss a Role', href: 'mailto:velonieb@gmail.com?subject=Interview%20Inquiry%20-%20Velonie%20Baluarte', variant: 'secondary' },
    ],
    note: 'Philippines (UTC+8) · Open to remote freelance, contract and specialist roles · Cross-time-zone coordination',
  },
  blocks: [
    {
      type: 'cards',
      id: 'fit',
      eyebrow: 'Where I add value',
      title: 'Technical execution, not just tool familiarity.',
      intro: 'I am particularly suited to roles that combine hands-on implementation with careful inspection, testing and operational documentation.',
      columns: 3,
      atmos: 'services',
      items: [
        {
          tag: 'CRM delivery',
          icon: 'crm',
          title: 'GHL Systems Specialist',
          body: 'Pipelines, lifecycle stages, custom fields, calendars, forms, routing, follow-up and booking logic, with attention to opt-outs and conflicting automations.',
        },
        {
          tag: 'Cross-platform automation',
          icon: 'automation',
          title: 'Automation & Integration Specialist',
          body: 'Design and troubleshoot workflows across n8n, Zapier, Pabbly, webhooks and REST APIs, with validation, error handling and safeguards against duplicate actions.',
        },
        {
          tag: 'AI operations',
          icon: 'spark',
          title: 'AI Systems & QA Specialist',
          body: 'Voice AI qualification and escalation, deterministic checks around AI output, end-to-end user testing, defect reporting and SOP-driven handover.',
        },
      ],
    },
    {
      type: 'cards',
      id: 'proof',
      eyebrow: 'Selected project evidence',
      title: 'Projects with documented scope and outcomes.',
      intro: 'These cases distinguish completed work, diagnosed issues and unapproved proposals. Figures describe project scope or findings, not invented revenue or conversion gains.',
      columns: 3,
      atmos: 'cases',
      items: [
        {
          tag: 'GHL account + website audit',
          title: 'Systems audit and risk prioritization',
          body: "Reviewed a credit-repair consultancy's account and booking experience. Flagged access concerns, a booking error, messaging registration and attribution issues.",
          meta: '46% missed calls found · 5 issues prioritized',
          href: '/case-study-systems-audit.html',
          linkLabel: 'Read audit case study',
        },
        {
          tag: 'Nonprofit GHL + n8n',
          title: 'CRM and publishing automation',
          body: 'Mapped donor-lifecycle data into GHL and built an n8n content workflow with image generation, branded processing and Facebook publishing.',
          meta: '23 custom fields · 11 workflows · 6 email templates',
          href: '/case-study-automation-build.html',
          linkLabel: 'See architecture and screenshots',
        },
        {
          tag: 'Confidential U.S. client / research and QA',
          title: 'Ads-to-CRM conversion review',
          body: 'Compared search demand, campaign quality and landing-page performance while identifying unresolved booking-event and reporting discrepancies.',
          meta: 'Research completed · Pilot and tracking fixes pending',
          href: '/case-study-google-ads-conversion-qa.html',
          linkLabel: 'Review conversion QA findings',
        },
      ],
    },
    {
      type: 'image',
      atmos: 'cases',
      image: {
        src: site('n8n-canvas-view.webp'),
        alt: 'Redacted n8n workflow canvas from the nonprofit automation build',
        width: 1600,
        height: 752,
        caption: 'Redacted n8n automation screenshot from the published nonprofit case study.',
      },
    },
    {
      type: 'cards',
      id: 'skills',
      eyebrow: 'Core competencies',
      title: 'The systems I work with.',
      columns: 2,
      variant: 'compact',
      atmos: 'stack',
      items: [
        {
          title: 'GoHighLevel and customer journeys',
          list: [
            'Contacts, opportunities, pipelines, custom fields and tags',
            'Forms, calendars, appointment events, onboarding and nurture',
            'Trigger filters, re-entry rules, goals, exits and suppression',
            'Voice AI qualification, routing, escalation and QA',
          ],
        },
        {
          title: 'Automation platforms, AI and APIs',
          list: [
            'n8n, Zapier, Pabbly, native GHL workflows and connected apps',
            'REST APIs, webhooks, authentication and JSON mapping',
            'AI-assisted steps where useful; deterministic logic for routine operations',
            'Idempotency, retries, validation, error handling and logs',
          ],
        },
        {
          title: 'Websites, analytics and conversion',
          list: [
            'HTML, CSS, JavaScript, WordPress and lead capture',
            'SEO/AEO structure, sitemap, canonicals and Search Console',
            'GA4 setup, event QA and lead-to-booking measurement',
            'Google Ads research and landing-page reviews',
          ],
        },
        {
          title: 'Testing and operational ownership',
          list: [
            'Inputs → transformations → outputs → next-node expectations',
            'Permission checks, consent, duplicates and edge-case scenarios',
            'Issue reproduction, prioritized defects and acceptance checks',
            'SOPs, technical handover, change control and rollback planning',
          ],
        },
      ],
    },
    {
      type: 'steps',
      id: 'method',
      eyebrow: 'How I work',
      title: 'Inspect, implement, test, document.',
      layout: 'row',
      atmos: 'process',
      items: [
        { label: '01', title: 'Inspect', body: 'Review the current configuration and business process before proposing changes.' },
        { label: '02', title: 'Map', body: 'Trace triggers, data, decisions, side effects, owners and dependencies.' },
        { label: '03', title: 'Verify', body: 'Test success and failure paths, duplicates, opt-outs and user experience.' },
        { label: '04', title: 'Hand over', body: 'Document configuration, known limitations, results and next actions.' },
      ],
    },
    {
      type: 'steps',
      id: 'career',
      eyebrow: 'Professional background',
      title: 'Engineering discipline applied to digital systems.',
      intro: 'My previous engineering and operations responsibilities taught me to manage dependencies, scope, QA, timelines and client handoffs. I apply the same discipline to CRM automation.',
      layout: 'timeline',
      atmos: 'about',
      items: [
        {
          title: '2024 to present · Freelance CRM & Automation Specialist',
          body: 'GoHighLevel implementation, n8n, Zapier and Pabbly automations, API integrations, Voice AI, website conversion journeys, SEO/AEO, analytics and QA for service businesses and agencies.',
        },
        {
          title: '2019 to 2024 · Project Manager, Inovus Building Solutions',
          body: 'HVAC design, BIM coordination, estimation, scheduling, supplier and subcontractor management, and client delivery.',
        },
        {
          title: '2013 to 2019 · Operations & Maintenance Manager, Pristine Energy Transfer',
          body: 'Technical operations, troubleshooting, preventive maintenance, training, proposals and project execution.',
        },
      ],
    },
    {
      type: 'cta',
      id: 'contact',
      eyebrow: 'Contact and next step',
      title: 'Need someone who can build and test the full workflow?',
      body: 'For interviews and specialist opportunities, send a role description and the systems your team uses. For client projects, use the main portfolio to book a systems call.',
      actions: [
        { label: 'Email About a Role', href: 'mailto:velonieb@gmail.com?subject=Role%20Discussion%20-%20Velonie%20Baluarte', variant: 'primary' },
        { label: 'Request Resume', href: 'mailto:velonieb@gmail.com?subject=Resume%20Request', variant: 'secondary' },
        { label: 'LinkedIn', href: 'https://www.linkedin.com/in/velonie-baluarte/', variant: 'secondary' },
        { label: 'Client Booking', href: '/#book', variant: 'secondary' },
      ],
      // The live page's footer profile links (GitHub, email), kept with the contact block.
      note: '[GitHub](https://github.com/velonieb-droid) · [Email](mailto:velonieb@gmail.com)',
    },
  ],
}
