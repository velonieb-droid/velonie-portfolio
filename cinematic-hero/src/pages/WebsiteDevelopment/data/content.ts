import type { VideoAsset } from '../../../content/media'
import type { IconName } from '../../../components/ui/Icon'
import { links } from '../../../config/links'

/*
 * Website Development page: every piece of copy, media path and interactive
 * item, in one place. Components only render it.
 *
 * Media lives in cinematic-hero/public (served from the site root). The files
 * are web encodes of the owner's originals in D:\Resume\velonie-intro (see the
 * page README section in docs/); the originals were not modified.
 */

/* ── Media ── */

const IMG = '/images/website-development'
const VID = '/videos/website-development'

export interface Img {
  src: string
  width: number
  height: number
  /** Smaller variant for srcset (same aspect). */
  small?: { src: string; width: number }
}

export const backdrop: Img = {
  src: `${IMG}/backgrounds/cinematic-background.webp`,
  width: 1672,
  height: 941,
  small: { src: `${IMG}/backgrounds/cinematic-background-960.webp`, width: 960 },
}

/**
 * Device frames. Both PNG originals have a fully transparent screen opening
 * (alpha 0), measured in source pixels; the website recordings sit behind the
 * frame, inside these rectangles.
 */
export const devices = {
  laptop: {
    img: { src: `${IMG}/devices/laptop-mockup.webp`, width: 1536, height: 1024, small: { src: `${IMG}/devices/laptop-mockup-half.webp`, width: 768 } } as Img,
    // Screen opening: x 183–1352, y 88–765 (1170 × 678 px), ~12 px corner radius.
    screen: { x: 183, y: 88, w: 1170, h: 678 },
  },
  phone: {
    img: { src: `${IMG}/devices/smartphone-mockup.webp`, width: 1024, height: 1536, small: { src: `${IMG}/devices/smartphone-mockup-half.webp`, width: 512 } } as Img,
    // Screen opening: x 159–864, y 50–1481 (706 × 1432 px), ~100 px corner radius. Dynamic Island stays opaque.
    screen: { x: 159, y: 50, w: 706, h: 1432 },
  },
} as const

export const promoVideo: VideoAsset = {
  src: `${VID}/website-development-promo-web-720p.mp4`,
  type: 'video/mp4',
  poster: { src: `${IMG}/posters/website-development-promo-poster.webp`, width: 1280, height: 720 },
}

export type Industry = 'hvac' | 'plumbing'
export type DeviceMode = 'desktop' | 'mobile' | 'both'

export interface Recording {
  src: string
  poster: string
  width: number
  height: number
}

export interface PortfolioProject {
  id: Industry
  tab: string
  name: string
  /** Shown in the laptop's address bar. */
  address: string
  summary: string
  highlights: string[]
  desktop: Recording
  mobile: Recording
}

export const portfolio: PortfolioProject[] = [
  {
    id: 'hvac',
    tab: 'HVAC Website',
    name: 'Your HVAC Company',
    address: 'your-hvac-company · demo',
    summary: 'A heating and cooling site built around seasonal service, fast service requests and clear service areas.',
    highlights: ['Request-service call to action in the header', 'Seasonal hero and service sections', 'Same layout adapted for phones'],
    desktop: { src: `${VID}/hvac/hvac-desktop-web.mp4`, poster: `${IMG}/posters/hvac-desktop-poster.webp`, width: 1440, height: 680 },
    mobile: { src: `${VID}/hvac/hvac-mobile-web.mp4`, poster: `${IMG}/posters/hvac-mobile-poster.webp`, width: 380, height: 668 },
  },
  {
    id: 'plumbing',
    tab: 'Plumbing Website',
    name: 'Your Plumbing Company',
    address: 'your-plumbing-company · demo',
    summary: 'A plumbing site that leads with reliability, explains services plainly and keeps the request button within reach.',
    highlights: ['Request Service and Explore Services paths', 'Problem-led service navigation', 'Touch-friendly mobile layout'],
    desktop: { src: `${VID}/plumbing/plumbing-desktop-web.mp4`, poster: `${IMG}/posters/plumbing-desktop-poster.webp`, width: 1440, height: 684 },
    mobile: { src: `${VID}/plumbing/plumbing-mobile-web.mp4`, poster: `${IMG}/posters/plumbing-mobile-poster.webp`, width: 382, height: 672 },
  },
]

export const deviceModes: { id: DeviceMode; label: string; icon: IconName }[] = [
  { id: 'desktop', label: 'Desktop', icon: 'website' },
  { id: 'mobile', label: 'Mobile', icon: 'sms' },
  { id: 'both', label: 'Both Devices', icon: 'devices' },
]

/* ── Section ids (in-page anchors) ── */

export const ids = {
  intro: 'website-development',
  showcase: 'see-what-we-build',
  work: 'portfolio',
  studio: 'web-studio',
  capabilities: 'what-we-build',
  found: 'built-to-be-found',
  tracking: 'track-what-matters',
  process: 'development-process',
  faq: 'faq',
  cta: 'start-your-project',
} as const

/* ── Velonie Web Studio (links.webStudio) ── */

export const studio = {
  eyebrow: 'Our dedicated website division',
  body: 'Discover Velonie Web Studio, our dedicated website design and development division, featuring premium websites, interactive experiences and responsive business solutions.',
  cta: 'Explore Web Studio',
}

/* ── Intro ── */

export const intro = {
  eyebrow: 'Website Development',
  titleLines: [['Websites', 'Built', 'for'], ['Visibility,', 'Credibility'], ['&', 'Growth.']],
  lede: 'Modern websites designed to deliver exceptional user experiences, strengthen online visibility and help businesses turn visitors into opportunities.',
  primary: { label: 'Explore Our Work', href: `#${ids.work}` },
  secondary: { label: 'Start a Project', href: links.contact },
  signals: ['Responsive build', 'Technical SEO & AEO', 'GA4 · GTM · Search Console'],
}

/* ── Video showcase ── */

export const showcase = {
  eyebrow: 'Showreel',
  title: 'See What We Build',
  intro: 'Explore how we combine website design, responsive development, search optimization and performance tracking.',
  label: 'Website Development promotional video: HVAC and plumbing website builds on desktop and mobile, the services offered, search foundations and performance tracking.',
  chapters: ['HVAC website', 'Plumbing website', 'What we build', 'Built to be found', 'Track what matters'],
  facts: [
    { label: 'Length', value: '1 min 19 s' },
    { label: 'Format', value: '16:9 · HD' },
    { label: 'Sound', value: 'Yes' },
  ],
}

/* ── Interactive portfolio ── */

export const work = {
  eyebrow: 'Interactive portfolio',
  title: 'Two industries. Every screen size.',
  intro: 'Switch between the HVAC and plumbing builds, then compare them on desktop, mobile or both. These are real screen recordings of the sites in a browser.',
  disclosure: 'Both are sample builds for fictional businesses, as the banner in each recording states. No client data is shown.',
}

/* ── What we build ── */

export interface Capability {
  id: string
  icon: IconName
  title: string
  summary: string
  details: string[]
  /** Small tag shown on the card. */
  tag: string
}

export const capabilitiesIntro = {
  eyebrow: 'Capabilities',
  title: 'What We Build',
  intro: 'Every website is designed around how your customers search, browse and reach out.',
}

export const capabilities: Capability[] = [
  {
    id: 'website-development',
    icon: 'code',
    tag: 'Full site',
    title: 'Website Development',
    summary: 'Complete business websites, planned page by page around your services and how customers decide.',
    details: ['Site structure and page planning', 'Service, about and contact pages', 'WordPress or hand-built HTML and CSS, chosen per project', 'Documentation at handover'],
  },
  {
    id: 'landing-pages',
    icon: 'landing',
    tag: 'Campaigns',
    title: 'Landing Pages',
    summary: 'Focused pages for one offer, campaign or service area, with one clear next step.',
    details: ['A single goal and call to action', 'Message that matches the ad or email', 'Lightweight, fast-loading layout', 'Form or booking built in'],
  },
  {
    id: 'booking-inquiry',
    icon: 'booking',
    tag: 'Lead capture',
    title: 'Booking & Inquiry Pages',
    summary: 'Request forms and booking flows that collect the details your team needs to respond.',
    details: ['Forms with clear validation', 'Calendar booking embeds', 'Confirmation messages and notifications', 'Routing to email or your CRM'],
  },
  {
    id: 'responsive-design',
    icon: 'devices',
    tag: 'Every screen',
    title: 'Responsive Design',
    summary: 'Layouts that adapt to phones, tablets and desktops, checked at real screen widths.',
    details: ['Mobile-first layouts', 'Touch-friendly buttons and menus', 'Readable type and colour contrast', 'Tested at common device widths'],
  },
  {
    id: 'conversion-layouts',
    icon: 'target',
    tag: 'Next step',
    title: 'Conversion-Focused Layouts',
    summary: 'Pages structured so visitors understand the offer quickly and know what to do next.',
    details: ['Clear hierarchy and calls to action', 'Service areas, process and FAQs where they help', 'Click-to-call and request buttons', 'Conversion points ready for tracking'],
  },
  {
    id: 'functionality-integrations',
    icon: 'plug',
    tag: 'Connected',
    title: 'Website Functionality & Integrations',
    summary: 'Forms, calendars, CRM and tracking connected, so inquiries are not lost between tools.',
    details: ['CRM connection, e.g. GoHighLevel', 'Zapier, n8n and webhooks', 'GA4 and Google Tag Manager events', 'Search Console verification'],
  },
]

/* ── Built to be found ── */

export interface Checkpoint {
  id: string
  title: string
  body: string
  /** Zone of the diagram this point lights up. */
  zone: string
}

export const foundIntro = {
  eyebrow: 'Search & answer visibility',
  title: 'Built to Be Found',
  intro: 'Technical foundations for search engines and AI answers.',
  note: 'These are foundations, not promises: no one can guarantee rankings, rich results or citations in AI answers.',
}

export const seoPoints: Checkpoint[] = [
  { id: 'on-page', zone: 'content', title: 'On-page SEO', body: 'Each page targets a clear topic and search intent, using the words customers actually search for, naturally.' },
  { id: 'technical', zone: 'page', title: 'Technical SEO', body: 'Secure (HTTPS), mobile-friendly and fast-loading pages, with canonical URLs and no broken links or redirect chains.' },
  { id: 'titles', zone: 'snippet', title: 'Titles & meta descriptions', body: 'A unique title and description for every page, written for the search result. Google may still rewrite them.' },
  { id: 'headings', zone: 'headings', title: 'Heading structure', body: 'One H1 per page, followed by H2 and H3 headings in a logical order that matches the content.' },
  { id: 'internal-links', zone: 'links', title: 'Internal linking', body: 'Descriptive links between related services and pages, so visitors and crawlers can find everything.' },
  { id: 'crawl', zone: 'crawl', title: 'Crawlability & indexability', body: 'Important pages are reachable through links, not blocked, and return the right status codes.' },
  { id: 'images', zone: 'image', title: 'Image optimization', body: 'Compressed modern formats, sizes declared to avoid layout shift, and descriptive alt text.' },
  { id: 'sitemap', zone: 'files', title: 'Sitemap & robots.txt', body: 'An XML sitemap lists the canonical URLs. robots.txt guides crawling; it does not by itself keep a page out of the index.' },
]

export const aeoPoints: Checkpoint[] = [
  { id: 'answer-first', zone: 'answer', title: 'Answer-focused content', body: 'The direct answer comes first, in a sentence or two, before the supporting detail.' },
  { id: 'qa', zone: 'question', title: 'Clear question-and-answer structure', body: 'Real customer questions as headings, each followed by its answer.' },
  { id: 'semantic', zone: 'detail', title: 'Semantic organization', body: 'Lists, steps and tables where the content is a list, steps or a comparison.' },
  { id: 'faqs', zone: 'question', title: 'Helpful FAQs', body: 'Questions customers really ask, answered visibly on the page, not hidden in markup only.' },
  { id: 'entities', zone: 'entities', title: 'Entity clarity', body: 'The business name, services and service areas are stated consistently across pages and profiles.' },
  { id: 'discovery', zone: 'detail', title: 'Structured for answer discovery', body: 'Self-contained sections that still make sense when quoted on their own.' },
]

export interface SampleQuestion {
  id: string
  question: string
  answer: string
  detail: string[]
  entities: string[]
}

/** Placeholder content for the illustration (fictional business). */
export const aeoSamples: SampleQuestion[] = [
  {
    id: 'same-day',
    question: 'Do you offer same-day plumbing repairs?',
    answer: 'Yes. [Your Plumbing Company] offers same-day repairs in [service area] when a technician is available.',
    detail: ['What counts as an emergency', 'How to request a visit', 'What happens next'],
    entities: ['Your Plumbing Company', 'Plumbing repair', '[Service area]'],
  },
  {
    id: 'ac-service',
    question: 'How do I book an AC tune-up?',
    answer: 'Use the Request Service form or call [phone]. You will get a confirmed time by email.',
    detail: ['What the tune-up covers', 'How long it takes', 'How to prepare'],
    entities: ['Your HVAC Company', 'AC maintenance', 'Online booking'],
  },
  {
    id: 'areas',
    question: 'Which areas do you serve?',
    answer: '[Your HVAC Company] serves [city] and nearby towns within [distance].',
    detail: ['List of towns', 'Map of the service area', 'Link to each area page'],
    entities: ['Your HVAC Company', '[City]', 'Service area'],
  },
]

export interface SchemaType {
  id: string
  type: string
  describes: string
  useWhen: string
  /** Illustrative JSON-LD (placeholder values). */
  sample: string
}

export const schemaTypes: SchemaType[] = [
  {
    id: 'organization',
    type: 'Organization',
    describes: 'The business behind the site: name, logo, website and official profiles.',
    useWhen: 'Once for the whole site, usually on the homepage. Other types point to it by its @id.',
    sample: `{
  "@type": "Organization",
  "@id": "https://example.com/#org",
  "name": "Your Plumbing Company",
  "url": "https://example.com/",
  "logo": "https://example.com/logo.png"
}`,
  },
  {
    id: 'website',
    type: 'WebSite',
    describes: 'The website itself: its name and address.',
    useWhen: 'On the homepage. It can help Google show the right site name in results.',
    sample: `{
  "@type": "WebSite",
  "@id": "https://example.com/#website",
  "name": "Your Plumbing Company",
  "url": "https://example.com/",
  "publisher": { "@id": "https://example.com/#org" }
}`,
  },
  {
    id: 'service',
    type: 'Service',
    describes: 'One service the business offers, who provides it and where.',
    useWhen: 'On each service page. It describes the offer; Google has no dedicated rich result for it.',
    sample: `{
  "@type": "Service",
  "name": "Drain Cleaning",
  "serviceType": "Plumbing",
  "provider": { "@id": "https://example.com/#org" },
  "areaServed": "[Service area]"
}`,
  },
  {
    id: 'breadcrumb',
    type: 'BreadcrumbList',
    describes: 'Where the page sits in the site, from the homepage down.',
    useWhen: 'On pages below the homepage, matching the visible breadcrumb. Google can show it in results.',
    sample: `{
  "@type": "BreadcrumbList",
  "itemListElement": [
    { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://example.com/" },
    { "@type": "ListItem", "position": 2, "name": "Drain Cleaning" }
  ]
}`,
  },
  {
    id: 'local-business',
    type: 'LocalBusiness',
    describes: 'A business serving customers at a location or in a service area: address, phone, hours.',
    useWhen: 'Where appropriate: only with accurate, public business details that also appear on the site.',
    sample: `{
  "@type": "Plumber",
  "@id": "https://example.com/#business",
  "name": "Your Plumbing Company",
  "telephone": "[phone]",
  "areaServed": "[Service area]",
  "openingHours": "Mo-Fr 08:00-18:00"
}`,
  },
  {
    id: 'faq',
    type: 'FAQPage',
    describes: 'Questions and answers that are visible on the page.',
    useWhen: 'Only when the page itself shows the questions and answers. Google now shows FAQ rich results only for well-known government and health sites, so it is used for clarity, not for a rich result.',
    sample: `{
  "@type": "FAQPage",
  "mainEntity": [{
    "@type": "Question",
    "name": "Do you offer same-day repairs?",
    "acceptedAnswer": { "@type": "Answer", "text": "Yes, when a technician is available." }
  }]
}`,
  },
]

/* ── Track what matters ── */

export const trackingIntro = {
  eyebrow: 'Measurement',
  title: 'Track What Matters',
  intro: 'Understand where visitors come from, what they do and how they interact with your website.',
  illustrative: 'Illustrative interface. No real data is shown and nothing on this page is sent to Google.',
}

export const gsc = {
  title: 'Google Search Console',
  role: 'How the site performs in Google Search',
  metrics: [
    { id: 'clicks', label: 'Clicks', body: 'Times someone clicked through to the site from Google Search results.' },
    { id: 'impressions', label: 'Impressions', body: 'Times a link to the site appeared in a search result someone saw.' },
    { id: 'ctr', label: 'CTR', body: 'Clicks divided by impressions: how often a result that was shown got clicked.' },
    { id: 'position', label: 'Avg. position', body: 'The average topmost position of the site in results (lower is higher on the page).' },
  ],
  queries: ['emergency plumber near me', 'ac repair [city]', 'water heater installation', 'furnace tune-up'],
  status: [
    { label: 'Indexing', body: 'Which pages are indexed, and why others are not.' },
    { label: 'Sitemaps', body: 'Whether the submitted sitemap was read, and when.' },
    { label: 'Queries', body: 'The searches that showed the site, page by page.' },
  ],
}

export interface Ga4Action {
  id: string
  label: string
  event: string
  params: Record<string, string>
  key: boolean
  note: string
}

export const ga4 = {
  title: 'Google Analytics 4',
  role: 'What visitors do on the site',
  topics: ['Users and sessions', 'Traffic acquisition', 'Engagement', 'Conversion (key) events', 'Lead form interactions', 'Booking interactions'],
  automatic: ['session_start', 'page_view', 'scroll', 'user_engagement'],
  actions: [
    { id: 'cta', label: 'Click "Request service"', event: 'cta_click', params: { button: 'request_service', page: '/' }, key: false, note: 'A custom event for an important button.' },
    { id: 'lead', label: 'Submit the inquiry form', event: 'generate_lead', params: { form: 'service_request', page: '/contact/' }, key: true, note: 'A recommended GA4 event, marked as a key event.' },
    { id: 'booking', label: 'Complete a booking', event: 'booking_confirmed', params: { calendar: 'tune_up', page: '/book/' }, key: true, note: 'A custom event sent when the booking succeeds.' },
  ] as Ga4Action[],
}

export interface PipelineNode {
  id: 'site' | 'gtm' | 'ga4'
  title: string
  sub: string
  body: string
}

export const tagPipeline = {
  title: 'Google tag & Google Tag Manager',
  role: 'How events get from the site to GA4',
  nodes: [
    { id: 'site', title: 'Website', sub: 'dataLayer.push()', body: 'A visitor submits a form or confirms a booking. The page records it, e.g. dataLayer.push({ event: "generate_lead" }).' },
    { id: 'gtm', title: 'Google Tag Manager / Google tag', sub: 'Trigger → tag', body: 'A trigger matches the event and fires the GA4 event tag. Without GTM, the Google tag (gtag.js) can send the event to GA4 itself.' },
    { id: 'ga4', title: 'GA4 property', sub: 'Reports · key events', body: 'GA4 receives the event. Marked as a key event, it appears in conversion reports; during testing it shows in DebugView.' },
  ] as PipelineNode[],
  gscNote: 'Google Search Console is separate. Its data comes from Google Search itself, not from tags on your site, so it is not part of this pipeline. It can be linked to GA4 for reporting.',
  tasks: ['Google tag installation', 'GTM container setup where it helps', 'Event and conversion tracking', 'Form submissions', 'Button interactions', 'Booking actions'],
}

/* ── Process ── */

export interface ProcessStep {
  id: string
  n: string
  title: string
  body: string
  deliverables: string[]
}

export const processIntro = {
  eyebrow: 'How a build runs',
  title: 'Our Development Process',
  intro: 'Five stages, each with something concrete to review before the next one starts.',
}

export const processSteps: ProcessStep[] = [
  { id: 'discover', n: '01', title: 'Discover', body: 'Goals, customers, services and competitors are reviewed, along with any existing site, content and analytics, before design starts.', deliverables: ['Project brief', 'Page list and priorities', 'Content and access checklist'] },
  { id: 'architect', n: '02', title: 'Architect', body: 'The site structure, page layouts, content hierarchy and measurement plan are defined, so the build has a clear blueprint.', deliverables: ['Sitemap and navigation', 'Page outlines or wireframes', 'SEO, schema and event-tracking plan'] },
  { id: 'build', n: '03', title: 'Build', body: 'Pages are designed and developed to be responsive, with forms, booking, integrations, metadata, schema and tracking implemented.', deliverables: ['Responsive pages', 'Forms, booking and CRM connection', 'Metadata, schema, GA4 and GTM setup'] },
  { id: 'validate', n: '04', title: 'Validate', body: 'Everything is tested before launch: devices and browsers, forms and links, page speed, indexability and every tracked event.', deliverables: ['Cross-device QA', 'Form and event testing (Tag Assistant, DebugView)', 'Fix log'] },
  { id: 'handover', n: '05', title: 'Handover', body: 'The site goes live with its sitemap submitted in Search Console and documentation your team can use.', deliverables: ['Launch checklist', 'Sitemap submitted in Search Console', 'Documentation and walkthrough'] },
]

/* ── FAQ + CTA ── */

export const faqIntro = {
  eyebrow: 'FAQ',
  title: 'Questions about website development',
  intro: 'Straight answers about scope, search, tracking and integrations.',
}

export const cta = {
  eyebrow: 'Start a project',
  title: "Let's Build Your Digital Presence.",
  body: 'Whether you need a new website or want to strengthen your existing online presence, let’s discuss your project.',
  primary: { label: 'Start Your Project', href: links.contact },
  secondary: { label: 'Book a Consultation', href: links.bookCall },
}
