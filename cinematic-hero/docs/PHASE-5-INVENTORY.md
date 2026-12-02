# Phase 5: Homepage inventory and migration record

Source of truth: the local repository's `index.html` (live at velonieautomation.com),
inspected 2026-12-02. Every section below was migrated into this preview with its
copy, links, status labels and disclaimers preserved. Nothing in the live site
was modified.

## 1. Section inventory

| # | Live section (id) | Existing heading | Media | CTAs / destinations | Interactivity (live) | Analytics (live) | React component | UX change |
|---|---|---|---|---|---|---|---|---|
| 0 | Hero (no id, inside `#top`) | "Turn disconnected tools and manual work into a connected business system." | `velonie-hero-vertical-30s` reel + poster | #how-i-solve-it, tools/, #book, Email, WhatsApp | reel sound toggle, "Watch My Intro" | `hero_cta_click`, `free_tools_click` | `HeroSection` (approved cinematic hero) | Replaced by the approved hero; the old H1 is retired. The reel moved to the Introduction section. |
| 1 | Free Tools strip (inside hero) | (strip, no heading) | none | tools/ + 6 tool pages | CSS marquee | `free_tools_click` | `FreeToolsSection` (`#free-tools`, new id) | Illuminated marquee with pause control and real per-tool links |
| 2 | How I solve it (`#how-i-solve-it`) | Your Business Problems. My Solutions. | 6 × mp4 + webp poster + vtt captions | case studies, service pages | ARIA tabs | `how_i_solve_it_tab`, `how_i_solve_it_video_play` | `SystemsLabSection` | Systems Lab: tabs drive problem, steps, tech, outcome, illustrative INPUT→QA flow, on-demand video |
| 3 | Featured evidence (`#featured-work`) | Real work. Specific scope. Clear status. | none on homepage (3 × 30-s case videos/posters reused from the case-study pages) | 3 case-study pages | fade-in | none | `FeaturedCaseStudiesSection` | Editorial rows, portrait video frames, expandable scope & status |
| 4 | Intro video (`#intro-video`) + stats bar | What I do, in under a minute. | `velonie-intro.mp4` + poster | (download fallback) | native video; old modal used a Google Drive iframe (no longer the primary path) | `portfolio_video_start` | `IntroductionSection` | Cinematic screen, poster-first lazy player, count-up only on 6+ / 4+ |
| 5 | Audience pathways (no id, aria-label) | Need a system you can trust? / Looking for a technical problem-solver? | none | #book, hire-me/, mailto resume | none | `contact_click` | `VisitorPathwaysSection` (`#pathways`, new id) | Two distinct routes into existing service pages / sections |
| 6 | Projects (`#projects`) | CRM, automation and website projects I have worked on. | none (SVG flows) | 2 case-study links | `<details>` archive | none | `ProjectsSection` | Filters + index + featured detail; status kinds colour-coded |
| 7 | Sample works (`#sample-works`) | Real builds, live systems. | 5 webp screenshots | "View Full" (image in new tab) | prev/next carousel | none | `SampleWorksSection` | Snap carousel + native `<dialog>` lightbox |
| 8 | Live work (`#works`) | Sites and systems I've personally built. | none (CSS browser covers) | 7 live sites + 1 AI build link | carousel | none | `LiveWebsitesSection` | Browser-frame cards; confidential client unidentified |
| 9 | What I do (`#roles`) | CRM expertise, cross-platform automation and practical AI integration. | none | 5 service pages, #projects | none | `service_interest_click` | `ServicesSection` (`ServiceExplorer`) | Vertical-tab explorer with animated workflow diagram |
| 10 | SEO / analytics (`#marketing-analytics`) | Finding visitors matters. So does knowing what happens after the click. | none | audit page, case study (#findings) | none | `service_interest_click` | `MarketingAnalyticsSection` | Explorer with an illustrative checkpoint funnel |
| 11 | Why clients hire me (`#why`) | I check the workflow before changing it. | none | none | none | none | `ReliabilitySection` | Verification consoles (sequential checks, "Run check again") |
| 12 | How I work (`#process`) | Discover. Build. Test. Document. | none | none | none | none | `ProcessSection` | Scroll-linked illuminated timeline (no scroll hijack) |
| 13 | Packages (`#packages`) | Three engagements. Pick the one that matches where you are. | none | #book ×3 | none | `booking_intent` | `EngagementSection` | Per-card tabs: who it's for / deliverables / timing |
| 14 | Stack (`#stack`) | Tools: and the habit behind them. | none | none | none | none | `TechnologyStackSection` | Ecosystem ring; official logos only where supplied |
| 15 | About (`#about`) | CRM and automation, backed by real technical project experience. | none (old site: no portrait in section) | none | none | none | `AboutSection` | Approved hero portrait reused (cached) |
| 16 | Career story (`#background`) | From engineering project delivery to digital systems. | none | none | none | none | `CareerTimelineSection` | Selectable chronological timeline |
| 17 | FAQ (`#faq`) | Common questions before starting a project. | none | none | `<details>` | none (FAQPage JSON-LD) | `FAQSection` | Animated accessible accordion |
| 18 | Book (`#book`) | Review your lead follow-up in a 20-minute call. | none | Cal.com `velonie-baluarte/systems-call` inline, Email for times | Cal.com embed on load | `generate_lead` on `bookingSuccessfulV2` | `BookingSection` | Calendar loads only on request (labelled live) |
| 19 | Contact (`#contact`) | Still chasing inquiries and booking updates manually? | none | #book, WhatsApp, Email | none | `contact_click` | `ContactSection` | Cinematic closing CTA (CSS atmosphere) |
| — | Header / nav | (logo + menus) | `vab-logo-144.webp` | Work, Services ▾ (5), Case Studies ▾ (3), Free Tools, For Employers, Contact, Book a call (About and Request Resume removed, as on the live site) | mobile toggle | — | `SiteNavigation` | Fixed nav, active section, dropdowns, accessible mobile menu |
| — | Footer | — | logo | Email, For Employers, Free Tools, LinkedIn, WhatsApp, Request Resume | — | — | `SiteFooter` | Adds service + case-study columns and the preview notice |
| — | Sticky mobile CTA | "Losing leads to slow follow-up?" | — | #book | appears after hero, hides at #book | — | `StickyCta` | Same behaviour (also hides at #contact) |
| — | Easy-Peasy chat widget | — | — | — | `assets/js/easy-peasy-chat.js` | — | not migrated (out of scope for the preview) | Reconcile at integration |

## 2. Items flagged for the owner's review

1. **Project status not stated on the live site:** *GHL CRM & Lead Follow-Up System*,
   *Consultation Funnel + AI Content System*, *Website + Booking + CRM Automation*.
   Their live labels ("CRM lead-handling flow", "Content and booking workflow",
   "Booking coordination") are shown verbatim; the index marks them "System overview ·
   status not stated" instead of inventing a delivery status. Please confirm each status.
2. **Featured-case status chips** are condensed from each case's own note
   ("Audit findings & proposed remediation", "Built · redacted screenshots in case study",
   "Proposed pilot pending approval"); the full original note is shown verbatim under
   "Scope & status".
3. **Conversation AI Bot** links to `sarahdevidohealth.com/homepage` (as on the live site).
   It is not labelled a demonstration because the live copy does not say so. Confirm the
   link is still appropriate to show publicly.
4. **New microcopy** (no new claims): "Six browser-based tools, free to use.",
   "Discuss this problem on a call", tab labels, "Illustrative workflow…" notes,
   pathway route descriptions (taken from the live nav descriptions).
5. **Stack "Analytics & Search" group** is new grouping; its tools (GA4, Search Console,
   GTM, Google Ads, Keyword Planner) all appear elsewhere on the live homepage, but the
   sentence describing the group is composed.
6. **Old hero H1 retired** in favour of the approved hero copy; the 30-second reel and
   its description were kept in the Introduction section.
7. **Laptop:** the Phase 5 brief lists "Laptop" under hero elements to preserve, but it
   was removed earlier at the owner's explicit request; it remains removed (asset
   untouched in `assets/vab-cinematic-hero/foreground/laptop/`).
8. **Cal.com brand colour** changed from the live green (`#1fe47a`) to Electric Blue
   (`#086EFF`) to match the new palette.

## 3. Reconcile before production integration

- **Rendering & SEO:** this preview is client-rendered. The live page is static HTML
  with real text for crawlers. Integration needs pre-rendering/SSG (or a static export)
  so headings and copy exist in the initial HTML.
- **Metadata to carry over:** `<title>`, meta description, canonical
  `https://velonieautomation.com/`, Open Graph + Twitter card
  (`automation-portfolio-hero-og.jpg`), `theme-color` (live `#060e0a` → new navy),
  Google site verification meta, favicon.
- **Structured data:** JSON-LD `WebSite`, `Person`, `FAQPage` (FAQ text is unchanged).
- **Remove preview-only settings:** `noindex, nofollow`, the footer "Local preview" notice,
  the debug panel / `window.__fx` (already excluded from production builds), the
  click-to-load booking gate (decide: keep gated or embed directly).
- **GA4 (`G-WBC8SXEGR3`):** swap `src/lib/analytics.ts` for gtag. Event names already match:
  `hero_cta_click`, `free_tools_click`, `service_interest_click`, `contact_click`,
  `booking_intent`, `how_i_solve_it_tab`, `how_i_solve_it_video_play`,
  `portfolio_video_start`, and `generate_lead` on Cal.com `bookingSuccessfulV2`
  (de-duplicated by booking uid, no PII), which needs re-adding to `mountCalInline`.
- **Links:** set `SITE_ORIGIN` to `''` in `src/config/links.ts`.
- **New section ids:** `#free-tools`, `#pathways` (all original ids are preserved).
- **Chat widget:** decide whether to load `easy-peasy-chat.js` on the new homepage.
- **Images:** the approved hero's original PNGs dominate the transfer (~12 MB initial
  after de-duplication). Web-optimised derivatives are still required.
