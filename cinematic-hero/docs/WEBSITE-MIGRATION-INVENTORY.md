# Website Migration Inventory

Source: the repository `velonieb-droid/velonie-portfolio` on branch `feat/seo-reporting-privacy-20261115` at commit `b2784da`. That branch is one commit ahead of `main` and adds `privacy-policy.html` and `seo-reporting.html`. Pages were discovered from `git ls-files '*.html'`, `sitemap.xml` and every internal link.

## Totals

| | Count |
|---|---|
| HTML files in the repository (outside `cinematic-hero/`) | 23 |
| Public, indexable routes (all in `sitemap.xml`) | **19** |
| Migrated to React (prerendered at the same URL) | **19** |
| Kept as original files (legacy redirect + noindex drafts) | 4 |
| Website Design gallery or niche demo pages in this repository | 0 (see "Not found") |

## Migrated routes

| Route | Original size | React module | Main content and functionality carried over |
|---|---|---|---|
| `/` | 215 KB | `pages/Home/HomePage.tsx` | The approved cinematic homepage (Phases 1–6). |
| `/hire-me/` | 18 KB | `pages/HireMe/HireMePage.tsx` | Profile, services and engagement copy; booking, email and resume CTAs; ProfilePage schema. |
| `/go-highlevel-automation-specialist/` | 28 KB | `pages/Services/pages/GhlSpecialistPage.tsx` | Service copy, explainer video and poster (VideoObject), FAQ, related services and case studies. |
| `/ghl-crm-setup/` | 20 KB | `…/GhlCrmSetupPage.tsx` | Service copy, deliverables, FAQ, CTAs. |
| `/ghl-workflow-automation/` | 20 KB | `…/GhlWorkflowAutomationPage.tsx` | Same structure. |
| `/n8n-go-highlevel-integration/` | 20 KB | `…/N8nGhlIntegrationPage.tsx` | Same structure. |
| `/ghl-systems-audit/` | 20 KB | `…/GhlSystemsAuditPage.tsx` | Same structure. |
| `/case-study-systems-audit.html` | 30 KB | `pages/CaseStudies/pages/SystemsAuditCasePage.tsx` | Context, findings with status badges, screenshots gallery, 30 s video and poster, CTA. |
| `/case-study-automation-build.html` | 35 KB | `…/AutomationBuildCasePage.tsx` | Build walkthrough, n8n/GHL screenshots, video, CTA. |
| `/case-study-google-ads-conversion-qa.html` | 21 KB | `…/GoogleAdsCasePage.tsx` | Research and QA findings, confidential video, CTA. |
| `/tools/` | 12 KB | `pages/Tools/ToolsIndexPage.tsx` | Directory with search, category filters (aria-pressed), live count, empty state and clear; the "why different" section. |
| `/tools/seo-meta-generator/` | 18 KB | `pages/Tools/pages/SeoMetaGeneratorPage.tsx` | Meta tag generator, SERP and social previews, page checker/analyzer, copy and download. |
| `/tools/faq-schema-generator/` | 9 KB | `…/FaqSchemaGeneratorPage.tsx` | FAQ editor, JSON-LD output, validation, copy and download. |
| `/tools/ai-prompt-builder/` | 13 KB | `…/AiPromptBuilderPage.tsx` | Templates, fields, generated prompt, copy and download. |
| `/tools/invoice-generator/` | 14 KB | `…/InvoiceGeneratorPage.tsx` | Line items, tax and discount, logo upload (type and size limits), live invoice paper, print/PDF, local draft. |
| `/tools/automation-roi-calculator/` | 15 KB | `…/AutomationRoiCalculatorPage.tsx` | Task rows with presets, live ROI/payback, bars, summary, copy and download, example data. |
| `/tools/sms-segment-calculator/` | 12 KB | `…/SmsSegmentCalculatorPage.tsx` | GSM-7/UCS-2 detection, segments, cost, typographic-character replacement, split view, copy and download. |
| `/seo-reporting.html` | 10 KB | `pages/Legal/SeoReportingPage.tsx` | App description, how it works, data and privacy, privacy policy link, contact (Google OAuth verification page). |
| `/privacy-policy.html` | 17 KB | `pages/Legal/PrivacyPolicyPage.tsx` | All 8 sections and subsections verbatim, the original section ids, "On this page" TOC, Last updated date, contact address. |

Tool calculations and generators use the live site's own JavaScript logic, ported verbatim to `src/pages/Tools/logic/*.ts`. They are checked by the live site's own unit tests (37/37 pass).

## Not migrated, and why

| URL / item | Reason |
|---|---|
| `/n8n-gohighlevel-integration/` | Legacy redirect (noindex). Its 629-byte original is copied unchanged so old links keep redirecting. |
| `/indexnew.html`, `/profile-card-v2.html`, `/assets/index.html` | Older homepage drafts, noindex with canonical → `/`. Not part of the public site. Copied unchanged; whether to delete them is the owner's decision. |
| Website Design gallery / niche demo sites (HVAC, dental, hospitality, plumbing …) | **Not found in this repository.** Separate projects (`velonie-hospitality-template`, `velonie-plumbing-template`, `velonie-web-studio`) exist locally in `D:\Velonie Web Studio\`, but they have no remote and are not linked from the live site. They were also protected from modification earlier in this project. Nothing was invented, and they were not touched. The homepage's existing "Live websites" section still links to the client sites the live homepage links to (each keeps its own branding, since they are external). |
| Laptop visual in the hero | Removed in an earlier phase at the owner's request; it stays removed. |

## Differences from the live pages (deliberate or noted)

| Page | Difference | Why |
|---|---|---|
| All pages | One shared navigation and footer (Resources column: Free Tools, Velonie Weekly SEO Report, Privacy Policy, GitHub), the Pause Motion control and the shared background | Required by the brief (one design system). |
| All pages | Internal links open in the same tab. External links open in a new tab with a visually hidden "(opens in a new tab)" label. | Consistent behaviour across the site. Some live pages opened internal pages in new tabs, and the privacy policy opened external links in the same tab. |
| `/go-highlevel-automation-specialist/` | The video caption "starts muted" was dropped | The design-system player shows its own controls. |
| Case studies | The page-specific WhatsApp text parameter in the old footer is not reproduced | The old per-page footer chrome is replaced by the shared footer. |
| `/case-study-google-ads-conversion-qa.html` | Booking and contact links now send the standard GA4 events | The live page had no click tracking. |
| `/case-study-systems-audit.html` | Status chips show "proposed" | The live markup used a `fixed` class, but the live text says the changes are proposed. The text wins. |
| Tool pages | A "More free tools" section lists the other tools (names and descriptions from the existing homepage Free Tools strip) | Cross-navigation between tools. No new copy. |
| Privacy policy | "Last updated" moved from the page header to the top of the text column | Layout. Date and wording unchanged. |
| Homepage | New positioning copy (eyebrow, headline, description, CTAs, tech line) | Approved by the owner in this phase. |

## Pre-existing issues found on the live site (not fixed; owner's decision)

1. `/go-highlevel-automation-specialist/`: the FAQPage JSON-LD does not match the visible FAQ.
2. Some image `width`/`height` attributes on the live case studies differ from the real image dimensions. The React pages use the live values for the aspect ratio. The files are unchanged.
3. ROI calculator example: the task name "Following up new leads by hand" does not exactly match the preset "Following up new leads". This is harmless.
