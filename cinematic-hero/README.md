# Velonie Automation: the React site

The React 19 + Vite + TypeScript + Three.js source of **the whole of
velonieautomation.com**. It contains all 20 public pages at their exact live
URLs, built on the approved cinematic hero, one shared design system and one
persistent Three.js background. Every page is prerendered to static HTML for
GitHub Pages. **This is the live site** since 3 December 2026: every push to
`main` builds and deploys it (`.github/workflows/deploy.yml`, see the
[repository README](../README.md#deployment)). The phase documents below were
written before that release and describe the state at the time.

**Phase 7 (whole-site migration):**

- [`docs/WEBSITE-MIGRATION-INVENTORY.md`](docs/WEBSITE-MIGRATION-INVENTORY.md): every route, what was migrated and what was not
- [`docs/REACT-ARCHITECTURE.md`](docs/REACT-ARCHITECTURE.md): router, prerender, shell, background profiles, design system
- [`docs/SEO-MIGRATION-MAP.md`](docs/SEO-MIGRATION-MAP.md): metadata and JSON-LD per route, robots, GA4 events
- [`docs/URL-PRESERVATION-MAP.md`](docs/URL-PRESERVATION-MAP.md): live URL → output file
- [`docs/WEBSITE-QA-REPORT.md`](docs/WEBSITE-QA-REPORT.md): route-by-route QA, accessibility, performance
- [`docs/WEB-STUDIO-SECTION-PLAN.md`](docs/WEB-STUDIO-SECTION-PLAN.md): the Velonie Web Studio homepage section: structure, media and motion rules
- [`docs/BACKLOG.md`](docs/BACKLOG.md): known, accepted concerns and their next steps
- [`docs/GITHUB-PAGES-DEPLOYMENT-PLAN.md`](docs/GITHUB-PAGES-DEPLOYMENT-PLAN.md): the release plan (option A, GitHub Actions, is in use)

**Earlier phases:**

- Homepage inventory: [`docs/PHASE-5-INVENTORY.md`](docs/PHASE-5-INVENTORY.md)
- Full-page interactive background: [`docs/PHASE-6-BACKGROUND.md`](docs/PHASE-6-BACKGROUND.md)
- Rollback snapshots (not part of any build):
  `.snapshots/hero-approved-2026-12-02.tar.gz` (hero only) and
  `.snapshots/homepage-phase5-2026-12-03.tar.gz` (homepage before Phase 6)

## Run it

```bash
cd cinematic-hero
npm install        # first time only
npm run dev        # http://localhost:5173/ (next free port if taken)
```

| Script | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload. Every route works (`/tools/`, `/privacy-policy.html` …), and the live `/assets/*` are served read-only. |
| `npm run build` | **Preview** static build to `dist/`: type-check, client and SSR bundles, prerender 20 routes, copy the original files. noindex everywhere, no analytics, `robots.txt` disallows all. |
| `npm run build:production` | Production static build: original robots, GA4, chat widget. The deployment workflow runs this. |
| `node scripts/check-site.mjs [--production]` | Static QA of `dist/` (metadata vs the originals, links, anchors, ids, analytics by mode, sitemap coverage, no preview wording in production) |
| `npm run preview` | Serve `dist/` on `http://127.0.0.1:4173/` |
| `npm test` | Unit tests: tool logic, logo intro, website-development metadata, booking conversion tracking, homepage image sizes |
| `npm run lint` | Oxlint |
| `npm run extract-seo` | Re-extract `<head>` metadata from the original pages into `src/seo/legacyHead.json` |

**Debug mode (development only):** `http://localhost:5173/?debug=1` shows a
panel with an FPS meter and a switch per visual layer: WebGL wave field, live
particles, energy trail A/B, particle texture, lens flare, wave-grid texture,
glass panels, platform lighting, mouse interaction. It is compiled out of
production builds. In dev, `window.__fx.set('trailA', false)` does the same
from the console.

**Background debug (development only):** `http://localhost:5173/?debug=background`
opens the global background panel: wave / particles / trails / mouse / scroll
toggles, sliders for wave intensity, scroll sensitivity, particle density and
ambient lighting, and live diagnostics (scroll direction and velocity, pointer,
active section → atmosphere, FPS, frame time, DPR, WebGL status). Not in
production builds. In dev, `window.__bg` exposes the same settings and
diagnostics.

## Where the images come from

All media are the **original files**, imported in place (nothing is copied
into this app):

- `@hero-assets` → `../assets/vab-cinematic-hero/` via `src/assets/heroAssets.ts` (web-sized copies: [`docs/IMAGE-OPTIMIZATION.md`](docs/IMAGE-OPTIMIZATION.md))
- `@site` → `../assets/` (existing videos, posters, captions, screenshots) via
  `src/content/media.ts`
- The dev server binds to `127.0.0.1` and may read only this app and
  `../assets` (`server.fs.allow`). Markdown, the live site's own scripts
  (`assets/js`), `assets/tools` and `assets/index.html` are denied.
- `npm run build` emits hashed copies into `dist/assets/` (build output only;
  `dist/` is git-ignored).

`laptop.png` is no longer used in the composition (it stays in the asset folder,
unchanged).

**Backgrounds:** the app imports `desktop-background.webp` and
`mobile-background.webp` (the owner re-encoded the two PNGs as WebP on
2026-12-03). Both are likely upscaled (see the manifest) and are used for this
preview only.

## Homepage structure

Sections after the hero, in order: `#free-tools`, `#intro-video` (Meet Velonie), `#web-studio`,
`#how-i-solve-it`, `#pathways`, `#projects`, `#sample-works`, `#works`, `#why`, `#process`,
`#packages`, `#stack`, `#about`, `#faq`, `#book`, `#contact`. The order, and that no link on the
site points to a missing section, are checked in `tests/homepage-sections.test.mjs`.

The owner removed four sections on 2026-12-13: Featured evidence (`#featured-work`), What I do
(`#roles`), SEO, Search & Marketing Analytics (`#marketing-analytics`) and Career story (`#background`).

```
src/
  content/       typed copy per section (tools, systemsLab, evidence, work, services, profile, media)
  config/links   every destination + section ids (SITE_ORIGIN for external pages)
  components/
    layout/      SiteNavigation · SiteFooter · StickyCta
    ui/          primitives (SectionContainer, SectionHeading, EyebrowLabel, GlassCard,
                 InteractiveCard, buttons, Chip, IconBadge, AnimatedDivider) · Icon ·
                 RevealOnScroll · Tabs · Accordion · Modal · MediaPlayer ·
                 TechnologyLogo · MotionControl
    motion/      FlowDiagram · CountUp
    devices/     LaptopFrame · PhoneFrame · screens · RecordingVideo
    (hero files) unchanged locations from the approved hero
  sections/      one component per homepage section + sections/styles/*.css
  lib/           analytics (preview-safe, in-memory only) · calEmbed (on request)
  styles/        variables (tokens) · hero · stage · animations · responsive · site (design system)
```

## Preview safety

- `noindex, nofollow` on every page of a preview build and in dev; `robots.txt` disallows all; dev server on `127.0.0.1` only.
- `npm run preview` refuses the GA4 tag and the chat widget even for a production build (`scripts/localPreviewGuard.ts`).
- No GA4 and no chat widget outside `npm run build:production`: `src/analytics` only records events in
  `window.__previewEvents` (same event names as the live site).
- The free tools run entirely in the browser, as on the live site. Nothing the visitor types is sent anywhere.
- The Cal.com calendar never loads by itself. The visitor must press
  "Load the live booking calendar". A booking made there is real, in a preview build too.
- No forms are submitted; email/WhatsApp links only open the visitor's own apps.
- Motion: OS reduced-motion and the on-page **Pause motion** control (remembered)
  both stop the global WebGL background, ribbons, marquee and all decorative loops.

## Visual system (hero)

| Layer | How | Uses asset |
|---|---|---|
| Wave floor | **Three.js** plane (now drawn by the global background, see Phase 6 doc) (240×150 segments desktop / 140×90 smaller), custom vertex shader: 5 travelling swells, cursor swell, 8 expanding energy pulses, 20-point cursor trail; fragment shader: anti-aliased grid lines + intersection dots, crest/energy colouring, depth fade, horizon haze, roll-out reveal | `wave-grid.png` woven into the floor as a displaced, drifting texture band |
| Particles | **Three.js** `Points` (230 / 150 / 90 by width) in 3 depth layers, CPU flow field + cursor repulsion/swirl, shader glow/twinkle/staggered emergence, link lines between near neighbours, velocity tails | none (live) |
| Particle texture | Two planes (behind / in front of the founder), drifting + opacity breathing | `particles.png` |
| Energy trail A | Orbit ribbon split behind/in front of the founder, first sweep-in, sweeping drift (±6 %, ±4–5°, scale/opacity), travelling glint | `energy-trail-a.png` |
| Energy trail B | Secondary ribbon high behind the founder, arrives from the right, opposite slower drift, reverse glint | `energy-trail-b.png` |
| Lens flare | Resting rim flare (breathing) + a full-width horizontal sweep every 13 s | `lens-flare.png` |
| Platform lighting | Breathing disc glow, two counter-rotating light sweeps on a perspective-squashed disc, a pulse ring every 3.2 s (in step with the wave pulses), reflection shimmer | `platform-ring.png` |
| Panels | Six references in a mirrored orbit at three depths (back: AI + Booking high behind the head; mid: Website + Analytics at shoulder height; front: Automation + CRM flanking the platform): staged 3D entrance front→back, independent float/sway, edge light travelling along each panel's own border, glowing data lines to the platform rim with travelling pulses | the six panel WebPs |
| Founder | Silhouette-masked scene tint (breathing), 5 px float, dissolving into the platform ring | portrait |
| Interaction | One shared pointer tracker: wave swell, ripples and trail, particle repulsion, pointer key light, depth parallax (bg 3 px … front 30 px) | none |

## Entrance timeline (seconds)

| | |
|---|---|
| 0.0–0.9 | background · wave field rolls out toward the horizon (0.1–1.1) |
| 0.5–1.4 | ambient light · particles emerge · trail A first sweep (0.6) |
| 0.8–1.8 | nav · masked headline · copy · CTAs · logos |
| 1.2–2.2 | founder · platform (1.15) + disc lighting (1.45) |
| 1.65–3.2 | six panels, 140 ms apart · data lines draw (2.25) |
| 2.0–3.2 | lens-flare sweep (2.0) · trail B arrives (2.2) · settles into ambient |

WebGL, Web Animations and CSS share one clock (`src/engine/clock.ts`). Stage
CSS delays are absolute marks minus `--since`, the time already elapsed when
the founder and platform finished loading.

## Structure

```
src/
  background/    GlobalCinematicBackground.tsx (one fixed canvas behind the page + hero backdrop)
                 engine.ts (lazy chunk: renderer, loop, modes, context loss) · scrollInput ·
                 atmosphere (section states + IntersectionObserver) · store · BackgroundDebugPanel
    scene/       waveField · particleField · ribbons (trails + flare) · util · types
  engine/        clock · fxFlags (debug switches) · pointer · motionPreference · visibility bus · webglSupport
  components/
    EnergyTrailSystem.tsx   trails A (two halves) and B
    CinematicLighting.tsx   pointer light, platform lighting, lens flare
    HeroEffects.tsx         background, ambient light, wave fallback, particle texture, data lines, grain
    HeroStage.tsx           paint order of the scene
    …                       nav, copy, logo strip, founder, platform, panels, debug panel
  panels/        panelLayout.ts (placement, depth, tilt, float/sway) + one file per panel
  hooks/         useParallax · useWebAnimations · useReducedMotion · usePauseOffscreen · useLoadGate
  styles/        variables · hero · stage · animations · responsive
```

## Performance and fallbacks

- Three.js and the background engine are code-split (~143 kB gzip) and load in
  parallel. The copy and images never wait for them.
- One renderer, one canvas and one render loop for the whole page. DPR capped
  at 1.5 desktop / 1.25 mobile (lowered further after sustained slow frames).
  The loop stops when the tab is hidden and drops to ~30 fps after 6 s without
  input (~45 fps cap on mobile). Everything is disposed on unmount. Context
  loss → CSS fallback, rebuilt on restore.
- Parallax writes an inline `translate` per layer (no inherited custom
  properties), so there is no hero-wide style recalc per frame.
- All JS/CSS ambient motion is transform/opacity. Web Animations pause with
  the hero.
- **No WebGL:** `data-webgl="off"`; the static `wave-grid.png` floor appears;
  everything else still works.
- **Reduced motion:** WebGL draws one still frame; no entrance, loops,
  parallax or pointer effects.
- **Touch / mobile:** no pointer-driven behaviour; fewer particles; coarser
  wave mesh; 4 panels on phones.

## Before production

1. Rebuild the six glass panels as editable HTML/CSS/SVG in `src/panels/*`.
2. Replace both backgrounds with native high-resolution renders.
3. Create web-optimised image derivatives (the hero layers are ~14 MB of PNG).
4. Release steps, risks and rollback: see
   [`docs/GITHUB-PAGES-DEPLOYMENT-PLAN.md`](docs/GITHUB-PAGES-DEPLOYMENT-PLAN.md).

## Implementation notes

- Never hide an animated hero element with `display: none` at a breakpoint.
  Chrome can leave an element that was `display:none` at any point unpainted
  after its compositor fade-in. Responsive and debug hiding use
  `visibility: hidden`.
- Prerendered pages hydrate: anything that differs between server and browser
  (WebGL support, IntersectionObserver, media queries, dates) must start from
  a server-safe value and be read in an effect. An `<img>` in the static HTML
  can finish loading before hydration, so use `useImageReady` instead of a bare
  `onLoad` when something waits for it.
- The background engine creates the WebGL2 context itself and tears every GPU
  object down on `webglcontextlost`, rebuilding on restore. Reusing objects
  from the lost context logs "object does not belong to this context".
