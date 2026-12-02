# VAB Cinematic Hero: Asset Manifest

Source assets for the Velonie Automation cinematic hero section.

- **Root:** `assets/vab-cinematic-hero/`
- **Phase:** 2.2 (filenames standardized, duplicates removed, verified). No components built yet.
- **Last verified:** 2026-12-02
- **Site context:** `velonie-portfolio` is a static GitHub Pages site (velonieautomation.com). Everything under `assets/` is publicly served once pushed, so upload only files cleared for public use.

## Status key

- **Verified:** present, decodes, correct format and transparency, and suitable for its purpose.
- **Needs Review:** present and usable, with a noted issue to resolve before or during the build.
- **Uploaded:** present but not yet checked.

## Filename conventions

- Lowercase, hyphenated, no spaces or brackets.
- Keep the actual supplied format. Do not convert a file only to match a name.
- Originals stay untouched. Web-optimized derivatives (`.webp`/`.avif`, resized variants) will be produced in the build phase.

## Inventory (21 production assets)

"Alpha" means the file has real transparent pixels, not just an alpha channel.

### Backgrounds

| Canonical filename | Folder | Format | Pixels | Size | Alpha | Purpose | Status |
|---|---|---|---|---|---|---|---|
| `desktop-background.png` | `backgrounds/desktop/` | PNG (RGBA) | 2560×1441 (16:9) | 3.53 MB | No transparent pixels (alpha channel fully opaque) | Full-bleed hero backdrop for desktop and wide viewports | Needs Review |
| `mobile-background.png` | `backgrounds/mobile/` | PNG (RGBA) | 1440×2559 (9:16) | 3.09 MB | No transparent pixels (alpha channel fully opaque) | Portrait hero backdrop for mobile viewports | Needs Review |

Background notes:
- Both are exactly 1.531× a 1672×941 / 941×1672 source and show less fine detail than native renders, so they are likely upscaled. The mobile background is the same scene as the previous mobile version, at a larger size.
- The opaque alpha channel adds file weight for no benefit. Drop it when creating web derivatives.

### Founder

| Canonical filename | Folder | Format | Pixels | Size | Alpha | Purpose | Status |
|---|---|---|---|---|---|---|---|
| `founder-crossed-arms.png` | `founder/` | PNG (RGBA) | 1315×1196 | 1.33 MB | Yes, clean cut-out (body alpha ≈252/255) | The founder (crossed-arms pose), the hero's focal subject | Verified |

### Foreground

| Canonical filename | Folder | Format | Pixels | Size | Alpha | Purpose | Status |
|---|---|---|---|---|---|---|---|
| `laptop.png` | `foreground/laptop/` | PNG (RGBA) | 1536×1024 (3:2) | 1.50 MB | Yes (body alpha ≈253/255) | Foreground laptop layer anchoring the "automation workspace" scene | Verified |
| `platform-ring.png` | `foreground/platform/` | PNG (RGBA) | 1983×793 | 1.30 MB | Yes (body alpha ≈253/255) | Glowing circular platform the founder stands on | Verified |

### Effects

| Canonical filename | Folder | Format | Pixels | Size | Alpha | Purpose | Status |
|---|---|---|---|---|---|---|---|
| `energy-trail-a.png` | `effects/energy-trails/` | PNG (RGBA) | 1774×887 (2:1) | 1.04 MB | Yes, soft graded | Primary energy and data-flow trail overlay | Verified |
| `energy-trail-b.png` | `effects/energy-trails/` | PNG (RGBA) | 1774×887 (2:1) | 0.94 MB | Yes, soft graded | Secondary energy trail for layered and parallax motion | Verified |
| `particles.png` | `effects/particles/` | PNG (RGBA) | 1774×887 (2:1) | 0.75 MB | Yes, soft graded | Ambient particle overlay for atmosphere and depth | Verified |
| `lens-flare.png` | `effects/light-effects/` | PNG (RGBA) | 2048×768 (8:3) | 1.26 MB | Yes, soft graded | Lens flare and light bloom accent | Verified |
| `wave-grid.png` | `effects/wave-grid/` | PNG (RGBA) | 1983×793 | 0.94 MB | Yes, soft graded | Perspective wave or grid floor texture under the scene | Verified |

All effects have real transparency and layer with normal blending. No black-background screen blend is needed.

### Glass Panel References

| Canonical filename | Folder | Format | Pixels | Size | Alpha | Purpose | Status |
|---|---|---|---|---|---|---|---|
| `01-website-lead-capture.webp` | `glass-panels/references/` | WebP (RGBA) | 900×750 (6:5) | 59 KB | Yes | Reference for the Website and Lead Capture panel | Verified (reference) |
| `02-crm-gohighlevel.webp` | `glass-panels/references/` | WebP (RGBA) | 900×750 (6:5) | 78 KB | Yes | Reference for the CRM (GoHighLevel) panel | Verified (reference) |
| `03-ai-voice-chat-assist.webp` | `glass-panels/references/` | WebP (RGBA) | 900×750 (6:5) | 61 KB | Yes | Reference for the AI Voice and Chat Assist panel | Verified (reference) |
| `04-automation-integrations.webp` | `glass-panels/references/` | WebP (RGBA) | 900×750 (6:5) | 58 KB | Yes | Reference for the Automation and Integrations panel | Verified (reference) |
| `05-booking-calendar-appointments.webp` | `glass-panels/references/` | WebP (RGBA) | 900×750 (6:5) | 65 KB | Yes | Reference for the Booking, Calendar and Appointments panel | Verified (reference) |
| `06-analytics-reports-growth.webp` | `glass-panels/references/` | WebP (RGBA) | 900×750 (6:5) | 77 KB | Yes | Reference for the Analytics, Reports and Growth panel | Verified (reference) |

> **Important: the glass panels are references, not production assets.**
> These six files show the intended look, layout and content of each panel. They must **not** be shipped as flat images in the hero. Each panel must be rebuilt as an editable HTML/CSS/SVG component. That keeps text crawlable, accessible, responsive, themeable and easy to update without regenerating images.

### Brand Assets

| Canonical filename | Folder | Format | Pixels | Size | Alpha | Purpose | Status |
|---|---|---|---|---|---|---|---|
| `vab-logo-original.png` | `brand/vab-logo/` | PNG (RGBA) | 900×450 (2:1) | 144 KB | Yes | VAB logo for the hero | Needs Review |
| `highlevel-white.png` | `brand/technology-logos/` | PNG (RGBA) | 4929×1690 | 75 KB | Yes | HighLevel logo, white wordmark with color arrows, for dark backgrounds | Verified |
| `n8n-white.png` | `brand/technology-logos/` | PNG (RGBA) | 480×96 (5:1) | 4 KB | Yes | n8n logo, white wordmark with pink mark, for dark backgrounds | Needs Review |
| `zapier-white.png` | `brand/technology-logos/` | PNG (RGBA) | 500×136 | 6 KB | Yes | Zapier "_zapier" wordmark, white with orange underscore | Verified |
| `wordpress-white.png` | `brand/technology-logos/` | PNG (RGBA) | 1000×1000 (1:1) | 66 KB | Yes | WordPress "W" mark in white (icon only, no wordmark) | Verified |

Brand notes:
- `vab-logo-original.png` is byte-identical to the live site's `assets/vab-logo.png` and the root `VAB LOGO 2.png`. It is a copy, not a higher-resolution master. Neither of those files was modified. A vector (SVG) or larger transparent master is preferred if one exists.
- `n8n-white.png` is unchanged from the earlier upload. It is visible on dark navy, but at 480×96 it is fine only up to about 240 px display width. An SVG is preferred. Its pink (#FF91AC) is lighter than n8n's usual coral-pink, so confirm it came from n8n's official brand kit.
- Use official logo files from each vendor's brand or press kit, and follow their usage guidelines.

## Archived backups

**None held.** The replaced originals were removed from this folder before Phase 2.2 cleanup began. They are not anywhere else in the repository and were never committed to git, so they could not be preserved here. Their details are recorded below for reference.

| Former file | Former folder | Format · pixels | Size | SHA-256 (prefix) | Replaced by |
|---|---|---|---|---|---|
| `Futuristic Blue-Lit Office Studio.png` | `backgrounds/desktop/` | PNG RGB · 1672×941 | 1.67 MB | `b742e592c978` | `desktop-background.png` |
| `Futuristic Midnight Tech Office.png` | `backgrounds/mobile/` | PNG RGB · 941×1672 | 1.62 MB | `227429bb5a6d` | `mobile-background.png` |
| `HighLevel Logo_Full Color_Dark Blue_Artwork.png` | `brand/technology-logos/` | PNG RGBA · 4929×1690 | 79 KB | `0f375cc7e7be` | `highlevel-white.png` |

Removed as verified duplicates in Phase 2.2: `01`–`06` `… (1).png` in `glass-panels/references/`. Each was pixel-identical in every visible pixel to its kept `.webp`, with identical transparency.

## Asset handling rules

1. Do not generate replacement images.
2. Do not download random images.
3. Do not modify existing images.
4. Do not overwrite existing assets.
5. Do not rename or move files without explicit authorization.
6. Do not create components until the asset phase is complete.
7. Do not install packages.
8. Do not change CSS, HTML, TypeScript or JavaScript as part of asset work.
9. Do not change website routing or configuration.

This folder is isolated from existing website functionality. No page references it yet.
