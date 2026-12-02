import { useEffect, useState } from 'react'
import { Section } from '../../design-system/components'
import { renderRich, RichList, type Rich } from '../../design-system/RichText'
import { ContentPage } from '../../design-system/templates'
import type { PageContent } from '../../design-system/types'
import './legal.css'

/*
 * Privacy policy (live: /privacy-policy.html). Supports the Google OAuth app
 * verification of "Velonie Weekly SEO Report": the copy, the section numbering
 * and the anchor ids are the live page's, verbatim.
 *
 * Rendered with the design system's legal layout (ds-legal: sticky "On this page"
 * table of contents + measure-limited text). The generic LegalSection schema
 * renders body → list → subsections, which would reorder paragraphs that follow
 * a list here (sections 1, 3.4 and 4), so the sections keep their exact order as
 * a list of content parts. The table of contents keeps the live page's labels
 * (without numbers); "Last updated" keeps its <time> element.
 */

type Part = { p: Rich } | { ul: Rich[] } | { scope: Rich } | { h3: string } | { address: true }

interface PolicySection {
  id: string
  /** Label in the table of contents (the live page lists them without numbers). */
  toc: string
  title: string
  parts: Part[]
}

const sections: PolicySection[] = [
  {
    id: 'introduction',
    toc: 'Introduction and scope',
    title: '1. Introduction and scope',
    parts: [
      { p: 'Velonie Automation (velonieautomation.com) is operated by Velonie Baluarte. This policy covers two separate things:' },
      {
        ul: [
          '**Website visitor data:** information handled when you browse this website, use the AI chat assistant, or book a call (section 2).',
          '**SEO reporting application data:** Google Search Console information accessed by Velonie Weekly SEO Report, an internal reporting application that retrieves authorized Search Console data and generates weekly SEO reports (section 3).',
        ],
      },
      { scope: 'The two are kept distinct. Visiting this website does not give the SEO reporting application access to your Google account, and the application does not use website visitor data.' },
    ],
  },
  {
    id: 'website-visitors',
    toc: 'Website visitors',
    title: '2. Website visitors',
    parts: [
      { h3: '2.1 Google Analytics 4' },
      { p: 'This website uses Google Analytics 4 (GA4) to understand how visitors use it. GA4 uses cookies and similar technologies to collect information such as the pages you view, the referring website, your approximate location, your device and browser type, and how you interact with pages.' },
      { p: 'We also record a small number of interactions as analytics events, for example clicks on booking, contact or service links (with the link label and page path), video plays, section tab views, use of the free tools, and whether a booking made through the scheduling tool completed. These events are set up not to include names, email addresses, booking identifiers, or anything you type into the free tools.' },
      { p: 'GA4 data is processed by Google and kept according to the retention setting of our Analytics property. You can learn more in [how Google uses information from sites that use its services](https://policies.google.com/technologies/partner-sites), and you can opt out with the [Google Analytics opt-out browser add-on](https://tools.google.com/dlpage/gaoptout).' },
      { h3: '2.2 Velonie AI Assistant (website chatbot)' },
      { p: "The chat assistant on this website is provided by Easy-Peasy.AI. When the chat widget loads on a page, it shares the page address (URL), the page title, and the referring page with the Easy-Peasy.AI chat service. The widget also stores its display settings in your browser's local storage." },
      { p: 'If you send a message, your message is processed by Easy-Peasy.AI to generate a response. Depending on the service\'s settings, conversation history may be stored by Easy-Peasy.AI and made available to us so we can respond to inquiries and improve the assistant. Please do not share passwords, payment details, or other sensitive information in the chat. Easy-Peasy.AI handles this information under its own [privacy policy](https://easy-peasy.ai/privacy-policy).' },
      { h3: '2.3 Cal.com booking' },
      { p: 'The booking section of the homepage uses Cal.com for appointment scheduling. The scheduling interface loads when you reach the booking section or select a booking link. Information you submit through it, such as your name, email address, and any notes, is processed by Cal.com to schedule the appointment and is made available to us so we can hold the meeting. Cal.com handles this information under its own [privacy policy](https://cal.com/privacy). If you prefer not to use Cal.com, you can request a call by email instead.' },
      { h3: '2.4 Email and free tools' },
      { p: 'If you email us, we receive the information you choose to send and use it to reply. The free tools on this website run in your browser. The SEO page checker requests the page address you enter directly from your browser; that request is not routed through a server we operate.' },
    ],
  },
  {
    id: 'seo-report',
    toc: 'Velonie Weekly SEO Report (Google Search Console data)',
    title: '3. Velonie Weekly SEO Report (Google Search Console data)',
    parts: [
      { p: 'Velonie Weekly SEO Report is an internal reporting application operated by Velonie Automation. It retrieves Google Search Console information for properties its owner has authorized and generates weekly SEO reports. It is not a public service, and it does not collect information from website visitors.' },
      { h3: '3.1 Information accessed' },
      { p: 'For the authorized Search Console properties, the application may access:' },
      {
        ul: [
          'Search queries',
          'Search clicks',
          'Search impressions',
          'Average click-through rate (CTR)',
          'Average search position',
          'Landing pages and website URLs',
          'Performance by country',
          'Performance by device',
          'Search performance by date',
          'Sitemap processing information, if this feature is enabled in the final implementation',
        ],
      },
      { h3: '3.2 How the information is used' },
      { p: 'The information is used only to:' },
      {
        ul: [
          'Generate weekly SEO reports',
          'Compare reporting periods',
          'Identify keyword opportunities',
          'Monitor search visibility',
          'Evaluate website performance',
          'Identify SEO improvement opportunities',
          'Deliver reports to the authorized email recipient',
        ],
      },
      { h3: '3.3 Google OAuth authorization' },
      { p: "The application uses Google OAuth. The account owner signs in with Google and grants access through Google's consent screen. The application is designed to request read-only access to Search Console data, along with the permission needed to send the report by email. It does not receive or collect Google passwords. Access can be revoked at any time through [Google Account Connections](https://myaccount.google.com/connections)." },
      { h3: '3.4 Data storage and retention' },
      { p: 'The application is designed to retrieve Search Console results when a report runs, process them in Google Apps Script, and deliver the report through Gmail. It is not designed to keep a separate database of Search Console data. Some information is still retained as part of how these Google services work:' },
      {
        ul: [
          "**Report emails:** each report contains Search Console data and remains in the sending account's Sent folder and the recipient's mailbox until deleted.",
          '**Configuration:** settings such as the Search Console property and the report recipient may be stored as Apps Script properties until changed or removed.',
          "**Execution records and logs:** Google Apps Script keeps records of script runs, and any log or error messages the script writes, according to Google's retention periods.",
          '**Authorization:** Google manages the OAuth authorization for the account that approved access until it is revoked.',
        ],
      },
      { p: 'If the application later saves report history or cached results (for example in Google Sheets), this policy will be updated to describe what is stored and for how long.' },
      { h3: '3.5 Data sharing' },
      { p: 'Search Console data is handled through Google services that provide authentication (Google OAuth), API access (Google Search Console API), script execution (Google Apps Script), and email delivery (Gmail). Reports are sent only to the authorized recipient. The application does not sell Search Console data, use it for advertising, or share it with other third parties.' },
      { h3: '3.6 Google API Services User Data Policy' },
      { p: "Velonie Weekly SEO Report's use and transfer of information received from Google APIs will adhere to the [Google API Services User Data Policy](https://developers.google.com/terms/api-services-user-data-policy), including the Limited Use requirements." },
    ],
  },
  {
    id: 'security',
    toc: 'Security',
    title: '4. Security',
    parts: [
      { p: 'We use reasonable measures to protect information, including:' },
      {
        ul: [
          'Google-managed sign-in and OAuth authorization, so passwords are never handled by the application',
          'HTTPS for this website and for requests to Google APIs',
          'Access to the reporting application and its Google account restricted to its owner',
          'Requesting read-only Search Console access rather than permission to change settings',
        ],
      },
      { p: 'No method of transmission or storage is completely secure, so we cannot guarantee absolute security.' },
    ],
  },
  {
    id: 'choices',
    toc: 'Your choices and revoking access',
    title: '5. Your choices and revoking access',
    parts: [
      {
        ul: [
          '**Analytics:** block cookies in your browser or install the [Google Analytics opt-out add-on](https://tools.google.com/dlpage/gaoptout).',
          '**Chat and booking:** both are optional. You can contact us by email instead.',
          '**Google account access:** remove Velonie Weekly SEO Report at [https://myaccount.google.com/connections](https://myaccount.google.com/connections). Revoking authorization prevents the application from accessing Google data in the future. It does not delete reports that were already delivered by email.',
          '**Questions or deletion requests:** email us about information we hold, such as booking details or messages you sent us.',
        ],
      },
    ],
  },
  {
    id: 'children',
    toc: "Children's privacy",
    title: "6. Children's privacy",
    parts: [
      { p: 'This website is intended for businesses and professionals, and Velonie Weekly SEO Report is an internal business reporting utility. Neither is directed to children, and we do not knowingly collect personal information from children. If you believe a child has provided information through the chat or booking tools, please contact us.' },
    ],
  },
  {
    id: 'updates',
    toc: 'Policy updates',
    title: '7. Policy updates',
    parts: [
      { p: 'We will update this policy when the website, the SEO reporting application, or our data practices change, including any change to the Google data the application accesses or how it is stored. The "Last updated" date at the top of this page shows when it last changed.' },
    ],
  },
  {
    id: 'contact',
    toc: 'Contact information',
    title: '8. Contact information',
    parts: [{ address: true }],
  },
]

function PartView({ part }: { part: Part }) {
  if ('p' in part) return <p>{renderRich(part.p)}</p>
  if ('ul' in part) return <RichList items={part.ul} />
  if ('scope' in part) return <p className="lg-scope">{renderRich(part.scope)}</p>
  if ('h3' in part) return <h3>{part.h3}</h3>
  return (
    <address className="lg-address">
      <strong>Velonie Automation</strong>
      <span>Email: {renderRich('[velonieb@gmail.com](mailto:velonieb@gmail.com)')}</span>
      <span>Website: {renderRich('[https://velonieautomation.com/](https://velonieautomation.com/)')}</span>
    </address>
  )
}

/** Splits a section's parts into the lead-in and one group per numbered subsection (h3). */
function groupParts(parts: Part[]) {
  const lead: Part[] = []
  const subs: { title: string; parts: Part[] }[] = []
  for (const part of parts) {
    if ('h3' in part) subs.push({ title: part.h3, parts: [] })
    else if (subs.length) subs[subs.length - 1].parts.push(part)
    else lead.push(part)
  }
  return { lead, subs }
}

function PolicyBody() {
  const [active, setActive] = useState<string | null>(null)

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return
    const els = sections.map((s) => document.getElementById(s.id)).filter((el): el is HTMLElement => !!el)
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (vis[0]) setActive(vis[0].target.id)
      },
      { rootMargin: '-20% 0px -65% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  return (
    <Section className="ds-legal-section">
      <div className="ds-legal ds-legal--toc">
        <nav className="ds-toc glass" aria-labelledby="toc-title">
          <h2 id="toc-title" className="ds-toc__title">
            On this page
          </h2>
          <ol>
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} aria-current={active === s.id ? 'location' : undefined}>
                  {s.toc}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="ds-legal__text">
          <p className="ds-legal__updated">
            Last updated: <time dateTime="2026-11-15">November 15, 2026</time>
          </p>
          {sections.map((s) => {
            const { lead, subs } = groupParts(s.parts)
            return (
              <section key={s.id} className="ds-legal__section" aria-labelledby={s.id}>
                <h2 id={s.id}>{s.title}</h2>
                {lead.map((part, i) => (
                  <PartView key={i} part={part} />
                ))}
                {subs.map((sub) => (
                  <div key={sub.title} className="ds-legal__sub">
                    <PartView part={{ h3: sub.title }} />
                    {sub.parts.map((part, i) => (
                      <PartView key={i} part={part} />
                    ))}
                  </div>
                ))}
              </section>
            )
          })}
        </div>
      </div>
    </Section>
  )
}

const content: PageContent = {
  hero: {
    breadcrumbs: [{ label: 'Portfolio', href: '/' }, { label: 'Privacy Policy' }],
    eyebrow: 'Legal',
    title: 'Privacy Policy',
    lede: 'This policy explains what information velonieautomation.com and the Velonie Weekly SEO Report application handle, why, and the choices you have.',
  },
  blocks: [{ type: 'custom', render: () => <PolicyBody /> }],
}

export default function PrivacyPolicyPage() {
  return <ContentPage content={content} />
}
