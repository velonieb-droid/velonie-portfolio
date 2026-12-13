# React Architecture: the whole site

The approved cinematic homepage became one React application that renders all 19 public pages. It uses one design system and one persistent Three.js background, and it is prerendered to static HTML for GitHub Pages.

**Stack (unchanged from earlier phases, no upgrades):** React 19.3, Vite 8.4, TypeScript 7.0 (tsgo), Three.js 0.187, oxlint.
**No new runtime dependencies were added.** Routing, prerendering, head management and the tools' PDF/print output are written in-house.

```
cinematic-hero/
├── index.html                 HTML template (placeholders filled by the build; motion preference applied before first paint)
├── scripts/
│   ├── build.mjs              static build: type-check → client bundle → SSR bundle → prerender 19 routes → copy originals
│   ├── check-site.mjs         static QA of dist/ (metadata vs originals, links, anchors, ids, analytics by mode)
│   └── extract-seo.mjs        original pages' <head> → src/seo/legacyHead.json
├── tests/tools-logic.test.mjs the live tools' unit tests, pointed at the ported logic (37 tests)
└── src/
    ├── main.tsx               client entry: hydrate the prerendered page (or render, in dev)
    ├── entry-server.tsx       build-time entry: renderToString(route) + head + analytics snippet
    ├── App.tsx                the shell shared by every page
    ├── app/                   routeManifest (data), routes (lazy loaders), router, siteMode
    ├── seo/                   legacyHead.json + head.ts (render/apply per-route head tags)
    ├── analytics/             GA4 wrapper, link classifier, video and tool trackers
    ├── background/            GlobalCinematicBackground + engine + atmospheres (one WebGL renderer per visit)
    ├── engine/                motion preference, visibility, pointer, WebGL support probe, fx flags
    ├── design-system/         shared page components, forms, block renderer, templates, pages.css
    ├── components/            hero (approved, unchanged in design), layout (nav, footer), ui, motion
    ├── sections/              homepage sections
    ├── pages/                 one folder per page family (Home, HireMe, Services, CaseStudies, Tools, Legal)
    ├── content/, config/      shared copy, media references, link targets
    └── styles/                global tokens and site styles
```

## Rendering model

| Stage | What happens |
|---|---|
| Build | `scripts/build.mjs` renders every route with `renderToString` into its exact live file path. Each file gets its own `<title>`, meta, canonical, Open Graph and JSON-LD; the route's CSS as `<link rel="stylesheet">`; and its JS chunk as `modulepreload`. |
| First load | The browser shows the complete prerendered page (works without JS). `main.tsx` loads the route's chunk and then calls `hydrateRoot`, so there is no flash or re-render. |
| Client navigation | `src/app/router.tsx` intercepts same-origin clicks on known routes, lazy-loads the page module, `pushState`s and renders. After commit it applies the new head tags, scrolls to the hash or the top, moves focus to `#main`, announces the page title in a live region and sends one `page_view`. Back and forward restore the scroll position. |
| Dev | `npm run dev`: Vite with a middleware that serves each route path from the template, serves the live `/assets/*` read-only from `../assets` (with byte ranges for video), and 301s directory paths without a trailing slash. |

Links are always real `<a href>` elements, so open-in-new-tab, refresh, crawlers and no-JS all work.

## The shell (`App.tsx`)

```
<GlobalCinematicBackground profile=… hasHero=…/>   one canvas for the whole visit
<a class="skip-link" href="#main">
<SiteNavigation/>                                  route-aware, aria-current, Pause Motion control
<main id="main" data-page-kind=…><Page/></main>
<SiteFooter/>                                      resources, Pause Motion control, back to top
<StickyCta/>                                       homepage only
```

## Shared background

There is one `GlobalCinematicBackground` and one Three.js engine for the whole visit. They are never recreated on navigation. Each route declares a **background profile** in `routeManifest.ts`:

| Profile | Used by | Behaviour |
|---|---|---|
| `home` | `/` | Full cinematic hero, the approved Phase 1–6 design (hero platform, trails, section atmospheres). |
| `content` | services, case studies, Hire Me, tools index, SEO reporting | Same scene at lower intensity. The page hero gets a `pageHero` atmosphere, and the rest of the page settles into the calmer `page` atmosphere. |
| `utility` | the six tools, privacy policy | Calmest atmosphere (`utility`) plus a CSS veil behind the content, so forms and long text stay readable. |

Sections can opt into an atmosphere with `data-atmos`. The engine relayouts on every route change and renders the hero platform only where `#top.hero` exists.

**Motion:**

- The **Pause Motion** control is in the nav and the footer on every page. Its state persists in `localStorage` (`vab-motion-paused`) and is applied before first paint.
- The OS `prefers-reduced-motion` setting is respected everywhere.
- Rendering pauses when the tab is hidden or the canvas is off screen.
- Without WebGL2 the static fallback is used.

## Design system (`src/design-system/`)

Pages are described as data: `PageContent { hero, blocks[] }`. Page families add only what is specific to them.

| Kind | Components |
|---|---|
| Page structure | `PageHero` (eyebrow, title + accent, lede, breadcrumbs, actions, meta, media), `Section`, `CtaBand`, `ContentPage` template |
| Content blocks (`BlockRenderer`) | prose, cards, steps, flow, faq, links, cta, video, image, stats, table, findings, legal, callout, custom |
| Primitives | `ActionLink`/`ActionRow`, `StatusBadge` (implemented, audit, research, proposed, info, warn), `Breadcrumbs`, `MetaList`, `FeatureCard`/`CardGrid`, `Timeline`, `FindingList`, `LinkList`, `StatGrid`, `Callout`, `DataTable`, `VideoPlayer`, `Figure` |
| Rich text | `**bold**`, `*em*`, `` `code` ``, `[label](href)`. External links get `rel="noopener"` and `target="_blank"`. |
| Tools | `ToolWorkspace`, `Panel`, `Field`, `TextInput`, `TextArea`, `Select`, `Checkbox`, `Button`, `CodeOutput`, `useStatus` (polite live-region status) |
| Legal | `LegalBody` with a sticky "On this page" table of contents |
| Interaction | `useGlassPointer` (pointer-tracked glass highlight, fine pointers only), `RevealOnScroll` (CSS-gated: content is never hidden without JS or under reduced motion) |

Colours, type scale, spacing, radii and glass surfaces come from the tokens in `src/styles/`, the same tokens the approved hero uses. Page-family CSS (`services.css`, `case-studies.css`, `tools-pages*.css`, `legal.css`) only arranges layout.

## Page families

| Folder | Pages | Notes |
|---|---|---|
| `pages/Home` | `/` | The approved cinematic homepage (Phases 1–6) with the new positioning copy. |
| `pages/HireMe` | `/hire-me/` | |
| `pages/Services` | 5 service pages | Content in `content/*.ts`, taken from the live pages. Related services and case studies come from shared blocks. |
| `pages/CaseStudies` | 3 case studies | `CaseStudyLayout` and `CaseGallery`. Status badges reflect what the live copy states (implemented vs proposed). |
| `pages/Tools` | `/tools/` + 6 tools | `ToolLayout` (breadcrumbs → tool → guide → other tools). Tool logic is ported verbatim into `logic/*.ts` and covered by the live site's own unit tests. |
| `pages/Legal` | `/privacy-policy.html`, `/seo-reporting.html` | |

## Data and side-effect boundaries

- **Head:** only through `src/seo/head.ts` (`data-head` tags). No component writes `<title>` or meta itself.
- **Analytics:** only through `src/analytics`. In preview mode nothing leaves the browser; events go to `window.__previewEvents` for QA.
- **Velonie Web Studio:** every link to the studio is a `WebStudioLink` (`src/components/ui/`) with a `location`; the name and description are in `src/content/webStudio.ts`. The homepage section (`#web-studio`) is described in [`WEB-STUDIO-SECTION-PLAN.md`](WEB-STUDIO-SECTION-PLAN.md).
- **Booking conversion:** `BookingSection` → `mountCalInline(…, track)` (`src/lib/calEmbed.ts`) → Cal.com `bookingSuccessfulV2` → `src/analytics/bookingConversion.ts` → `generate_lead`. `window.Cal` outlives the component, so the listener is added once per page load and bookings are de-duplicated by uid in memory.
- **Tools:** run entirely in the browser, as on the live site. Only `tool_id` is sent to analytics, never visitor input. The page analyzer's "fetch URL" path uses the same approach as the live tool; no new endpoint was added.
- **SSR safety:**
  - Browser-only values (WebGL support, IntersectionObserver, `matchMedia`, `localStorage`) are read in effects or through `useSyncExternalStore` with a server snapshot, so the prerendered HTML matches the first client render (no hydration mismatches).
  - Module-level `window` access is guarded.

## Build commands

| Command | Result |
|---|---|
| `npm run dev` | Dev server on `http://localhost:5173/` (preview mode) |
| `npm run build` | Preview build in `dist/` (noindex, no analytics, `Disallow: /` robots.txt) |
| `npm run build:production` | Production build (original robots, GA4, chat widget). Run by the deployment workflow on every push to `main`. |
| `node scripts/check-site.mjs [--production]` | Static QA of `dist/` |
| `npm test` | Unit tests (tools, logo intro, website-development metadata, booking conversion, homepage image sizes) |
| `npm run lint` | oxlint |
| `npx vite preview` | Serves `dist/` on `http://127.0.0.1:4173/` |
