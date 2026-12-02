import { links } from '../../../config/links'
import type { PageContent } from '../../../design-system/types'
import { closingActions, flowNodes, proofBlock, serviceHeroActions, serviceHeroNote } from '../blocks'

/** /ghl-systems-audit/ — copy migrated verbatim from the live page. */
export const ghlSystemsAudit: PageContent = {
  hero: {
    eyebrow: 'GoHighLevel Systems Audit',
    title: 'Find out why your GHL follow-up or booking flow is not working as expected.',
    lede: 'I review GHL pipelines, workflow triggers, calendars, forms, user access, integrations and lead handoffs. The result is a list of findings with recommended fixes in priority order.',
    actions: serviceHeroActions,
    note: serviceHeroNote,
  },
  blocks: [
    {
      type: 'cards',
      eyebrow: 'Direct answer',
      title: 'What is included in a GoHighLevel systems audit?',
      intro: 'A GoHighLevel systems audit is a structured review of how leads enter, move through, and exit your CRM. It checks configuration, automation logic, booking paths, access controls, integrations, failure points, and maintainability, then separates urgent fixes from longer-term improvements.',
      atmos: 'page',
      columns: 3,
      items: [
        {
          icon: 'user',
          title: 'Lead Journey Review',
          body: 'Trace forms, calls, calendars, opportunities, routing, follow-up, and handoffs to find where leads stall or disappear.',
        },
        {
          icon: 'automation',
          title: 'Workflow & Data Review',
          body: 'Inspect triggers, branches, waits, tags, fields, duplication, naming, reporting, and dependencies across the account.',
        },
        {
          icon: 'shield',
          title: 'Access & Risk Review',
          body: 'Check users, roles, administrator access, connected tools, broken public paths, and undocumented operational risks.',
        },
      ],
    },
    {
      type: 'flow',
      eyebrow: 'Workflow',
      title: 'From account review to an actionable repair plan.',
      atmos: 'lab',
      label: 'From account review to an actionable repair plan',
      nodes: flowNodes([
        'Discovery',
        'Account Inventory',
        'Lead-Journey Testing',
        'Workflow & Permission Review',
        'Findings by Priority',
        'Phased Remediation Plan',
      ]),
    },
    proofBlock({
      eyebrow: 'Proof',
      title: 'Issues found during a client audit.',
      items: [
        { value: '46%', label: 'Missed-call rate uncovered while reviewing lead handling and follow-up performance.' },
        { value: '1', label: 'Broken public booking path found during end-to-end conversion testing.' },
        { value: '66–70 hrs', label: 'Estimated phased remediation scope after findings were documented and prioritized.' },
      ],
      actions: [
        { label: 'Read the Systems Audit Case Study', href: links.caseSystemsAudit, variant: 'secondary' },
        { label: 'Explore GHL Automation Services', href: links.ghlSpecialist, variant: 'secondary' },
      ],
    }),
    {
      type: 'steps',
      eyebrow: 'Process',
      title: 'How I conduct the audit.',
      atmos: 'process',
      layout: 'row',
      items: [
        {
          label: '1',
          title: 'Map',
          body: 'Document the current sales process, lead sources, account structure, expected outcomes, and known pain points.',
        },
        {
          label: '2',
          title: 'Test',
          body: 'Review configuration and run realistic scenarios through workflows, calendars, forms, pipelines, and integrations.',
        },
        {
          label: '3',
          title: 'Prioritize',
          body: 'Deliver clear findings, evidence, risk levels, recommended fixes, and a phased implementation estimate.',
        },
      ],
    },
    {
      type: 'links',
      eyebrow: 'Related services',
      title: 'Build the right part of your GHL system.',
      atmos: 'services',
      items: [
        { label: 'GHL Automation Specialist', href: links.ghlSpecialist },
        { label: 'GHL CRM Setup', href: links.ghlCrmSetup },
        { label: 'GHL Workflow Automation', href: links.ghlWorkflowAutomation },
        { label: 'n8n + GHL Integration', href: links.n8nGhlIntegration },
        { label: 'Free tool: Automation ROI Calculator', href: links.toolRoi },
      ],
    },
    {
      type: 'faq',
      eyebrow: 'FAQ',
      title: 'GoHighLevel audit questions.',
      atmos: 'faq',
      items: [
        {
          q: 'Why audit GoHighLevel before rebuilding it?',
          a: 'An audit shows what can be safely repaired, what should be rebuilt, and which issues are urgent. This avoids replacing working components or carrying hidden problems into a new build.',
        },
        {
          q: 'What problems can a GHL audit find?',
          a: 'It can uncover broken triggers, duplicate automations, missed-call and follow-up gaps, stalled opportunities, booking failures, poor data structure, excessive permissions, unreliable integrations, and missing documentation.',
        },
        {
          q: 'Do I receive a written report?',
          a: 'Yes. Findings are organized by impact and priority, with recommended actions and a phased remediation plan your team can review and implement.',
        },
        {
          q: 'Can you implement the fixes after the audit?',
          a: 'Yes. Audit findings can be converted into a scoped repair or rebuild project, including testing, documentation, and handover.',
        },
        {
          q: 'Is the audit only for large accounts?',
          a: 'No. It is useful whenever an existing account is difficult to trust, maintain, explain, or scale, even if it has only a few workflows.',
        },
      ],
    },
    {
      type: 'cta',
      eyebrow: 'Next step',
      title: 'Not sure which part of your GHL setup needs attention?',
      body: 'Book a 20-minute systems call. I’ll help identify the best audit scope and explain what evidence should be reviewed first.',
      actions: closingActions('mailto:velonieb@gmail.com?subject=GoHighLevel%20Systems%20Audit%20Inquiry'),
    },
  ],
}
