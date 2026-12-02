# URL Preservation Map

Every public URL of velonieautomation.com keeps its exact path in the React build.
The source of truth is [`src/app/routeManifest.ts`](../src/app/routeManifest.ts). `scripts/check-site.mjs` checks that each output file exists and that every internal link resolves.

The static build (`npm run build`) writes one real HTML file per route at the same path GitHub Pages serves today. Directory routes keep their trailing slash (`/tools/` → `tools/index.html`). `.html` routes keep their extension. Nothing depends on a 404 fallback or server rewrites.

## React routes (19, all listed in `sitemap.xml`)

| # | Live URL | Output file | Page type | Background profile | Original source file |
|---|---|---|---|---|---|
| 1 | `/` | `index.html` | home | home (full cinematic) | `index.html` |
| 2 | `/hire-me/` | `hire-me/index.html` | hire-me | content | `hire-me/index.html` |
| 3 | `/go-highlevel-automation-specialist/` | `go-highlevel-automation-specialist/index.html` | service | content | same path |
| 4 | `/ghl-crm-setup/` | `ghl-crm-setup/index.html` | service | content | same path |
| 5 | `/ghl-workflow-automation/` | `ghl-workflow-automation/index.html` | service | content | same path |
| 6 | `/n8n-go-highlevel-integration/` | `n8n-go-highlevel-integration/index.html` | service | content | same path |
| 7 | `/ghl-systems-audit/` | `ghl-systems-audit/index.html` | service | content | same path |
| 8 | `/case-study-systems-audit.html` | `case-study-systems-audit.html` | case-study | content | same path |
| 9 | `/case-study-automation-build.html` | `case-study-automation-build.html` | case-study | content | same path |
| 10 | `/case-study-google-ads-conversion-qa.html` | `case-study-google-ads-conversion-qa.html` | case-study | content | same path |
| 11 | `/tools/` | `tools/index.html` | tools | content | `tools/index.html` |
| 12 | `/tools/seo-meta-generator/` | `tools/seo-meta-generator/index.html` | tool | utility | same path |
| 13 | `/tools/faq-schema-generator/` | `tools/faq-schema-generator/index.html` | tool | utility | same path |
| 14 | `/tools/ai-prompt-builder/` | `tools/ai-prompt-builder/index.html` | tool | utility | same path |
| 15 | `/tools/invoice-generator/` | `tools/invoice-generator/index.html` | tool | utility | same path |
| 16 | `/tools/automation-roi-calculator/` | `tools/automation-roi-calculator/index.html` | tool | utility | same path |
| 17 | `/tools/sms-segment-calculator/` | `tools/sms-segment-calculator/index.html` | tool | utility | same path |
| 18 | `/seo-reporting.html` | `seo-reporting.html` | app | content | same path |
| 19 | `/privacy-policy.html` | `privacy-policy.html` | legal | utility | same path |

## URLs that stay as the original files (copied byte-for-byte)

These URLs exist on the live site but are not part of the public, indexable page set. The build copies the original files unchanged, so they keep behaving exactly as they do today.

| URL | Why it is not a React page |
|---|---|
| `/n8n-gohighlevel-integration/` | Legacy redirect to `/n8n-go-highlevel-integration/` (noindex, meta refresh plus JS redirect). Keeping the original file preserves the redirect for old links. |
| `/indexnew.html` | Older homepage draft (noindex, canonical → `/`). Kept pending the owner's decision; no new content invented. |
| `/profile-card-v2.html` | Older draft (noindex). Same as above. |
| `/assets/index.html` | Older draft (noindex). Same as above. |

## Files and media (unchanged URLs)

Every git-tracked file outside `cinematic-hero/`, `tests/`, `README.md` and `.gitignore` is copied into `dist/` at the same path. That covers:

- `assets/**`: images, posters, videos, `assets/js/easy-peasy-chat.js` and `assets/tools/**`
- `Velonie-Baluarte-Digital-Automation-Resume-2026.pdf`, `CNAME`, `sitemap.xml` and `robots.txt` (production build only; see below)
- the root images (`VAB LOGO.png`, `Thumbnail.png`, `Sample *.png` and so on)

React pages reference existing media at their live `/assets/...` URLs. The originals are never renamed, re-encoded or overwritten. Vite's own bundles go to `/static/`, a new folder that does not collide with any existing path.

## Anchors

| Anchor | Where | Status |
|---|---|---|
| `/#book` | Booking section on the homepage (nav CTA, every page's CTA) | Preserved (`id="book"`). |
| `/#top` | Homepage hero | Preserved. |
| `/#how-i-solve-it`, `/#case-studies`, `/#services`, `/#tools`, `/#contact` and the other homepage sections | Homepage section ids from the approved cinematic homepage | Each one used in a link is checked to exist by `check-site.mjs`. |
| In-page anchors on service and legal pages (FAQ, table of contents) | Page-local | Checked by `check-site.mjs` ("missing anchor"). |

## Behaviour details

- **Trailing slash.** GitHub Pages redirects `/tools` → `/tools/` because `tools/index.html` exists, the same as today. The dev server mimics this with a 301.
- **`index.html` variants.** `/tools/index.html` also loads; the client router normalises it to `/tools/` (`normalizePath`), and the canonical tag stays `/tools/`.
- **Client-side navigation.** Same-origin links to known routes are intercepted (pushState) for smooth transitions. Every link is still a real `<a href>` to the real file, so opening it in a new tab, a refresh, a crawler or a no-JS visit all get the prerendered page.
- **Unknown URLs.** Not intercepted. The browser requests them normally; GitHub Pages shows its 404 as it does today. No `404.html` is added.

## Production vs preview

| File | Preview build (`npm run build`) | Production build (`npm run build:production`) |
|---|---|---|
| `robots.txt` | Replaced with `Disallow: /` | Original file, unchanged |
| `sitemap.xml` | Original (harmless, since robots disallows everything) | Original. `<lastmod>` should be updated at release time (see the deployment plan). |
| `CNAME` | Copied | Copied, unchanged (`velonieautomation.com`) |
