import { ContentPage } from '../../design-system/templates'
import type { PageContent } from '../../design-system/types'

/*
 * Velonie Weekly SEO Report (live: /seo-reporting.html). The application's
 * home page for the Google OAuth verification: copy and links are the live
 * page's, verbatim, including the visible link to /privacy-policy.html.
 * Block ids give the live heading ids (what-title, how-title, privacy-title, contact-title).
 */
const content: PageContent = {
  hero: {
    breadcrumbs: [{ label: 'Portfolio', href: '/' }, { label: 'Velonie Weekly SEO Report' }],
    eyebrow: 'Google Search Console reporting',
    title: 'Velonie Weekly SEO Report',
    lede: [
      'A private SEO reporting application that monitors Google Search performance and delivers structured weekly insights.',
      'Velonie Weekly SEO Report helps monitor organic search visibility, keyword performance, website impressions, search clicks, click-through rates, and average search positions through Google Search Console.',
    ],
    note: 'Operated by Velonie Automation for internal reporting. Read-only Search Console access, authorized through Google OAuth.',
  },
  blocks: [
    {
      type: 'cards',
      id: 'what',
      title: 'What the application does',
      columns: 4,
      variant: 'compact',
      items: [
        { title: 'Google Search performance monitoring', body: 'Tracks how the website performs in Google Search week to week.' },
        { title: 'Keyword performance analysis', body: 'Shows which search queries bring visibility and clicks.' },
        { title: 'Landing page visibility', body: 'Shows which pages appear in search and how often.' },
        { title: 'Search click and impression tracking', body: 'Reports clicks and impressions for the reporting period.' },
        { title: 'CTR and average position monitoring', body: 'Follows click-through rate and average ranking position over time.' },
        { title: 'Country and device analysis', body: 'Breaks performance down by country and by device type.' },
        { title: 'Weekly performance comparisons', body: 'Compares the latest week with the previous period.' },
        { title: 'Automated email reporting', body: 'Sends the finished report to the authorized recipient.' },
      ],
    },
    {
      type: 'steps',
      id: 'how',
      title: 'How it works',
      layout: 'row',
      items: [
        { label: '1', title: 'Google Search Console', body: 'Google Search Console provides authorized search performance data through read-only access.' },
        { label: '2', title: 'Google Apps Script', body: 'Google Apps Script processes the reporting information and builds the weekly comparison.' },
        { label: '3', title: 'Gmail delivery', body: 'Gmail delivers the weekly SEO report to the authorized recipient.' },
      ],
    },
    {
      type: 'prose',
      id: 'privacy',
      title: 'Data and privacy',
      body: [],
      list: [
        "The application uses Google OAuth. The account owner grants access through Google's consent screen, and the application never receives a Google password.",
        'Search Console access is read-only.',
        'Search Console data is used only for SEO reporting.',
        'Reports are delivered only to the authorized email recipient.',
        'The application does not modify website content or Search Console settings.',
        'Access can be revoked at any time through [Google Account Connections](https://myaccount.google.com/connections).',
      ],
    },
    {
      type: 'cta',
      id: 'policy',
      title: 'Privacy Policy',
      body: 'Our privacy policy explains what Search Console information the application accesses, how it is used and retained, and how to revoke access.',
      actions: [{ label: 'Read our Privacy Policy', href: '/privacy-policy.html', variant: 'primary' }],
    },
    {
      type: 'prose',
      id: 'contact',
      title: 'Contact',
      body: [],
      list: ['Email: [velonieb@gmail.com](mailto:velonieb@gmail.com)', 'Website: [https://velonieautomation.com/](https://velonieautomation.com/)'],
    },
  ],
}

export default function SeoReportingPage() {
  return <ContentPage content={content} />
}
