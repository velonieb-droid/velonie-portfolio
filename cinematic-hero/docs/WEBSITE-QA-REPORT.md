# Website QA Report (Phase 7)

**Date:** 2026-12-03.
**Build under test:** the preview static build (`npm run build`), served by `vite preview` on `http://127.0.0.1:4173/`. This is the same output GitHub Pages would serve, except for the noindex and analytics settings.
**Browser:** headless Chrome, driven over the DevTools protocol. WebGL2 was available.

## Summary

| Check | Result |
|---|---|
| TypeScript (`tsc -b`, tsgo 7.0) | **0 errors** |
| Lint (oxlint) | **0 errors**, 24 warnings. 12 are fast-refresh export hints; 9 are unused imports kept verbatim in the ported tool logic; 3 are deliberate setState-in-effect calls that keep prerendered HTML and hydration identical. |
| Tool logic tests (`npm test`, the live site's own suite) | **37/37 pass** |
| Static build (preview / production) | Both succeed; 19 routes prerendered; 76 original files copied unchanged |
| Static site check (`check-site.mjs`) | **Pass**, preview (1,395 internal references) and production (1,414) |
| Routes × viewports (19 × 7 = 133 loads) | **133/133 with no problems** |
| Hydration (unminified React, all routes at 1440 and 390) | **0 hydration errors**, 0 console errors |
| Client navigation | Pass. One step differs only when the tab's history is at Chrome's 50-entry cap (see below). |
| Free tools, functional | All 6 tools and the directory pass (see below) |
| Accessibility structure | Pass on all 19 routes |
| Text contrast (pixel-measured over the live WebGL background) | 1,515 text elements measured; see below |

## Route-by-route (7 viewports each: 1920×1080, 1440×900, 1280×800, 1024×768, 768×1024, 390×844, 360×800)

Each load is a direct request, the same as a refresh. Per load the script checked:

- the number of `<h1>`, JSON-LD and robots elements, and canvases
- duplicate ids, broken images and horizontal overflow
- console errors, exceptions and failed requests
- that the main content rendered
- that no `page_view` was sent on direct load (gtag config handles it)

| Route | Type | Pass | `<h1>` | JSON-LD | robots (preview) | Canvases | Max overflow (px) | Duplicate ids | Broken images | Main text (chars) |
|---|---|---|---|---|---|---|---|---|---|---|
| `/` | home | 7/7 | 1 | 1 | noindex, nofollow | 1 | 0 | 0 | 0 | 23,726 |
| `/hire-me/` | hire-me | 7/7 | 1 | 1 | noindex, nofollow | 1 | 0 | 0 | 0 | 5,442 |
| `/go-highlevel-automation-specialist/` | service | 7/7 | 1 | 1 | noindex, nofollow | 1 | 0 | 0 | 0 | 5,153 |
| `/ghl-crm-setup/` | service | 7/7 | 1 | 1 | noindex, nofollow | 1 | 0 | 0 | 0 | 3,578 |
| `/ghl-workflow-automation/` | service | 7/7 | 1 | 1 | noindex, nofollow | 1 | 0 | 0 | 0 | 3,724 |
| `/n8n-go-highlevel-integration/` | service | 7/7 | 1 | 1 | noindex, nofollow | 1 | 0 | 0 | 0 | 3,702 |
| `/ghl-systems-audit/` | service | 7/7 | 1 | 1 | noindex, nofollow | 1 | 0 | 0 | 0 | 3,614 |
| `/case-study-systems-audit.html` | case-study | 7/7 | 1 | 1 | noindex, nofollow | 1 | 0 | 0 | 0 | 4,073 |
| `/case-study-automation-build.html` | case-study | 7/7 | 1 | 1 | noindex, nofollow | 1 | 0 | 0 | 0 | 4,076 |
| `/case-study-google-ads-conversion-qa.html` | case-study | 7/7 | 1 | 1 | noindex, nofollow | 1 | 0 | 0 | 0 | 7,254 |
| `/tools/` | tools | 7/7 | 1 | 1 | noindex, nofollow | 1 | 0 | 0 | 0 | 2,102 |
| `/tools/seo-meta-generator/` | tool | 7/7 | 1 | 1 | noindex, nofollow | 1 | 0 | 0 | 0 | 6,241 |
| `/tools/faq-schema-generator/` | tool | 7/7 | 1 | 1 | noindex, nofollow | 1 | 0 | 0 | 0 | 3,473 |
| `/tools/ai-prompt-builder/` | tool | 7/7 | 1 | 1 | noindex, nofollow | 1 | 0 | 0 | 0 | 4,717 |
| `/tools/invoice-generator/` | tool | 7/7 | 1 | 1 | noindex, nofollow | 1 | 0 | 0 | 0 | 3,585 |
| `/tools/automation-roi-calculator/` | tool | 7/7 | 1 | 1 | noindex, nofollow | 1 | 0 | 0 | 0 | 5,886 |
| `/tools/sms-segment-calculator/` | tool | 7/7 | 1 | 1 | noindex, nofollow | 1 | 0 | 0 | 0 | 3,740 |
| `/seo-reporting.html` | app | 7/7 | 1 | 1 | noindex, nofollow | 1 | 0 | 0 | 0 | 2,380 |
| `/privacy-policy.html` | legal | 7/7 | 1 | 1 | noindex, nofollow | 1 | 0 | 0 | 0 | 8,895 |

The legacy redirect and the three noindex drafts load unchanged, with no console errors. They contain no GA4 code, so loading them in the preview sends nothing.

### Content parity with the live pages

Visible text of each original page's `<main>` was compared with the built page. Hire Me, the four GHL service pages, the SEO report page and the privacy policy contain every word of 5+ letters from the original. The remaining differences:

- **Specialist page:** the old video caption ("starts muted …") was replaced by the design-system player.
- **Case studies:** the old per-page footer (name, portfolio, LinkedIn, WhatsApp) is replaced by the shared footer, which carries the same links.
- **Tools:** the "missing" words are state messages that appear only in certain states, exactly as on the live pages (e.g. "You edited the prompt…", "No tools match…").
- **Homepage:** this is the cinematic homepage the owner approved in Phases 5–6 (see `PHASE-5-INVENTORY.md`), not a 1:1 copy.

## Client-side navigation

| Step | Result |
|---|---|
| Nav → `/tools/` → SMS tool → Back → Forward | Correct path, title, canonical, one JSON-LD block, one canvas (the same WebGL instance), focus moves to `<main>`, one `page_view` per navigation |
| Service → other service → Back | Scroll position restored (y = 1,600) |
| Footer → privacy policy → TOC anchor | Profile switches to `utility`; the anchor scrolls; no extra `page_view` for the hash |
| Privacy → home → Back | Returns to `/privacy-policy.html#introduction` at the same position |
| Nav CTA → `/#book` | Lands on the homepage booking section; sends `booking_intent` |
| Console during navigation | No errors or exceptions |

**Known browser behaviour:** when a tab already has 50 history entries (Chrome's cap), the second Back skipped one entry in the long QA session. The same thing happens with two plain `history.pushState` calls on a plain text page with no app code, so it is Chrome's history pruning, not the router. Normal visits are far below the cap.

## Free tools (functional)

All run in the browser with no network requests. Event checks used the in-memory preview analytics.

| Tool | Checked | Result |
|---|---|---|
| `/tools/` directory | Search, empty state, Clear search, live count | "1 of 6" for "invoice", empty state for no match, reset to "6 of 6" |
| Automation ROI Calculator | Load example → results | 624 h/yr, about 13.0 h/week, $20,352.00 benefit, $16,052.00 first-year net, 373 % ROI, 1.6-month payback. Copy and download work. Events: `tool_open`, `tool_generate`, `tool_copy`, `tool_download`. |
| SMS Segment Calculator | Example; replace typographic characters; emoji | UCS-2, 3 segments (67/segment) → GSM-7, 1 segment (160) after replacement; emoji switches to UCS-2. Download report works. |
| SEO Meta Tag Generator | Example; copy and download; paste-HTML page checker | Tags generated, the checker reads the pasted page. Events include `tool_analyze`. |
| FAQ Schema Generator | Example; add question; copy and download | Output parses as `FAQPage` with 2 questions |
| AI Prompt Builder | Objective → prompt; copy and download | Prompt built live; copy and download work |
| Invoice Generator | Default date, example, print and PDF, download, logo validation | Issue date set by the browser (today). Example total $1,305.50. `window.print` called and `tool_print` sent. `.html` download works. A `.txt` logo is rejected with "Use a PNG, JPG, WebP or GIF image." |

Copy was checked with the clipboard API stubbed, because headless Chrome refuses clipboard writes. Without the stub, the tools show their original fallback message, "Copy failed. Select the text and copy it manually." `tool_open` fires exactly once per page view, and `tool_generate` once.

## Accessibility

**Structure (all 19 routes, automated):**

- landmarks present, exactly one `<main>`, skip link target present, `lang` set
- no unnamed links or buttons, no image without `alt`, no unlabelled form control
- no heading-level skips, no dangling `aria-*` references

The homepage's duplicated marquee links are `aria-hidden` and `tabindex="-1"`, as intended.

**Keyboard and focus:**

- Client navigation moves focus to `<main>` and announces the page title in a live region.
- 60 real Tab presses were made on each of the invoice tool, the SMS tool, the privacy policy and a service page. Every focused element shows a focus ring.
  - The invoice tool's two date inputs had none, because Chrome focuses the inner date segments. Fixed with `:focus-within`.
- Tool status messages use polite live regions.

**Motion:** the Pause Motion control in the nav and footer, and the OS reduced-motion setting, both stop the WebGL background and decorative loops on every page. Content never depends on motion, and reveal-on-scroll content is visible without JS.

**Text contrast:** measured against the real rendered background with text hidden, at 1440 and 390, taking the brightest 5 % of background pixels as the worst case, on every non-home page at up to 6 scroll positions.

- Fixed during QA:
  - The hero note, form hints and tool filter chips measured 2.5–4.2:1 where an energy trail passes behind them. They now use brighter text, and the chips have a darker backing.
  - Re-measured: all pass.
- Remaining flags:
  - **Page `<h1>`s (5):** measurement artifacts. The gradient accent words use `background-clip: text`, which the text-hiding step cannot hide, so the "background" includes the bright letters themselves. Visually, white and blue text on dark navy.
  - **Hire Me, 390 px:** one eyebrow measured 3.85:1 at the moment an animated trail crossed behind it. It is transient (it moves between runs) and was not flagged in the previous run.
- The homepage was audited in Phase 6 and its sections are unchanged.

**Touch targets:** all buttons and controls are at least 44 px. The only elements under 24 px are standalone text links that are 20 px tall but 117–308 px wide (WCAG 2.5.8 spacing exception), inline links in running text, and visually hidden file inputs whose visible labels are the targets.

## Performance (measured, cold cache, preview build served locally)

No comparison with the live site was made: loading the live pages would send real GA4 hits. These are absolute measurements, not claims of improvement.

| Route | Viewport | Transfer (KB) | JS (KB) | CSS (KB) | Images (KB) | Requests | LCP (ms) | CLS | Frames > 20 ms while scrolling | p95 frame (ms) |
|---|---|---|---|---|---|---|---|---|---|---|
| `/` | 1440 | 8,874 | 265 | 26 | 8,555 | 30 | 3,440 | 0 | 0.8 % | 16.8 |
| `/go-highlevel-automation-specialist/` | 1440 | 4,717 | 246 | 16 | 4,446 | 18 | 264 | 0.009 | 0.4 % | 16.8 |
| `/case-study-systems-audit.html` | 1440 | 4,727 | 245 | 16 | 4,458 | 18 | 92 | 0.023 | 0.4 % | 16.8 |
| `/tools/` | 1440 | 4,697 | 244 | 18 | 4,429 | 15 | 104 | 0.010 | 0.4 % | 16.8 |
| `/tools/invoice-generator/` | 1440 | 4,708 | 252 | 18 | 4,429 | 17 | 136 | 0.001 | 0 % | 16.8 |
| `/privacy-policy.html` | 1440 | 4,699 | 246 | 16 | 4,429 | 15 | 108 | 0.003 | 0.4 % | 16.8 |
| `/` | 390 | 8,824 | 265 | 26 | 8,505 | 29 | 2,900 | 0 | 5.6 % | 33.2 |
| `/go-highlevel-automation-specialist/` | 390 | 4,717 | 246 | 16 | 4,446 | 18 | 144 | 0 | 0 % | 16.8 |
| `/case-study-systems-audit.html` | 390 | 4,727 | 245 | 16 | 4,458 | 18 | 168 | 0 | 0 % | 16.7 |
| `/tools/` | 390 | 4,697 | 244 | 18 | 4,429 | 15 | 92 | 0 | 0 % | 16.8 |
| `/tools/invoice-generator/` | 390 | 4,708 | 252 | 18 | 4,429 | 17 | 112 | 0 | 0 % | 16.8 |
| `/privacy-policy.html` | 390 | 4,699 | 246 | 16 | 4,429 | 15 | 108 | 0 | 0 % | 16.8 |

- **JS** (gzip over the wire) is about 100 KB for the app plus the route chunk, and about 140 KB for the lazily loaded Three.js background engine. The engine is shared by every page and downloaded once per visit.
- **Images on content pages:** about 4.3 MB per first visit. These are the shared background textures (two energy trails, the wave grid and the lens flare, about 1 MB PNG each) plus the 144 KB logo. They start loading after first paint (about 370 ms), so LCP is not affected, and later pages reuse them from cache. **Recommended:** web-optimised derivatives (WebP/AVIF) of these textures, keeping the originals. Not done in this phase; it needs approval.
- **Homepage:** unchanged from the approved Phase 6 design. Its LCP is the hero artwork; the mobile scroll frames were also measured in Phase 6.
- **Hydration fix found in QA:** in prerendered HTML, hero images could finish loading before hydration, so the entrance waited for its 2.5 s fallback. Fixed with `useImageReady`. The hero backdrop and stage are now ready about 0.85 s after navigation on the built site, versus about 1.2 s in dev.

## Homepage hero regression

At 1440 and 390, the built homepage was compared with the screenshots taken after the approved hero description change. Layout, artwork, stage, panels and background match. The only differences are the copy requested in the Phase 7 brief:

- eyebrow "CRM SYSTEMS • AI • AUTOMATION • WEBSITES"
- headline "From first inquiry to booked work."
- the new description
- "Book a Systems Call" / "Explore My Work"
- "Built with GoHighLevel • n8n • Zapier • WordPress"

## Production build verification

`npm run build:production` followed by `check-site.mjs --production`: pass.

- Every page has exactly one GA4 loader (`G-WBC8SXEGR3`), one `gtag('config')` and the chat loader. Checked by hand on 3 sample pages; `check-site` checks the GA4 loader on all 19.
- No robots meta is added, and the original `robots.txt` is kept.
- `dist/` was then rebuilt as a preview build, which is what is served locally now.

## Screenshots

QA screenshots were captured locally (`docs/qa-screenshots/`, not committed to the repository) for one route per page category at 1440 and 390:

- home, Hire Me, service, case study, tools index
- tool (invoice, SEO meta)
- app (SEO report), legal (privacy)

Screenshots of all 19 routes at both widths were also captured during the run.

## Release reconciliation (3 December 2026)

Before the release, the app was brought in line with changes made to the live site after the migration:

- The "Confidential Client" website card is removed (live since 27 November).
- About and Request Resume are removed from the site navigation (live since 18 November). Request Resume stays on the employer section, the footer and Hire Me.
- GA4: link events are sent once per click by the site-wide listener, only for trusted clicks, and `booking_intent` only for links marked `data-booking-cta` (live rule since 23 November). Every link to the booking section carries the marker; `check-site` fails the build if one does not. Buttons that add context (location, engagement, problem) pass it as `data-track-params`, merged into the single event.
