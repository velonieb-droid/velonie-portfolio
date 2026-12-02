import { media } from '../../../content/media'
import { relatedCaseStudiesBlock } from '../../../design-system/templates'
import type { PageContent } from '../../../design-system/types'

/** Copy migrated verbatim from the live case-study-google-ads-conversion-qa.html. */
export const PATH = '/case-study-google-ads-conversion-qa.html'

const video = media.cases.ads

export const googleAdsContent: PageContent = {
  hero: {
    eyebrow: 'Case Study / Google Ads / Conversion Architecture',
    status: { label: 'Research and proposal completed; tracking remediation pending', tone: 'research' },
    title: 'Confidential Engagement:',
    titleAccent: 'Google Ads research, conversion tracking and booking-flow QA.',
    lede: 'I researched paid-search opportunities for a confidential U.S. business services client, audited its existing Search campaign and traced how ad traffic should become a measurable booking in GoHighLevel. The work connected keyword strategy with hands-on Google Tag Manager, GA4 and calendar validation before recommending additional ad spend.',
    meta: [
      { label: 'Client', value: 'Confidential U.S. business services firm' },
      { label: 'Role', value: 'PPC Research & Conversion QA' },
      { label: 'Period', value: '2026' },
      { label: 'Stack', value: 'Google Ads, Keyword Planner, GTM, GA4, GoHighLevel' },
    ],
    note: '30-second walkthrough of this case study',
    media: {
      video: {
        src: video.src,
        type: video.type,
        poster: video.poster.src,
        posterWidth: video.poster.width,
        posterHeight: video.poster.height,
        label: '30-second walkthrough of this confidential case study: the search-to-verified-booking QA process, research direction and pre-launch status; GHL attribution issues remain pending',
        aspect: '9/16',
      },
    },
  },
  blocks: [
    {
      type: 'callout',
      variant: 'status',
      atmos: 'page',
      body: '**Status: Research and proposal completed; tracking remediation pending.** A controlled AI receptionist service Search pilot was proposed, not launched. The website and booking experience were reviewed and refined, but no Google Ads campaign settings, GTM tracking configuration or CRM automations were changed as part of this research.',
    },
    {
      type: 'cards',
      id: 'scope',
      eyebrow: '01 / Business problem & my role',
      title: 'Find qualified demand without treating every conversion as a lead.',
      intro: 'The client is a U.S.-based business services firm offering marketing, CRM automation, websites and AI receptionist solutions. The assignment was to compare paid-search opportunities, investigate the existing campaign and establish whether a booking could be attributed to an ad click before requesting new spend.',
      columns: 3,
      atmos: 'services',
      items: [
        {
          title: 'Search strategy',
          body: 'Researched five regional U.S. service categories and compared national demand for AI receptionist, PPC management and CRM automation using Keyword Planner forecasts.',
        },
        {
          title: 'Campaign diagnostics',
          body: 'Reviewed Search terms, negative-keyword opportunities, Auction Insights, ad relevance, Quality Scores, impression-share losses and landing-page alignment.',
        },
        {
          title: 'Measurement QA',
          body: 'Investigated Google Ads conversion actions, GTM and GA4 events, GHL direct-booking behavior, referral parameters and CRM-to-Ads reporting gaps.',
        },
      ],
    },
    {
      type: 'flow',
      id: 'approach',
      eyebrow: '02 / Audit methodology',
      title: 'Follow the entire journey from search intent to a verified appointment.',
      atmos: 'process',
      label: 'Lead attribution audit sequence',
      illustrative: false,
      nodes: [
        { stage: '01', label: 'Search term / ad click' },
        { stage: '02', label: 'Landing page' },
        { stage: '03', label: 'GTM / GA4 event' },
        { stage: '04', label: 'GHL booking' },
        { stage: '05', label: 'Qualified lead' },
        { stage: '06', label: 'Attributable customer' },
      ],
      note: 'Each step needs its own evidence. A button click or GA4 event is not proof of a completed appointment; a CRM stage is not proof of collected revenue. Full click-to-customer attribution remains unverified.',
    },
    {
      // id "findings" is linked from the homepage (case-study-google-ads-conversion-qa.html#findings).
      type: 'cards',
      id: 'findings',
      eyebrow: '03 / Research & technical findings',
      title: 'What I investigated and what the evidence showed.',
      columns: 2,
      atmos: 'cases',
      items: [
        {
          tag: 'Keyword Planner / Forecasts',
          title: 'Local versus national opportunity',
          body: "Compared regional and US-wide search demand and forecast assumptions across the client's service lines. AI receptionist service became the leading candidate for a limited national pilot, subject to offer economics, budget and owner approval. Forecasts were treated as estimates, not guaranteed leads.",
        },
        {
          tag: 'Existing Search campaign',
          title: 'Query quality, competition and ad relevance',
          body: 'Reviewed campaign performance alongside actual search-query themes, existing negatives, Auction Insights, impression-share constraints, Quality Scores and landing-page experience. The analysis helped frame whether improving the existing campaign or testing a separate service-specific campaign would be more appropriate.',
        },
        {
          tag: 'GTM Preview / GA4 DebugView',
          title: 'A booking-intent event was observed',
          body: 'Confirmed Google Ads auto-tagging and the Ads-to-GA4 account link, then observed the `book_discovery_call` event in GTM Preview and GA4 DebugView. This verified an event path, not that an appointment was actually booked or attributed to a Google ad.',
        },
        {
          tag: 'GHL Direct Booking',
          title: 'The calendar path worked; attribution still had gaps',
          body: 'Checked AI receptionist booking CTAs, the direct GHL calendar, booking form, staff assignment, notifications and confirmation routing. The CTAs reached the intended booking flow, but passing ad identifiers and UTM parameters into that external calendar and tying events to completed appointments still required a validated fix.',
        },
        {
          tag: 'Google Ads / CRM conversions',
          title: 'Tag and offline-conversion integrity needed repair',
          body: 'Reviewed GTM tag coverage, legacy booking-event behavior and CRM-to-Google Ads conversion diagnostics. The audit identified configuration and deduplication risks. API events reported as sent were not treated as accepted, matched or attributable Google Ads conversions.',
        },
        {
          tag: 'AI receptionist landing page / Mobile',
          title: 'Booking UX and mobile presentation',
          body: 'Worked on the AI receptionist landing experience, including mobile video playback and responsive presentation, and verified updated booking redirects. Performance and end-to-end conversion reliability still needed additional QA before campaign activation.',
        },
      ],
    },
    {
      type: 'cards',
      id: 'deliverables',
      eyebrow: '04 / Deliverables & remaining work',
      title: 'A documented recommendation and a concrete pre-launch QA list.',
      columns: 2,
      atmos: 'cases',
      items: [
        {
          title: 'Completed or observed',
          list: [
            'Local and national keyword forecasts and service-intent comparisons.',
            'Existing Search campaign, Search terms, negatives, Auction Insights and ad-quality review.',
            'Ads auto-tagging and GA4 link checks; event observation in GTM Preview and GA4 DebugView.',
            'GHL direct-booking CTA and calendar settings QA, plus AI receptionist mobile experience improvements.',
            'Client-facing proposal comparing existing Search optimization with a conditional AI receptionist pilot.',
          ],
        },
        {
          title: 'Pending validation / approval',
          list: [
            'Reliable GCLID/UTM transfer from the landing page to direct GHL booking.',
            'Appointment-level event validation, legacy conversion safeguards and deduplication.',
            'Offline CRM-to-Google Ads conversion configuration and acceptance checks.',
            'Approved offer economics, spend cap and explicit campaign go/no-go decision.',
            'Any new campaign launch, post-launch lead results, customer acquisition or ROAS claim.',
          ],
        },
      ],
    },
    {
      type: 'cards',
      id: 'outcome',
      eyebrow: '05 / Value of the work',
      title: 'The outcome was clearer decisions and fewer measurement assumptions.',
      intro: 'The project produced a research-backed campaign direction, an audit of the current Search setup and a prioritized list of conversion-tracking issues that should be resolved before optimizing for bookings. Rather than reporting hypothetical revenue or mixing clicks with qualified leads, the proposal kept observed account data, forecast scenarios and unverified attribution separate.',
      columns: 2,
      atmos: 'about',
      items: [
        {
          title: 'Marketing & analytics skills',
          body: 'Google Ads Search, Keyword Planner, search-query analysis, Auction Insights, campaign diagnostics, GTM, GA4, event QA and landing-page conversion review.',
        },
        {
          title: 'CRM & systems skills',
          body: 'GoHighLevel direct booking, lead-source continuity, CRM conversion mapping, Voice AI intake, appointment validation, attribution boundaries and safe pre-launch QA.',
        },
      ],
    },
    {
      type: 'callout',
      variant: 'info',
      atmos: 'about',
      body: 'This is a research and pre-launch QA case study, not a claim that a new campaign generated leads or revenue. Account credentials, customer information and restricted operational details are intentionally omitted.',
    },
    {
      type: 'cta',
      eyebrow: 'Discuss your lead-to-booking system',
      title: 'Need Google Ads research that also checks what happens after the click?',
      body: 'I can help investigate search intent and campaign diagnostics, review GTM/GA4 conversion signals, and trace the booking handoff into your CRM. Recommendations are based on what the account and tests actually support.',
      actions: [
        { label: 'Book a Systems Call', href: '/#book', variant: 'primary' },
        { label: 'See Other Case Studies', href: '/#projects', variant: 'secondary' },
        { label: 'Email Me', href: 'mailto:velonieb@gmail.com?subject=Google%20Ads%20and%20CRM%20Audit', variant: 'secondary' },
      ],
    },
    relatedCaseStudiesBlock(PATH),
  ],
}
