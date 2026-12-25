import { createElement } from 'react'
import { media, site } from '../../../content/media'
import { relatedCaseStudiesBlock } from '../../../design-system/templates'
import type { PageContent } from '../../../design-system/types'
import { CaseGallery, type GalleryData } from '../CaseGallery'

/** Copy migrated verbatim from the live case-study-automation-build.html. */
export const PATH = '/case-study-automation-build.html'

const video = media.cases.build

/** "Visual proof" screenshots (real file sizes of the originals in /assets). */
const visualProof: GalleryData = {
  eyebrow: 'Visual proof',
  title: 'The build, in the platforms it actually runs in',
  intro: 'Redacted screenshots show the n8n canvas, the Facebook Page connection in GHL Social Planner and an example published post.',
  atmos: 'cases',
  images: [
    {
      src: site('n8n-canvas-view.webp'),
      alt: 'n8n Facebook auto-poster workflow canvas',
      width: 1600,
      height: 752,
      caption: 'Full auto-poster pipeline, n8n canvas view',
    },
    {
      src: site('ghl-social-planner-facebook.webp'),
      alt: 'GHL Social Planner connected to client Facebook Page',
      width: 1600,
      height: 764,
      caption: 'Facebook Page connected in GHL Social Planner',
    },
    {
      src: site('auto-published-post-output.webp'),
      alt: 'Sample auto-generated and published Facebook post',
      width: 1228,
      height: 1268,
      caption: 'Output: branded, auto-published post',
    },
  ],
}

export const automationBuildContent: PageContent = {
  hero: {
    eyebrow: 'Case Study',
    status: { label: 'CRM and Automation Build', tone: 'implemented' },
    title: "Connected a nonprofit's content queue to",
    titleAccent: 'image generation, branding and Facebook publishing.',
    lede: "The project combined a GHL setup with n8n content rotation, AI-generated images and Facebook publishing. Its fields and workflows followed the client's Capture, Automate, Track, Show Impact and Grow model.",
    meta: [
      { label: 'Industry', value: 'Nonprofit donor engagement platform' },
      { label: 'Engagement', value: 'GHL buildout + n8n automation architecture' },
      { label: 'Role', value: 'Automation architect, GHL specialist' },
      { label: 'Stack', value: 'GHL, n8n, FastAPI, OpenAI, Facebook Graph API' },
    ],
    note: '30-second walkthrough of this build',
    media: {
      video: {
        src: video.src,
        type: video.type,
        poster: video.poster.src,
        posterWidth: video.poster.width,
        posterHeight: video.poster.height,
        label: '30-second walkthrough of this build: the five-stage donor model, the Facebook auto-poster pipeline, screenshots and what shipped',
        aspect: '9/16',
      },
    },
  },
  blocks: [
    {
      type: 'flow',
      eyebrow: 'The brief',
      title: "Built around the client's donor engagement process",
      intro: "I used the client's five-stage donor model to define the GHL fields, workflows and content steps. This kept the CRM familiar to the team.",
      atmos: 'process',
      label: 'Five-stage donor model',
      illustrative: false,
      nodes: [
        { stage: '01', label: 'Capture' },
        { stage: '02', label: 'Automate' },
        { stage: '03', label: 'Track' },
        { stage: '04', label: 'Show Impact' },
        { stage: '05', label: 'Grow' },
      ],
    },
    {
      type: 'flow',
      eyebrow: 'System architecture',
      title: 'The Facebook auto-poster pipeline',
      intro: 'The client needed a more consistent posting schedule. The n8n flow reads the content queue, generates an image, adds branding and sends the asset to Facebook.',
      atmos: 'cases',
      label: 'Pipeline diagram: Google Sheets to OpenAI image generation to FastAPI overlay service to Facebook Graph API',
      illustrative: false,
      nodes: [
        { stage: 'content rotation', label: 'Google Sheets' },
        { stage: 'image generation', label: 'OpenAI' },
        { stage: 'custom microservice hosted on Render', label: 'FastAPI overlay' },
        { stage: 'auto-publish', label: 'Facebook Graph API' },
      ],
    },
    {
      type: 'cards',
      columns: 2,
      atmos: 'cases',
      items: [
        {
          tag: 'Content',
          title: 'Rotation without repetition',
          body: 'Google Sheets drives the content calendar so the client can add or reorder posts without touching the workflow itself.',
        },
        {
          tag: 'Generation',
          title: 'On-brand images, generated per post',
          body: 'OpenAI generates the base image per post; a custom FastAPI microservice on Render overlays branding before it ever reaches Facebook.',
        },
        {
          tag: 'Publishing',
          title: 'Fully automated, no manual posting',
          body: 'The workflow uses the Facebook Graph API for posting. The team can still check the results in Meta.',
        },
        {
          tag: 'Ownership',
          title: 'Client-editable, not a black box',
          body: 'The content queue can be edited in Google Sheets, and the workflow logic stays visible in n8n for maintenance.',
        },
      ],
    },
    { type: 'custom', render: () => createElement(CaseGallery, visualProof) },
    {
      type: 'cards',
      eyebrow: 'GHL buildout',
      title: 'The CRM layer underneath the automation',
      columns: 3,
      atmos: 'services',
      items: [
        {
          tag: 'Fields',
          title: '23 custom fields',
          body: 'Mapped to the donor lifecycle so every stage of the Capture→Grow model has a corresponding data point in GHL.',
        },
        {
          tag: 'Workflows',
          title: '11 workflows, WF‑01 through WF‑11',
          body: "Numbered and documented individually so the client's team can trace exactly what triggers what, without opening the canvas.",
        },
        {
          tag: 'Email kit',
          title: '6-template HTML email system',
          body: "Built to the client's brand system for consistent donor-facing communication across the full lifecycle.",
          list: ['Navy #0B1B2E', 'Teal #0D9B8A', 'Inter, typeface'],
        },
      ],
    },
    {
      type: 'prose',
      eyebrow: 'Problem-solving in the field',
      title: 'Debugging the Page-to-Page DM restriction',
      atmos: 'process',
      body: [
        "Meta restricts Page-to-Page direct messaging by default, which broke part of the intended engagement flow once the client's Page was connected to GHL's Social Planner.",
        "I checked the Page connection and permissions to confirm the Meta restriction before changing the messaging flow. The revised approach stayed within the platform's rules.",
      ],
    },
    {
      type: 'stats',
      eyebrow: 'Scope proof',
      title: 'What shipped',
      atmos: 'cases',
      items: [
        { value: '23', label: 'Custom fields' },
        { value: '11', label: 'Workflows built' },
        { value: '6', label: 'Email templates' },
        { value: '1', label: 'Custom microservice' },
        { value: '5', label: 'Lifecycle stages mapped' },
      ],
    },
    {
      type: 'prose',
      eyebrow: 'My role',
      title: 'What I worked on',
      atmos: 'about',
      body: [],
      list: [
        "**Designed** the CRM structure around the client's own donor engagement methodology instead of a generic nonprofit template.",
        '**Built** a custom FastAPI microservice from scratch to handle image branding, deployed and hosted independently on Render.',
        '**Diagnosed and resolved** a Meta-side platform restriction rather than working around it.',
        '**Documented** every workflow individually (WF-01–WF-11) so the system is maintainable without me.',
      ],
    },
    {
      type: 'cta',
      eyebrow: 'Open for work',
      title: 'Need your CRM and content tools connected?',
      body: [
        'This project brought together GHL configuration, an n8n posting workflow and a small FastAPI service for image branding.',
        'Related services: [GoHighLevel CRM setup](/ghl-crm-setup/) and [GoHighLevel workflow automation](/ghl-workflow-automation/).',
      ],
      actions: [
        { label: 'Email Me', href: 'mailto:velonieb@gmail.com?subject=Portfolio%20Inquiry', variant: 'primary' },
        { label: 'Next case study: Systems Audit', href: '/case-study-systems-audit.html', variant: 'secondary' },
        { label: 'View more work', href: '/', variant: 'secondary' },
      ],
    },
    relatedCaseStudiesBlock(PATH),
  ],
}
