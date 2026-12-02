import { links } from '../../../config/links'
import type { PageContent } from '../../../design-system/types'
import { closingActions, flowNodes, proofBlock, serviceHeroActions, serviceHeroNote } from '../blocks'

/** /n8n-go-highlevel-integration/ — copy migrated verbatim from the live page. */
export const n8nGhlIntegration: PageContent = {
  hero: {
    eyebrow: 'n8n + GoHighLevel Integration',
    title: 'Connect GoHighLevel with n8n, APIs and external tools.',
    lede: 'I use n8n for the parts of a workflow that involve external data, API calls, AI processing or more detailed validation. GHL remains the place to track the lead or opportunity when that makes sense.',
    actions: serviceHeroActions,
    note: serviceHeroNote,
  },
  blocks: [
    {
      type: 'cards',
      eyebrow: 'Direct answer',
      title: 'How does n8n integrate with GoHighLevel?',
      intro: 'n8n connects with GoHighLevel through webhooks, API requests, and authenticated app actions. It can receive CRM events, transform or enrich data, call AI and external services, then write results back to contacts, opportunities, custom fields, conversations, or connected systems.',
      atmos: 'page',
      columns: 3,
      items: [
        {
          icon: 'link',
          title: 'CRM Events & Webhooks',
          body: 'Start workflows from forms, calls, appointments, tags, opportunity stages, or other GHL events and route them to outside systems.',
        },
        {
          icon: 'spark',
          title: 'Data & AI Processing',
          body: 'Clean, validate, classify, summarize, generate, or enrich data before returning controlled outputs to GoHighLevel.',
        },
        {
          icon: 'shield',
          title: 'Reliable Operations',
          body: 'Add validation, deduplication, approval gates, error handling, logging, and documentation so integrations remain maintainable.',
        },
      ],
    },
    {
      type: 'flow',
      eyebrow: 'Workflow',
      title: 'A practical multi-system automation.',
      atmos: 'lab',
      label: 'A practical multi-system automation',
      nodes: flowNodes([
        'GoHighLevel Event',
        'Webhook',
        'n8n Validation',
        'API / AI / Data Processing',
        'GoHighLevel Update',
        'Notification or Handoff',
      ]),
    },
    proofBlock({
      eyebrow: 'Proof',
      title: 'Built around real operational workflows.',
      items: [
        { value: 'GHL', label: 'Lead events connected to routing and follow-up actions in the CRM.' },
        { value: 'n8n', label: 'Webhook validation, API requests and CRM updates coordinated between tools.' },
        { value: '5 steps', label: 'Google Sheets → n8n → OpenAI → Brand Overlay → Facebook content workflow built and tested.' },
      ],
      actions: [
        { label: 'Read the Automation Build Case Study', href: links.caseAutomationBuild, variant: 'secondary' },
        { label: 'Explore GHL Automation Services', href: links.ghlSpecialist, variant: 'secondary' },
      ],
    }),
    {
      type: 'steps',
      eyebrow: 'Process',
      title: 'How I build the integration.',
      atmos: 'process',
      layout: 'row',
      items: [
        {
          label: '1',
          title: 'Define',
          body: 'Map the trigger, source of truth, required data, expected output, exceptions, ownership, and success criteria.',
        },
        {
          label: '2',
          title: 'Build',
          body: 'Configure secure connections, webhook payloads, transformations, API actions, validation, and controlled write-back to GHL.',
        },
        {
          label: '3',
          title: 'Test & Hand Over',
          body: 'Test normal and failure scenarios, prevent duplicates, document the workflow, and provide clear operating notes.',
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
        { label: 'GHL Systems Audit', href: links.ghlSystemsAudit },
        { label: 'Free tool: AI Prompt Builder', href: links.toolPromptBuilder },
      ],
    },
    {
      type: 'faq',
      eyebrow: 'FAQ',
      title: 'n8n and GoHighLevel integration questions.',
      atmos: 'faq',
      items: [
        {
          q: 'Can n8n connect directly to GoHighLevel?',
          a: 'Yes. Depending on the use case, n8n can use GoHighLevel actions, webhooks, and HTTP API requests to read or update CRM data and coordinate outside services.',
        },
        {
          q: 'When should I use n8n instead of a native GHL workflow?',
          a: 'Use n8n when the process requires complex data transformation, multiple external systems, AI processing, custom APIs, approval logic, advanced error handling, or steps that GHL does not support natively.',
        },
        {
          q: 'Can the integration prevent duplicate contacts or actions?',
          a: 'Yes. Deduplication rules, idempotency checks, unique identifiers, and pre-action lookups can be added before creating contacts, opportunities, posts, or notifications.',
        },
        {
          q: 'Can n8n send processed data back into GoHighLevel?',
          a: 'Yes. It can update contacts, custom fields, tags, opportunities, notes, and other supported records so the CRM remains useful as the operational source of truth.',
        },
        {
          q: 'Will the workflow be documented?',
          a: 'Yes. Professional delivery includes workflow logic, credentials and dependency notes, error paths, test scenarios, and handover guidance.',
        },
      ],
    },
    {
      type: 'cta',
      eyebrow: 'Next step',
      title: 'Need a GHL workflow to exchange data with another tool?',
      body: 'Book a 20-minute systems call. I’ll map the integration, identify the right source of truth, and give you a written next-step plan.',
      actions: closingActions('mailto:velonieb@gmail.com?subject=n8n%20and%20GoHighLevel%20Integration%20Inquiry'),
    },
  ],
}
