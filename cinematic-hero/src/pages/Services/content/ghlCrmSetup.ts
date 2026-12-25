import { links } from '../../../config/links'
import type { PageContent } from '../../../design-system/types'
import { closingActions, flowNodes, serviceHeroActions, serviceHeroNote } from '../blocks'

/** /ghl-crm-setup/ — copy migrated verbatim from the live page. */
export const ghlCrmSetup: PageContent = {
  hero: {
    eyebrow: 'GoHighLevel CRM Setup',
    title: 'GoHighLevel CRM setup built around how your team handles leads.',
    lede: 'I organize contact fields, pipelines, lead sources, calendars and permissions around the steps your team already follows.',
    actions: serviceHeroActions,
    note: serviceHeroNote,
  },
  blocks: [
    {
      type: 'cards',
      eyebrow: 'Direct answer',
      title: 'What is included in a GoHighLevel CRM setup?',
      intro: [
        'A GHL setup starts with the sales process. Then I map the pipelines, stages, contact fields, tags, forms, calendars, routing rules and permissions. The CRM structure is built first so future workflows have reliable data and clear operating rules.',
        'Already using GHL and not sure the account can be trusted? Start with a [GoHighLevel CRM audit](/ghl-systems-audit/). Larger follow-up, nurture and booking sequences are built on top of this foundation as [GoHighLevel workflow automation](/ghl-workflow-automation/).',
      ],
      atmos: 'page',
      columns: 3,
      items: [
        {
          icon: 'crm',
          title: 'Pipelines & Opportunities',
          body: 'Define practical stages, ownership, movement rules, lost reasons, and reporting logic around how your team actually sells.',
        },
        {
          icon: 'user',
          title: 'Contacts & Data Structure',
          body: 'Create purposeful custom fields, tags, source tracking, naming conventions, deduplication rules, and clean record standards.',
        },
        {
          icon: 'booking',
          title: 'Calendars, Forms & Access',
          body: 'Configure booking paths, intake forms, notifications, users, roles, permissions, and connections required for daily operations.',
        },
      ],
    },
    {
      type: 'flow',
      eyebrow: 'Workflow',
      title: 'From new inquiry to a controlled sales handoff.',
      atmos: 'lab',
      label: 'From new inquiry to a controlled sales handoff',
      nodes: flowNodes([
        'Lead Source',
        'Contact Record',
        'Qualification',
        'Assigned Owner',
        'Opportunity Stage',
        'Follow-Up',
        'Booking or Handoff',
      ]),
    },
    {
      type: 'cards',
      eyebrow: 'What I deliver',
      title: 'What you get: a documented CRM foundation your team can use.',
      atmos: 'services',
      columns: 3,
      items: [
        {
          icon: 'layers',
          title: 'Account Architecture',
          body: 'Pipelines, stages, fields, tags, source tracking, users, permissions, calendars, and core settings mapped together.',
        },
        {
          icon: 'shield',
          title: 'Lead-Handling Rules',
          body: 'Clear definitions for entry, ownership, qualification, stage movement, booking, follow-up, opt-out, and closure.',
        },
        {
          icon: 'document',
          title: 'Testing & Documentation',
          body: 'Scenario testing, configuration notes, naming standards, operating guidance, and a clean handover for future maintenance.',
        },
      ],
    },
    {
      type: 'steps',
      eyebrow: 'Process',
      title: 'CRM setup process: map, configure, validate.',
      atmos: 'process',
      layout: 'row',
      items: [
        {
          label: '1',
          title: 'Map',
          body: 'Document lead sources, sales stages, team roles, required data, bookings, exceptions, and reporting needs.',
        },
        {
          label: '2',
          title: 'Configure',
          body: 'Build the account structure in the correct order, keeping fields, tags, pipelines, calendars, and permissions consistent.',
        },
        {
          label: '3',
          title: 'Validate',
          body: 'Test realistic lead scenarios, correct gaps, and document how the CRM should be operated and extended.',
        },
      ],
    },
    {
      type: 'links',
      eyebrow: 'Related services',
      title: 'Related GoHighLevel services.',
      atmos: 'services',
      items: [
        { label: 'Hire a GoHighLevel automation specialist', href: links.ghlSpecialist },
        { label: 'GoHighLevel CRM audit and cleanup plan', href: links.ghlSystemsAudit },
        { label: 'n8n + GoHighLevel integration', href: links.n8nGhlIntegration },
        { label: 'GoHighLevel workflow automation', href: links.ghlWorkflowAutomation },
        { label: 'Free tool: Automation ROI Calculator', href: links.toolRoi },
      ],
    },
    {
      type: 'faq',
      eyebrow: 'FAQ',
      title: 'GoHighLevel CRM setup questions.',
      atmos: 'faq',
      items: [
        {
          q: 'What should be set up first in GoHighLevel?',
          a: 'Start with the sales process, pipeline stages, contact data, ownership rules, and lead sources. Workflows should be added after the CRM structure and operating rules are clear.',
        },
        {
          q: 'Can you organize an existing messy GHL account?',
          a: 'Yes. An existing account can be audited, cleaned, renamed, consolidated, and documented before new automation is added.',
        },
        {
          q: 'Do you configure calendars and forms?',
          a: 'Yes. Calendars, forms, intake fields, booking notifications, assignment rules, and related pipeline actions can be included in the CRM setup.',
        },
        {
          q: 'Can you set up users and permissions?',
          a: 'Yes. User roles and access can be reviewed and configured around actual responsibilities, with unnecessary administrator access reduced.',
        },
        {
          q: 'Will the setup include automation?',
          a: 'Core routing and operational automation can be included. Larger nurture, booking, and multi-branch workflows are scoped under GHL workflow automation.',
        },
      ],
    },
    {
      type: 'cta',
      eyebrow: 'Next step',
      title: 'Need to organize your GHL account before adding more workflows?',
      body: 'Book a 20-minute systems call. I’ll map your lead journey and identify the CRM structure that should be built first.',
      actions: closingActions('mailto:velonieb@gmail.com?subject=GoHighLevel%20CRM%20Setup%20Inquiry'),
    },
  ],
}
