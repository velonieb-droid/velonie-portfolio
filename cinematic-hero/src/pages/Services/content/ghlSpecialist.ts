import { links } from '../../../config/links'
import { site } from '../../../content/media'
import type { PageContent } from '../../../design-system/types'
import { closingActions, flowNodes, proofBlock, serviceHeroActions, serviceHeroNote } from '../blocks'

/** /go-highlevel-automation-specialist/ — copy migrated verbatim from the live page. */
export const ghlSpecialist: PageContent = {
  hero: {
    eyebrow: 'GoHighLevel CRM & Automation Specialist',
    title: 'Hire a remote GoHighLevel automation specialist for your service business.',
    lede: 'I set up GHL pipelines, forms, calendars, follow-up workflows and integrations. I also review existing accounts when routing, booking or notifications are not behaving as expected.',
    actions: serviceHeroActions,
    note: serviceHeroNote,
    media: {
      video: {
        src: site('velonie-ghl-explainer-72s-web.mp4'),
        type: 'video/mp4',
        poster: site('velonie-ghl-video-poster.webp'),
        posterWidth: 450,
        posterHeight: 800,
        label: 'GoHighLevel automation specialist explainer video, 72 seconds',
        aspect: '9/16',
        analytics: { title: 'ghl_specialist_explainer', context: 'service_page' },
      },
    },
  },
  blocks: [
    {
      type: 'cards',
      eyebrow: 'Direct answer',
      title: 'What does a GoHighLevel automation specialist do?',
      intro: [
        'A GHL automation specialist works out where leads enter, how they should be assigned and when follow-up should stop. The work can include pipelines, forms, calendars, workflow branches, integrations and testing.',
        'Each part is also available as a focused project: [CRM setup](/ghl-crm-setup/), [workflow automation](/ghl-workflow-automation/), or a [CRM audit and cleanup plan](/ghl-systems-audit/) for an existing account.',
      ],
      atmos: 'page',
      columns: 3,
      items: [
        {
          icon: 'crm',
          title: 'CRM Structure',
          body: 'Pipelines, opportunity stages, tags, custom fields, lead-source tracking, and routing logic built around your actual sales process.',
        },
        {
          icon: 'sms',
          title: 'Lead Follow-Up',
          body: 'SMS, email, reminders, tasks, and internal notifications triggered automatically from forms, calls, appointments, and stage changes.',
        },
        {
          icon: 'link',
          title: 'Integrations',
          body: 'n8n, Zapier, Pabbly, webhooks, APIs, spreadsheets, AI tools, and external systems connected when GHL alone is not enough.',
        },
      ],
    },
    {
      type: 'flow',
      eyebrow: 'Typical workflow',
      title: 'From inquiry to booked call.',
      atmos: 'lab',
      label: 'From inquiry to booked call',
      nodes: flowNodes([
        'Lead Source',
        'GoHighLevel Contact',
        'Qualification',
        'Automated SMS/Email',
        'Calendar Booking',
        'Pipeline Update',
        'Internal Handoff',
      ]),
    },
    {
      type: 'cards',
      eyebrow: 'What I build',
      title: 'What you get: configured and tested in your GoHighLevel account.',
      atmos: 'services',
      columns: 3,
      items: [
        {
          icon: 'user',
          title: 'Lead Capture & Routing',
          body: 'Forms, funnels, source tracking, contact creation, assignment rules, qualification, and pipeline entry.',
        },
        {
          icon: 'booking',
          title: 'Booking Automation',
          body: 'Calendars, confirmations, reminders, rescheduling logic, no-show follow-up, and appointment-stage updates.',
        },
        {
          icon: 'chat',
          title: 'Sales Follow-Up',
          body: 'Short-term and long-term nurture, missed-call text back, stage-based messaging, tasks, and escalation logic.',
        },
        {
          icon: 'briefcase',
          title: 'Client Onboarding',
          body: 'Intake, contracts, payment triggers, welcome sequences, task creation, file requests, and handover steps.',
        },
        {
          icon: 'spark',
          title: 'AI Automation & API Integrations',
          body: 'Connect GHL with n8n, Zapier, Pabbly, webhooks and APIs when the workflow needs external data, AI processing, custom services or other business systems.',
        },
        {
          icon: 'audit',
          title: 'Audit & Repair',
          body: 'Review existing accounts for broken triggers, duplicated automations, missed leads, permissions issues, and unreliable booking flows.',
        },
      ],
    },
    proofBlock({
      eyebrow: 'Proof',
      title: 'Examples from real project work.',
      items: [
        { value: 'CRM', label: 'Lead capture, source tags and follow-up actions configured as one GHL flow.' },
        { value: '46%', label: 'Missed-call rate uncovered during a GoHighLevel systems audit, alongside booking and access issues.' },
        { value: 'Booking', label: 'Booking confirmations, reminders and CRM status updates connected in one process.' },
      ],
      actions: [
        { label: 'Read Systems Audit Case Study', href: links.caseSystemsAudit, variant: 'secondary' },
        { label: 'Read Automation Build Case Study', href: links.caseAutomationBuild, variant: 'secondary' },
      ],
    }),
    {
      type: 'steps',
      eyebrow: 'Process',
      title: 'How a GoHighLevel project runs: discover, build, test and document.',
      atmos: 'process',
      layout: 'row',
      items: [
        {
          label: '1',
          title: 'Discover',
          body: 'Map lead sources, sales stages, handoffs, exceptions, and current pain points before opening the workflow builder.',
        },
        {
          label: '2',
          title: 'Build',
          body: 'Create the CRM structure first, then automations, calendars, forms, integrations, and supporting logic.',
        },
        {
          label: '3',
          title: 'Test & Document',
          body: 'Test triggers and branches against real scenarios, then deliver SOPs and handover notes so your team understands the system.',
        },
      ],
    },
    {
      type: 'prose',
      eyebrow: 'Remote projects',
      title: 'Remote GoHighLevel automation for US-based businesses.',
      atmos: 'page',
      body: [
        'Philippines-based, available for remote projects with US-based businesses. Each project starts with a review of the current setup. The CRM, workflows and integrations are then built and tested in your GoHighLevel account and handed over with documentation. Calls are scheduled around your calendar; the working time zone is GMT+8.',
      ],
    },
    {
      type: 'links',
      eyebrow: 'Related services',
      title: 'Related GoHighLevel services.',
      atmos: 'services',
      items: [
        { label: 'GoHighLevel CRM setup', href: links.ghlCrmSetup },
        { label: 'GoHighLevel workflow automation', href: links.ghlWorkflowAutomation },
        { label: 'n8n + GoHighLevel integration', href: links.n8nGhlIntegration },
        { label: 'GoHighLevel CRM audit and cleanup plan', href: links.ghlSystemsAudit },
        { label: 'Free tool: Invoice Generator', href: links.toolInvoice },
      ],
    },
    {
      type: 'faq',
      eyebrow: 'FAQ',
      title: 'GoHighLevel automation questions.',
      atmos: 'faq',
      items: [
        {
          q: 'Can GoHighLevel automate lead follow-up?',
          a: 'Yes. GHL can automatically send SMS and email, create tasks, move opportunities, notify team members, and trigger different paths based on forms, calls, appointments, tags, and pipeline stages.',
        },
        {
          q: 'Should I fix or rebuild my current GHL account?',
          a: 'Audit it first. If the current workflow logic is understandable and reliable, repairing is usually faster and less disruptive. Rebuilding is better when duplicated automations, broken triggers, inconsistent naming, or hidden dependencies make the account difficult to trust.',
        },
        {
          q: 'Can GoHighLevel work with n8n?',
          a: 'Yes. n8n can extend GoHighLevel through APIs, HTTP requests, and webhooks. This is useful for AI workflows, complex data transformation, spreadsheets, databases, custom applications, and integrations that are not available natively.',
        },
        {
          q: 'What should be included in a professional GHL setup?',
          a: 'A strong setup includes requirements mapping, pipeline design, fields and tags, lead routing, follow-up automation, booking logic, forms, integrations, testing, documentation, and handover.',
        },
        {
          q: 'Do you work only with new GHL accounts?',
          a: 'No. I work with both new builds and existing accounts that need auditing, cleanup, workflow repair, or better documentation.',
        },
      ],
    },
    {
      type: 'cta',
      eyebrow: 'Next step',
      title: 'Need help with your existing GHL setup or a new build?',
      body: 'Book a 20-minute systems call. I’ll review how leads currently move through your business and give you a written next-step plan whether or not we work together.',
      actions: closingActions('mailto:velonieb@gmail.com?subject=GoHighLevel%20Automation%20Inquiry'),
    },
  ],
}
