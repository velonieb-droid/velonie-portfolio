# Phase 6: Full-page interactive cinematic background

The approved hero's wave field, particles, energy trails and lighting now run
as **one** background behind the whole homepage preview. It reacts to the
pointer, scroll position, scroll direction, scroll velocity and the section
being read. Everything lives in `cinematic-hero/`; the live site is unchanged.

## Before (Phase 5)

- The hero owned two WebGL canvases, each with its own renderer and its own
  rAF loop: `WaveFieldCanvas` (wave floor, bottom 72 % of the hero) and
  `ParticleFieldCanvas` (stage particles). Both were created through
  `engine/useThreeCanvas`.
- Both loops stopped when the hero left the viewport. Below the hero, sections
  sat on opaque dark backgrounds with a CSS blueprint grid and static glows.
- The hero backdrop photo (`HeroBackground`) and `.hero::after` lighting were
  painted inside `.hero`.

## Architecture now

```
App
├─ GlobalCinematicBackground          (rendered first, behind everything)
│   ├─ .gcb-hero    hero backdrop photo, document-anchored (scrolls with the hero)
│   └─ .gcb         position: fixed; inset 0; z-index -1; pointer-events: none
│       ├─ light layers (key / floor / CTA), CSS, driven by data-atmos
│       ├─ <canvas>  ONE WebGL2 canvas, ONE renderer, ONE rAF loop
│       └─ deep veil (keeps the far background dark)
└─ page content (hero, sections, nav…) paints above
```

Render order per frame (`autoClear` off): wave field (perspective camera)
→ energy ribbons (screen space) → particles → lens flare.

| File | Role |
|---|---|
| `src/background/GlobalCinematicBackground.tsx` | Mounts the layers, picks the mode (live / paused / reduced), lazy-loads the engine, observes sections, writes `--hero-h`, attaches the pointer (fine pointers only), dev-only debug panel |
| `src/background/engine.ts` | Renderer, loop, frame pacing, adaptive DPR, visibility, context loss/restore, hero framing, input sampling |
| `src/background/scrollInput.ts` | Passive scroll + wheel listeners that only store values; `sample(dt)` once per frame → position, progress, smoothed velocity, direction, wheel impulse |
| `src/background/atmosphere.ts` | Per-section atmosphere table, section-ID map, easing, IntersectionObserver |
| `src/background/store.ts` | WebGL status, hero backdrop readiness, debug settings, diagnostics object |
| `src/background/scene/waveField.ts` | Wave floor shaders (hero shaders extended for scroll travel, flow bands, nodes, calm text column) |
| `src/background/scene/particleField.ts` | Stage cluster + page field in one `Points` draw call, links, tails |
| `src/background/scene/ribbons.ts` | Energy trails A/B and the lens flare as bending textured quads |
| `src/background/background.css` | Layer styles, light layers per atmosphere, reduced-motion rules, debug panel styles |

### Hero composition is preserved

At `scrollY = 0` the background renders the hero exactly as approved: the wave
camera uses `setViewOffset` to reproduce the old wave canvas rectangle (bottom
72 % of the hero, 58 % when stacked), and the stage particles map onto the
stage's on-screen rectangle. While scrolling through the hero, `heroMix` eases
from 1 to 0 and the framing opens up to the full viewport. Measured region
luminance against the Phase 5 baseline differs by ≤ 0.3 (1440 × 900; 390 × 844
identical).

## Scroll behaviour

- Velocity is smoothed and clamped (±6000 px/s); direction uses 40 px/s
  hysteresis so it does not flicker; at the top and bottom of the page the
  wheel still nudges the scene.
- **Down:** the wave geometry travels forward (`uTravel` increases): grid
  lines, swells and luminous nodes move toward the viewer, cyan flow bands speed
  up, the camera dips slightly, particles stretch into short streaks.
- **Up:** travel reverses, so the same geometry flows away.
- **Stop:** velocity decays and the scene settles back into its ambient
  swell and drift; it never freezes.
- The vertex shader itself displaces by scroll speed (crest height and
  swell speed), so the geometry reacts; it is not a translated image.

Wave uniforms (equivalents of the brief's names): `uTime`; `uTravel` and
`uFlow` (scroll progress along the wave); `uSpeed` (signed scroll velocity,
giving direction and magnitude); `uPointer`, `uPointerAmp`, `uRipples` and
`uTrail` (pointer position, pointer-speed strength, ripples, trail); `uGain`,
`uFlowGlow` and `uNodes` (interaction and section strength); `uHeroMix`;
`uCalm`.

## Mouse behaviour

Fine pointers only (`(hover: hover) and (pointer: fine)`); disabled on
touch-only devices and when paused or reduced.

- A local swell under the cursor, expanding ripples on fast moves and a 20-point
  luminous trail on the wave. It stays visible (at reduced strength) inside
  the calm text column.
- Nearby particles are pushed and swirled; links brighten.
- Camera parallax, damped and clamped (a few px of drift at most).

## Section-aware transitions

An IntersectionObserver watches a thin band at 45 % of the viewport height and
maps the real section IDs to atmospheres:

| Atmosphere | Sections | Character |
|---|---|---|
| hero | `#top` | the approved hero; page trails and flare off (the hero has its own) |
| tools | `#free-tools` | cleaner, finer grid; subtle cyan particle movement |
| lab | `#how-i-solve-it` | flowing particles, dense network links |
| cases | `#featured-work`, `#intro-video` | deeper navy, restrained movement |
| projects | `#projects`, `#sample-works`, `#works` | more depth, moving blue highlights |
| services | `#roles`, `#marketing-analytics`, `#packages` | connected wave pattern, luminous nodes |
| process | `#process` | faster directional flow bands |
| stack | `#stack` | fine grid, network links |
| about | `#about`, `#background` | softer light, fewer particles |
| faq | `#faq` | calmest (reading) |
| closing | `#book`, `#contact` | stronger blue light, lens flare |
| default | `#pathways`, `#why`, unknown ids | neutral base |

Seventeen parameters per atmosphere (wave gain, amplitude, cell size, depth,
particle alpha and density, links, drift, flow, nodes, trail A/B, flare, haze,
tint, calm) ease toward the target with a 0.9 s time constant. The CSS light
layers cross-fade in 1.6 s. No hard cuts.

## Readability

- Sections use translucent veils (edge 0.5 → text column 0.46–0.54 opacity)
  instead of opaque fills. All tones meet at the same edge value, so there are
  no seams between sections.
- The wave and particles have a **calm column** behind section text (and a
  clear area behind the hero headline), where brightness and particle density
  drop.
- Measured text contrast against the live background is about 7:1 or better
  for all section text.

## Motion control

| Mode | When | Behaviour |
|---|---|---|
| live | default | full loop |
| paused | **Pause motion** pressed (saved in `localStorage`) | loop stopped; scene time, travel, flow and hero mix frozen; CSS light animations paused via `getAnimations()`. Last frame stays on screen, scrolling still works. Resume continues from the frozen state (measured step 0.15 s scene time, no jump) |
| reduced | `prefers-reduced-motion: reduce` | no loop; one still frame per section change (state snapped) and while the hero is visible during scroll |

## Performance

- One renderer, one canvas, one rAF loop (verified: one background callback
  per frame).
- Passive listeners; no React state per scroll or frame. Diagnostics are a
  plain object polled by the debug panel at 5 Hz.
- DPR cap 1.5 desktop / 1.25 mobile, stepped down after 90 slow frames.
  Coarser wave mesh (140 × 90 vs 240 × 150) and fewer particles on smaller
  screens (stage 160/120/80, field 210/140/90 by width).
- Mobile frame cap ~45 fps; ~30 fps after 6 s without input; loop stops in a
  hidden tab. No forced frame rate: the loop follows rAF.
- Context loss → CSS fallback; full rebuild on restore. Disposal on unmount.
- No new dependencies.

Measured (Chrome, production build): engine ~0.5 ms per frame at 1440; p95
16.8 ms frame interval while scrolling (dev); idle 60 fps; mobile emulation with
4× CPU throttle ~26 fps while touch scrolling, 30 fps idle, ~1.4 ms per frame.
Bundles: main 111.6 kB gzip, CSS 21.0 kB, engine chunk 143.4 kB gzip (lazy).

## Debug panel (`?debug=background`, development only)

Toggles: wave, particles, trails, mouse, scroll. Sliders: wave intensity,
scroll sensitivity, particle density, ambient lighting. Diagnostics: WebGL
status and DPR, loop mode / fps / frame ms, scroll direction and velocity,
pointer, section → atmosphere, hero mix, travel / flow. Imported behind
`import.meta.env.DEV`; absent from production builds (verified).

## QA summary

Viewports: 1920 × 1080, 1440 × 900, 1280 × 800, 390 × 844, 360 × 800 (Chrome,
via the DevTools protocol).

- Background checks 28/28: initial load, slow/fast scroll down and up, mouse,
  mouse while scrolling, every section, pause, resume, reduced motion, mobile
  touch, hidden tab, resize, context loss, console errors.
- Phase 5 interaction suite 38/38; page checks at 7 viewports: one canvas, no
  horizontal overflow, no duplicate IDs, no dead anchors, no broken images.
- Canvas is fixed, `z-index: -1`, `pointer-events: none`; every control was
  hit-tested and none is covered.

## Known limitations

- Hero particles now render behind the stage DOM (previously some sat between
  the platform's back half and the founder). Region luminance matches the
  baseline, but the depth layering is subtly different.
- Tested in Chromium only (Firefox and Safari not tested).
- On a throttled mid-range phone the background runs about 26 fps while
  scrolling.
- First visit at 1920 shows a short warm-up stutter (shader compile and
  texture upload) on the first scroll; repeat runs show no slow frames.
- Some component-level rAF loops (parallax, count-up) still exist, so an
  interaction frame can have up to three rAF callbacks. The background itself
  has one loop.
- The client-rendered SEO caveat from Phase 5 still applies.

## Integration notes

- The background reads the hero's decoded trail and flare `<img>` elements as
  textures (no second download). If the hero markup changes, update the
  selectors in `scene/ribbons.ts`.
- Section atmospheres are keyed by section ID in `atmosphere.ts`; new
  sections fall back to `default`.
