# SEO, AEO and Analytics Migration Map

The rule for this migration is that search engines and answer engines see the same metadata and structured data as today, with no duplicates.

## How head metadata is carried over

1. `npm run extract-seo` (`scripts/extract-seo.mjs`) reads the original HTML of each live page. It extracts `lang`, `<title>`, every `<meta>` (name/property), every `<link>` (canonical, icons, alternates) and every JSON-LD block, **verbatim**, into [`src/seo/legacyHead.json`](../src/seo/legacyHead.json).
2. [`src/seo/head.ts`](../src/seo/head.ts) turns that into tags:
   - The static build writes them into each prerendered file's `<head>`, so crawlers get them without running JS.
   - On client-side navigation, `applyHead()` removes the previous page's `[data-head]` tags and inserts the new page's. A page never keeps the previous page's title, canonical or JSON-LD.
3. `scripts/check-site.mjs` compares every built page against the originals:
   - title (exact)
   - description (present and unique)
   - canonical (exact)
   - number of `og:` and `twitter:` tags
   - JSON-LD (block count and deep equality)
   - exactly one robots meta
   - exactly one `<h1>`

Content was not rewritten for SEO. Visible headings, FAQ text and copy come from the live pages (see `WEBSITE-MIGRATION-INVENTORY.md`). The one homepage change is the positioning copy the owner approved for the cinematic hero.

## Per-route metadata

All 19 canonicals are absolute `https://velonieautomation.com/...` URLs and match the sitemap one-for-one. (`/website-development/` was added later, as the 20th route and sitemap entry; `check-site.mjs` now verifies that every indexable route is in the sitemap.) None of the originals has a robots meta (they are indexable by default).

| Route | Title (unchanged) | og / twitter tags | JSON-LD (unchanged) |
|---|---|---|---|
| `/` | GoHighLevel CRM & AI Automation Services \| Velonie Automation | 6 / 4 | `@graph`: WebSite + Person + FAQPage |
| `/hire-me/` | Hire Velonie \| CRM, AI Automation & Integrations | 5 / 1 | ProfilePage |
| `/go-highlevel-automation-specialist/` | GoHighLevel Automation Specialist \| Velonie Automation | 5 / 4 | Service + FAQPage + VideoObject |
| `/ghl-crm-setup/` | GoHighLevel CRM Setup Specialist \| Velonie Automation | 5 / 4 | Service + FAQPage |
| `/ghl-workflow-automation/` | GoHighLevel CRM Workflow Automation \| Velonie Automation | 5 / 4 | Service + FAQPage |
| `/n8n-go-highlevel-integration/` | n8n Automation Developer for GoHighLevel \| Velonie Automation | 5 / 4 | Service + FAQPage |
| `/ghl-systems-audit/` | GoHighLevel Systems Audit \| Velonie Automation | 5 / 4 | Service + FAQPage |
| `/case-study-systems-audit.html` | GoHighLevel Systems Audit Case Study \| Velonie Baluarte | 5 / 1 | Article + VideoObject |
| `/case-study-automation-build.html` | n8n + GoHighLevel Automation Case Study \| Velonie Baluarte | 5 / 1 | Article + VideoObject |
| `/case-study-google-ads-conversion-qa.html` | Google Ads Research & Conversion Tracking QA Case Study | 5 / 1 | Article + VideoObject |
| `/tools/` | Free Business, SEO and Automation Tools \| Velonie Automation | 6 / 4 | CollectionPage + BreadcrumbList |
| `/tools/seo-meta-generator/` | Free SEO Meta Tag Generator \| Velonie Automation | 6 / 4 | WebApplication + BreadcrumbList |
| `/tools/faq-schema-generator/` | Free FAQ Schema Generator (JSON-LD) \| Velonie Automation | 6 / 4 | WebApplication + BreadcrumbList |
| `/tools/ai-prompt-builder/` | Free AI Prompt Builder for ChatGPT \| Velonie Automation | 6 / 4 | WebApplication + BreadcrumbList |
| `/tools/invoice-generator/` | Free Invoice Generator with Logo and PDF \| Velonie Automation | 6 / 4 | WebApplication + BreadcrumbList |
| `/tools/automation-roi-calculator/` | Free Automation ROI Calculator \| Velonie Automation | 6 / 4 | WebApplication + BreadcrumbList |
| `/tools/sms-segment-calculator/` | Free SMS Segment and Cost Calculator \| Velonie Automation | 6 / 4 | WebApplication + BreadcrumbList |
| `/seo-reporting.html` | Velonie Weekly SEO Report \| Google Search Console Reporting | 6 / 4 | WebPage + BreadcrumbList |
| `/privacy-policy.html` | Privacy Policy \| Velonie Automation | 6 / 4 | WebPage + BreadcrumbList |

### Schema notes

- **Person and WebSite** are only on the homepage, as today. No other page adds a second Person or WebSite node, so there are no duplicates across the site.
- **FAQPage** blocks are reproduced exactly. The visible FAQ on each page is rendered from the live page's visible FAQ.
  - **Pre-existing mismatch on the live site:** the FAQPage JSON-LD on `/go-highlevel-automation-specialist/` does not match the visible FAQ on that same live page. It was kept verbatim (no schema rewriting without approval). Fixing it is a recommended follow-up.
- **VideoObject**: the referenced video files, posters, `contentUrl`, `thumbnailUrl` and `uploadDate` are unchanged, and the files are copied byte-for-byte to the same URLs. The pages render the same video with the same poster.
- **Article** blocks on the case studies are unchanged.

## Robots and indexing

| Build | robots meta per page | `robots.txt` | Analytics | Chat widget |
|---|---|---|---|---|
| Preview (`npm run build`, `npm run dev`) | `noindex, nofollow` added to every page | `Disallow: /` | Events recorded in memory only (`window.__previewEvents`); no network requests | Not loaded |
| Production (`npm run build:production`) | None added (originals have none) | Original | GA4 `G-WBC8SXEGR3` | `/assets/js/easy-peasy-chat.js` (as on the live site) |

`check-site.mjs` fails a preview build that contains `googletagmanager`/`gtag(`. It also fails a production build where any page lacks the GA4 snippet.

## GA4 events (same names, one implementation)

The live site defines the click classifier inline on each page. The React app installs it **once** (`installLinkTracking()` in [`src/analytics/index.ts`](../src/analytics/index.ts)) as a delegated listener on `document`. It survives client navigation, and it can never be attached twice.

| Event | Trigger | Parameters | Live site |
|---|---|---|---|
| `page_view` | GA4 config on first load. Client navigations send exactly one `page_view` after the new page commits. | `page_location`, `page_path`, `page_title` | yes (automatic on each full load) |
| `booking_intent` | Click on a Cal.com link or a `#book` link | `interaction_channel: booking`, `source_page`, `link_label` | yes |
| `generate_lead` | Cal.com reports a new booking (`bookingSuccessfulV2`) in the embedded calendar. Once per booking; one listener per page load (`src/analytics/bookingConversion.ts`). | `lead_source: portfolio_cal_embed`, `interaction_channel: booking`, `booking_status`, `source_page`. No personal data or booking id. | yes |
| `contact_click` | `mailto:` and WhatsApp links | `interaction_channel: email \| whatsapp`, `source_page`, `link_label` | yes |
| `resume_request_click` | `mailto:` with subject "Resume Request" (1 s double-click guard) | `interaction_channel: resume`, `source_page`, `link_label` | yes |
| `service_interest_click` | Links to the 5 service pages | `interaction_channel: service_page`, `source_page`, `link_label` | yes |
| `free_tools_click` | Elements with `data-ft-loc` (homepage Free Tools strip) | `source_page`, `link_location`, `tool_id` | yes (homepage) |
| `hero_cta_click` | Hero CTA buttons (`data-hero-cta`) | `cta_name`, `source_page` | yes (homepage) |
| `portfolio_video_start` | First play of each video element | `video_title`, `video_provider`, `video_context`, `source_page` | yes |
| `how_i_solve_it_tab` | Tab change in "How I solve it" | `tab` | yes |
| `how_i_solve_it_video_play` | Play in "How I solve it" | `video` | yes |
| `tool_open`, `tool_generate`, `tool_copy`, `tool_download`, `tool_print`, `tool_analyze` | Free tools (`createToolTracker(toolId)`). `tool_open` fires once per page view, guarded against StrictMode double effects. `tool_generate` fires once per page view. | `tool_id` (plus `analyze_source` for the analyzer). Nothing the visitor typed is ever sent. | yes |
| `web_studio_click` | Click on a link to Velonie Web Studio (`data-web-studio`, rendered by `components/ui/WebStudioLink.tsx`). Trusted clicks only, 1 s double-click guard. | `location`: `navigation \| service_card \| website_development \| footer \| homepage_section`. Nothing else. | no (added 12 December 2026) |

Links to the studio carry no `utm_` values: they would replace the visitor's original acquisition source. They use `rel="noopener"` without `noreferrer`, so the studio sees this site as the referrer.

The migration itself invented no event names. The one behavioural difference: the Google Ads case study had no click tracking on the live site. It now gets the same delegated classifier as every other page, so its booking and contact links send the same events.

## Things that need the owner's attention

1. The FAQPage schema and visible FAQ mismatch on `/go-highlevel-automation-specialist/` (pre-existing).
2. `sitemap.xml` `<lastmod>` dates should be updated when the redesign is released (see `GITHUB-PAGES-DEPLOYMENT-PLAN.md`).
3. The `og:image` / `twitter:image` URLs point at the existing images. A new social image for the cinematic design is optional and was not created.

### Pending after the booking tracking fix (12 December 2026)

4. **GA4 verification.** `generate_lead` was tested with mocked Cal.com events only. After the next deployment, confirm in GA4 DebugView or Realtime that it arrives, and that it is marked as a key event. This needs one real booking approved by the owner. Embedded-calendar bookings made between the React release (3 December 2026) and that deployment were not recorded as leads.
5. **Privacy policy wording.** Section 2.3 says the scheduling interface loads when the visitor reaches the booking section or selects a booking link. It now loads only when the visitor presses the button in that section. The policy text needs the owner's approval to change. Whether GA4 should wait for visitor consent is also still to be decided.
6. **Local previews and analytics (solved 12 December 2026).** `npm run preview` sends a Content-Security-Policy header (`scripts/localPreviewGuard.ts`) that makes the browser refuse the GA4 tag and the chat widget, even for a production build. The built files and the live site are unaffected. This covers `npm run preview` only: another static server would load both. A booking made in any local preview is still real.
