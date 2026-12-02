import { links } from '../config/links'
import { media, type VideoAsset } from './media'

/**
 * "How I solve it" (#how-i-solve-it): all six problems with their exact copy,
 * videos, captions and links from the live homepage.
 *
 * `flow` is the illustrative workflow drawn in the Systems Lab diagram
 * (INPUT → PROCESSING → AUTOMATION → OUTPUT → QA). Every node label is taken
 * from that problem's own "How I solve it" text; it illustrates the approach and
 * is not live data or a client result.
 */
export interface FlowStage {
  stage: 'Input' | 'Processing' | 'Automation' | 'Output' | 'QA'
  label: string
}

export interface LabProblem {
  id: string
  tab: string
  problem: string
  whyItMatters: string
  howISolveIt: string[]
  improvement: string
  technologies: string[]
  flow: FlowStage[]
  video: VideoAsset
  videoLabel: string
  videoName: string
  links: { label: string; href: string }[]
}

export const systemsLab = {
  eyebrow: 'Problems I help solve',
  title: 'Your Business Problems. My Solutions.',
  intro: 'From missed leads and broken automations to disconnected systems, explore the problems I solve and see how I approach each one.',
  disclaimer: 'Videos describe my approach and the intended improvement. They are not guarantees or client results.',
  videoCaption: '30-second explainer · voiceover with captions',
}

export const labProblems: LabProblem[] = [
  {
    id: 'missing-leads',
    tab: 'Missing Leads',
    problem: 'Inquiries come in through calls, website forms and ads, but follow-up is delayed, inconsistent or never happens.',
    whyItMatters: "A lead who doesn't hear back quickly often moves on. When inquiries land in different places with no owner, no one knows who should respond.",
    howISolveIt: [
      'Connect calls, forms and landing pages to one CRM so every inquiry is captured in the same place.',
      'Check for duplicates and consent, then assign a clear owner to each new contact.',
      'Trigger the right SMS and email follow-up, and stop the sequence when the lead replies or books.',
    ],
    improvement: 'Faster responses and fewer overlooked inquiries.',
    technologies: ['GoHighLevel CRM', 'Forms & landing pages', 'Calls', 'SMS', 'Email'],
    flow: [
      { stage: 'Input', label: 'Calls · forms · landing pages' },
      { stage: 'Processing', label: 'Duplicate + consent check' },
      { stage: 'Automation', label: 'Assign owner · SMS/email' },
      { stage: 'Output', label: 'One CRM record per inquiry' },
      { stage: 'QA', label: 'Stop on reply or booking' },
    ],
    video: media.his.missingLeads,
    videoName: 'Missing Leads',
    videoLabel: 'Missing Leads explainer: connecting lead sources to one CRM, checking duplicates and consent, assigning an owner and automating follow-up until the lead replies or books.',
    links: [
      { label: 'Related case study: GHL systems audit', href: links.caseSystemsAudit },
      { label: 'Service: GHL CRM setup', href: links.ghlCrmSetup },
    ],
  },
  {
    id: 'booking-problems',
    tab: 'Booking Problems',
    problem: 'Booking forms fail, calendar availability is wrong, or customers never receive a confirmation.',
    whyItMatters: 'Interested customers can drop off at the last step, and the team may not find out until someone complains.',
    howISolveIt: [
      'Test the live booking page and calendar the way a customer uses them, including staff availability and blocked time.',
      'Trace the confirmation and reminder actions to make sure they fire for every appointment.',
      'Verify reschedules, cancellations and CRM updates so the next step stays clear for everyone.',
    ],
    improvement: "A booking process that's easier to use, monitor and fix.",
    technologies: ['Booking page', 'Calendars', 'Confirmations', 'Reminders', 'CRM'],
    flow: [
      { stage: 'Input', label: 'Live booking page' },
      { stage: 'Processing', label: 'Availability + blocked time' },
      { stage: 'Automation', label: 'Confirmation · reminders' },
      { stage: 'Output', label: 'CRM appointment status' },
      { stage: 'QA', label: 'Reschedule · cancel tested' },
    ],
    video: media.his.bookingProblems,
    videoName: 'Booking Problems',
    videoLabel: 'Booking Problems explainer: testing the booking page and calendar availability, tracing confirmations and reminders, and verifying reschedules, cancellations and CRM updates.',
    links: [{ label: 'Related case study: GHL systems audit', href: links.caseSystemsAudit }],
  },
  {
    id: 'broken-automations',
    tab: 'Broken Automations',
    problem: "Contacts get duplicate messages, the wrong follow-up, or reminders after they've already booked.",
    whyItMatters: "Mistimed automation erodes trust and creates extra work, and it's hard to fix when no one can see why a message was sent.",
    howISolveIt: [
      'Audit the triggers, filters, timing and exit conditions to find overlaps and gaps.',
      'Add checks for duplicates, opt-outs and DND, and appointment status before any message goes out.',
      'Test normal and failure scenarios before launch, and document how the workflow behaves.',
    ],
    improvement: 'Workflows your team can understand, troubleshoot and maintain.',
    technologies: ['GHL workflows', 'Triggers & filters', 'DND / opt-outs', 'Appointment status'],
    flow: [
      { stage: 'Input', label: 'Triggers · filters · timing' },
      { stage: 'Processing', label: 'Overlap + gap audit' },
      { stage: 'Automation', label: 'Duplicate · DND · status checks' },
      { stage: 'Output', label: 'Documented workflow' },
      { stage: 'QA', label: 'Normal + failure scenarios' },
    ],
    video: media.his.brokenAutomations,
    videoName: 'Broken Automations',
    videoLabel: 'Broken Automations explainer: auditing triggers and exit conditions, adding duplicate, opt-out and appointment-status checks, and testing before launch.',
    links: [
      { label: 'Service: GHL workflow automation', href: links.ghlWorkflowAutomation },
      { label: 'Service: GHL systems audit', href: links.ghlSystemsAudit },
    ],
  },
  {
    id: 'manual-work',
    tab: 'Too Much Manual Work',
    problem: 'Your team copies the same information between forms, spreadsheets, email, the CRM and other apps.',
    whyItMatters: 'Repeated data entry takes time away from customers and invites typos, missed handoffs and conflicting records.',
    howISolveIt: [
      'Map where each record begins, which tool owns it and what needs to happen next.',
      'Connect the steps with the simplest reliable option: GHL workflows, n8n, Zapier, Pabbly or an API.',
      'Add validation, approvals and error logging so exceptions reach a person for review.',
    ],
    improvement: 'Less repetitive work and fewer handoff mistakes.',
    technologies: ['GHL workflows', 'n8n', 'Zapier', 'Pabbly', 'APIs'],
    flow: [
      { stage: 'Input', label: 'Forms · sheets · email' },
      { stage: 'Processing', label: 'Map record ownership' },
      { stage: 'Automation', label: 'GHL · n8n · Zapier · Pabbly · API' },
      { stage: 'Output', label: 'One synced record' },
      { stage: 'QA', label: 'Validation · approvals · error log' },
    ],
    video: media.his.manualWork,
    videoName: 'Too Much Manual Work',
    videoLabel: 'Too Much Manual Work explainer: mapping where records start, connecting tools with simple automation, and adding validation, approvals and error logging.',
    links: [
      { label: 'Related case study: GHL + n8n automation build', href: links.caseAutomationBuild },
      { label: 'Service: n8n + GoHighLevel integration', href: links.n8nGhlIntegration },
    ],
  },
  {
    id: 'conversion-tracking',
    tab: 'Clicks But No Bookings',
    problem: "You're paying for ads and website traffic, but you can't tell which campaigns lead to completed bookings.",
    whyItMatters: "A button click isn't a booked appointment. If tracking counts the wrong action, budget decisions rest on unreliable data.",
    howISolveIt: [
      'Trace the journey from ad click to landing page, calendar and CRM.',
      'Check GTM and GA4 events, UTM and GCLID handling, and duplicate conversions.',
      'Compare tracked conversions with the bookings actually completed in the CRM.',
    ],
    improvement: 'A clearer picture of what marketing produces, before you spend more.',
    technologies: ['Google Ads', 'GTM', 'GA4', 'UTM / GCLID', 'CRM'],
    flow: [
      { stage: 'Input', label: 'Ad click' },
      { stage: 'Processing', label: 'Landing page → calendar' },
      { stage: 'Automation', label: 'GTM · GA4 · UTM · GCLID' },
      { stage: 'Output', label: 'Booking in the CRM' },
      { stage: 'QA', label: 'Tracked vs completed bookings' },
    ],
    video: media.his.conversionTracking,
    videoName: 'Clicks But No Bookings',
    videoLabel: 'Clicks But No Bookings explainer: tracing the journey from ad click to CRM, checking GTM, GA4, UTM and GCLID tracking, and matching conversions to completed bookings.',
    links: [{ label: 'Related case study: Google Ads and conversion QA', href: links.caseGoogleAds }],
  },
  {
    id: 'ai-assistance',
    tab: 'Need AI Assistance',
    problem: 'Routine questions, missed calls and lead qualification pile up while your team is busy.',
    whyItMatters: 'Customers expect a timely answer, but an AI assistant without clear limits can give wrong answers or mishandle sensitive requests.',
    howISolveIt: [
      'Define approved answers for routine questions and the details to capture in the CRM.',
      'Add qualification questions and calendar checks so qualified contacts can book.',
      'Hand off uncertain or sensitive requests to a person, and test edge cases and failures before launch.',
    ],
    improvement: 'Routine inquiries handled, with people in charge of anything sensitive.',
    technologies: ['AI assistant', 'Approved answers', 'Qualification', 'Calendar', 'Human handoff'],
    flow: [
      { stage: 'Input', label: 'Routine question · missed call' },
      { stage: 'Processing', label: 'Approved answers' },
      { stage: 'Automation', label: 'Qualify · calendar check' },
      { stage: 'Output', label: 'Booking or CRM details' },
      { stage: 'QA', label: 'Human handoff · edge cases' },
    ],
    video: media.his.aiAssistance,
    videoName: 'Need AI Assistance',
    videoLabel: 'Need AI Assistance explainer: an AI assistant that answers approved questions, qualifies leads, checks the calendar, and hands uncertain or sensitive requests to a person.',
    links: [{ label: 'Service: n8n + GoHighLevel integration (APIs, webhooks, AI)', href: links.n8nGhlIntegration }],
  },
]
