/**
 * Website Development FAQ: the visible accordion AND the page's FAQPage JSON-LD
 * (src/seo/pageHead.json) use this exact text. tests/website-development.test.mjs
 * fails if the two drift apart, because structured data must match what the
 * page shows. Plain data with no imports, so Node can load it in tests.
 *
 * Answers describe the services the site already offers (websites, landing
 * pages, forms and booking, SEO/AEO, GSC, GA4, GTM, CRM connection). No pricing,
 * guarantees or fixed commitments.
 */
export interface FaqItem {
  id: string
  question: string
  answer: string
}

export const websiteDevelopmentFaq: FaqItem[] = [
  {
    id: 'included',
    question: 'What is included in your website development service?',
    answer:
      'It depends on the project. A build can include page planning, responsive design and development, lead and booking forms, on-page and technical SEO, an AEO-friendly content structure, schema markup where it applies, Google Search Console and GA4 setup, conversion tracking and a connection to your CRM. The exact scope is agreed after reviewing your goals and current setup.',
  },
  {
    id: 'devices',
    question: 'Will my website work on desktop and mobile?',
    answer:
      'Yes. Every page is built to be responsive and is checked at common phone, tablet and desktop widths before handover, including navigation, forms and booking steps.',
  },
  {
    id: 'seo-aeo',
    question: 'Do you provide SEO and AEO implementation?',
    answer:
      'Yes, as part of the build: unique page titles and meta descriptions, a clear heading structure, internal links, crawlable and indexable pages, optimized images, a sitemap and robots.txt, and content organized into clear questions and direct answers. These foundations help search engines and AI systems understand the site, but no one can guarantee rankings, rich results or citations in AI answers.',
  },
  {
    id: 'schema',
    question: 'What is Schema Markup?',
    answer:
      'Schema markup is structured data, usually added as JSON-LD, that describes a page in the shared Schema.org vocabulary: the business behind the site, the service a page offers and where the page sits in the site. Types such as Organization, WebSite, Service, BreadcrumbList and LocalBusiness are chosen page by page, and only where the visible content supports them.',
  },
  {
    id: 'gsc-ga4',
    question: 'Can you configure Google Search Console and GA4?',
    answer:
      'Yes. Setup can include verifying the site in Google Search Console, submitting the sitemap and reviewing indexing, and creating a GA4 property and data stream installed with the Google tag or Google Tag Manager. The accounts stay in your name.',
  },
  {
    id: 'conversions',
    question: 'Can you track form submissions and booking conversions?',
    answer:
      'Yes. Form submissions, important button clicks and completed bookings can be sent to GA4 as events and marked as key events, through the Google tag or Google Tag Manager. Each event is tested before handover. How a booking is tracked depends on the booking tool, since some embedded calendars need their own event setup.',
  },
  {
    id: 'crm',
    question: 'Can you integrate my website with a CRM?',
    answer:
      'Yes. Forms and booking flows can send each inquiry to a CRM such as GoHighLevel, directly or through Zapier, n8n or webhooks, so new leads arrive in the pipeline with their source. CRM setup and workflow automation are also available as separate services.',
  },
  {
    id: 'maintenance',
    question: 'Do you provide ongoing website maintenance?',
    answer:
      'Ongoing support can be discussed after the build, based on what the site needs, such as content updates, form and tracking checks, or changes as your services evolve. Every build ends with documentation, so your team or another developer can maintain the site.',
  },
]
