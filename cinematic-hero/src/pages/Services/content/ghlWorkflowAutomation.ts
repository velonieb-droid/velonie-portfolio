import { links } from '../../../config/links'
import type { PageContent } from '../../../design-system/types'
import { closingActions, flowNodes, serviceHeroActions, serviceHeroNote } from '../blocks'

/** /ghl-workflow-automation/ — copy migrated verbatim from the live page. */
export const ghlWorkflowAutomation: PageContent = {
  hero: {
    eyebrow: 'GoHighLevel Workflow Automation',
    title: 'GoHighLevel workflow automation for follow-up and booking, with clear stop conditions.',
    lede: 'I build and review GHL workflows for lead assignment, email/SMS follow-up, booking, onboarding and internal alerts. I pay particular attention to opt-outs, duplicate enrollments and conflicting actions.',
    actions: serviceHeroActions,
    note: serviceHeroNote,
  },
  blocks: [
    {
      type: 'cards',
      eyebrow: 'Direct answer',
      title: 'What can GoHighLevel workflow automation do?',
      intro: [
        'GoHighLevel workflows can respond to forms, calls, appointments, tags, contact changes, and opportunity stages. They can route leads, send SMS and email, create tasks, notify team members, update records, manage booking follow-up, and stop or branch based on a contact’s behavior.',
        'Workflows depend on a clean account structure. A new account starts with [GoHighLevel CRM setup](/ghl-crm-setup/); an account whose existing workflows are hard to trust starts with a [GoHighLevel account audit](/ghl-systems-audit/).',
      ],
      atmos: 'page',
      columns: 3,
      items: [
        {
          icon: 'user',
          title: 'Lead Response & Routing',
          body: 'Respond quickly, assign the right owner, create or update opportunities, and keep source and qualification data intact.',
        },
        {
          icon: 'booking',
          title: 'Booking & Follow-Up',
          body: 'Send confirmations, reminders, rescheduling prompts, no-show follow-up, and stage updates around appointments.',
        },
        {
          icon: 'sms',
          title: 'Nurture & Operations',
          body: 'Run short- and long-term nurture, onboarding, internal tasks, escalation paths, and controlled exit conditions.',
        },
      ],
    },
    {
      type: 'flow',
      eyebrow: 'Workflow',
      title: 'A workflow with clear entry, decisions, actions, and exits.',
      atmos: 'lab',
      label: 'A workflow with clear entry, decisions, actions, and exits',
      nodes: flowNodes([
        'Verified Trigger',
        'Eligibility Checks',
        'Assignment',
        'SMS / Email / Task',
        'Wait or Event',
        'Decision Branch',
        'CRM Update',
        'Exit',
      ]),
    },
    {
      type: 'cards',
      eyebrow: 'What I deliver',
      title: 'What you get: a logic map, configured workflows and test results.',
      atmos: 'services',
      columns: 3,
      items: [
        {
          icon: 'document',
          title: 'Requirements & Logic Map',
          body: 'Document triggers, filters, branches, waits, messages, ownership, exceptions, goals, and exit conditions before building.',
        },
        {
          icon: 'automation',
          title: 'Workflow configuration',
          body: 'Configure reusable, clearly named workflows with safeguards against duplicates, conflicting actions, and incorrect enrollment.',
        },
        {
          icon: 'check',
          title: 'Testing & Handover',
          body: 'Test each path with realistic records, confirm CRM updates, document dependencies, and provide operating instructions.',
        },
      ],
    },
    {
      type: 'steps',
      eyebrow: 'Process',
      title: 'Workflow automation process: design, build, test.',
      atmos: 'process',
      layout: 'row',
      items: [
        {
          label: '1',
          title: 'Design',
          body: 'Define the business rule and map every trigger, condition, message, action, exception, and stopping point.',
        },
        {
          label: '2',
          title: 'Build',
          body: 'Configure the workflow with clear naming, reusable components, safe enrollment, and the correct CRM dependencies.',
        },
        {
          label: '3',
          title: 'Test',
          body: 'Run success, failure, opt-out, booking, duplicate, and exception scenarios before activation and handover.',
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
        { label: 'GoHighLevel CRM setup', href: links.ghlCrmSetup },
        { label: 'Free tool: SMS Segment Calculator', href: links.toolSms },
      ],
    },
    {
      type: 'faq',
      eyebrow: 'FAQ',
      title: 'GoHighLevel workflow questions.',
      atmos: 'faq',
      items: [
        {
          q: 'Can GHL automatically follow up with new leads?',
          a: 'Yes. It can send SMS and email, assign users, create tasks and opportunities, notify the team, and change follow-up based on replies, bookings, or other events.',
        },
        {
          q: 'How do you prevent contacts from receiving the wrong messages?',
          a: 'Use precise triggers, eligibility filters, status checks, goals, stop conditions, opt-out handling, and tests for duplicate or conflicting enrollment.',
        },
        {
          q: 'Can workflows update opportunity stages?',
          a: 'Yes. Workflows can create opportunities, update stages, assign owners, record changes, and start different actions from stage movement.',
        },
        {
          q: 'Can you automate missed calls and no-shows?',
          a: 'Yes. Missed-call text back, appointment confirmations, reminders, rescheduling, no-show follow-up, and internal notifications can be automated.',
        },
        {
          q: 'Do you document the workflows?',
          a: 'Yes. Delivery includes logic and dependency notes, naming conventions, test scenarios, operational guidance, and handover documentation.',
        },
      ],
    },
    {
      type: 'cta',
      eyebrow: 'Next step',
      title: 'Need to fix a workflow or plan a new one?',
      body: 'Book a 20-minute systems call. I’ll map the automation opportunity and show what should stay native in GHL versus move to an integration.',
      actions: closingActions('mailto:velonieb@gmail.com?subject=GoHighLevel%20Workflow%20Automation%20Inquiry'),
    },
  ],
}
