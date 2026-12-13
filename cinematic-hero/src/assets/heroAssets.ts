/**
 * Central registry for every image used by the cinematic hero.
 *
 * All files are imported in place from the portfolio's shared asset folder
 * (../assets/vab-cinematic-hero/, aliased as `@hero-assets`). Nothing is copied
 * into this app. Filenames match ASSET-MANIFEST.md (Phase 2.2, verified 2026-12-02).
 *
 * Files in optimized/ are web-sized WebP copies of the approved originals, made by
 * scripts/optimize-hero-images.py (docs/IMAGE-OPTIMIZATION.md). The originals stay
 * untouched beside them. The number in each filename is its pixel width.
 *
 * Pixel sizes are the verified intrinsic dimensions. They are passed to
 * <img width height> so the browser reserves space and avoids layout shift.
 */

// Backgrounds (TEMPORARY: likely upscaled, flagged "Needs Review" in the manifest)
import desktopBackground from '@hero-assets/backgrounds/desktop/desktop-background.webp' // re-encoded by the owner 2026-12-03 (was .png)
import mobileBackground from '@hero-assets/backgrounds/mobile/mobile-background.webp' // re-encoded by the owner 2026-12-03 (was .png)
// Founder
import founder960 from '@hero-assets/optimized/founder-960.webp'
import founder1315 from '@hero-assets/optimized/founder-1315.webp'
import founderMask from '@hero-assets/optimized/founder-mask-960.webp'
// Foreground (laptop.png stays in the asset folder but is no longer used in the composition)
import platformRing1200 from '@hero-assets/optimized/platform-ring-1200.webp'
import platformRing1983 from '@hero-assets/optimized/platform-ring-1983.webp'
// Effects
import energyTrailA1200 from '@hero-assets/optimized/energy-trail-a-1200.webp'
import energyTrailA1774 from '@hero-assets/optimized/energy-trail-a-1774.webp'
import energyTrailB1200 from '@hero-assets/optimized/energy-trail-b-1200.webp'
import energyTrailB1774 from '@hero-assets/optimized/energy-trail-b-1774.webp'
import particles1200 from '@hero-assets/optimized/particles-1200.webp'
import particles1774 from '@hero-assets/optimized/particles-1774.webp'
import lensFlare1280 from '@hero-assets/optimized/lens-flare-1280.webp'
import lensFlare2048 from '@hero-assets/optimized/lens-flare-2048.webp'
import waveGrid from '@hero-assets/optimized/wave-grid-1983.webp'
// Glass panel references (preview only: to be rebuilt as HTML/CSS/SVG)
import panelWebsite660 from '@hero-assets/optimized/panel-website-660.webp'
import panelWebsite from '@hero-assets/glass-panels/references/01-website-lead-capture.webp'
import panelCrm660 from '@hero-assets/optimized/panel-crm-660.webp'
import panelCrm from '@hero-assets/glass-panels/references/02-crm-gohighlevel.webp'
import panelAi660 from '@hero-assets/optimized/panel-ai-660.webp'
import panelAi from '@hero-assets/glass-panels/references/03-ai-voice-chat-assist.webp'
import panelAutomation660 from '@hero-assets/optimized/panel-automation-660.webp'
import panelAutomation from '@hero-assets/glass-panels/references/04-automation-integrations.webp'
import panelBooking660 from '@hero-assets/optimized/panel-booking-660.webp'
import panelBooking from '@hero-assets/glass-panels/references/05-booking-calendar-appointments.webp'
import panelAnalytics660 from '@hero-assets/optimized/panel-analytics-660.webp'
import panelAnalytics from '@hero-assets/glass-panels/references/06-analytics-reports-growth.webp'
// Brand
import vabLogo from '@hero-assets/optimized/vab-logo-480.webp'
import highlevelLogo from '@hero-assets/optimized/highlevel-white-525.webp'
import n8nLogo from '@hero-assets/brand/technology-logos/n8n-white.png'
import zapierLogo from '@hero-assets/brand/technology-logos/zapier-white.png'
import wordpressLogo from '@hero-assets/optimized/wordpress-white-160.webp'

export interface HeroImage {
  src: string
  width: number
  height: number
  /** The same picture at several widths; the browser picks one using `sizes` (see stageSizes). */
  srcSet?: string
}

/**
 * `sizes` for an image inside the hero stage, as a share of the stage width. The stage is
 * full-width (46rem at most) when stacked and up to 52 % of the window beside the copy;
 * see .stage and .hero__stage-slot. `phoneShare` is for panels
 * that are larger on phones, and for soft light effects: a share of 0.9 keeps 3x phones on the
 * 1200 px file (about 2.6 pixels per CSS pixel), which a glow cannot tell from 3x.
 */
export const stageSizes = (share: number, phoneShare = share) => {
  const vw = (n: number) => `${+(n * 100).toFixed(1)}vw`
  return [
    `(max-width: 600px) ${vw(phoneShare)}`,
    `(max-width: 1023px) min(${vw(share)}, ${+(share * 46).toFixed(1)}rem)`,
    `(max-aspect-ratio: 4/5) ${+(share * 46).toFixed(1)}rem`,
    vw(share * 0.52),
  ].join(', ')
}

/**
 * Fractional bounding box of the visible artwork inside a padded image
 * (measured from the alpha channel during the Phase 2 audit). Used to crop
 * transparent padding without scaling or distorting the logo itself. Written as
 * fractions of the original file's pixels, so they hold at any exported size.
 */
export interface Trim {
  x: number
  y: number
  w: number
  h: number
}

export interface TrimmedImage extends HeroImage {
  trim: Trim
}

const FULL: Trim = { x: 0, y: 0, w: 1, h: 1 }

export const heroAssets = {
  backgrounds: {
    desktop: { src: desktopBackground, width: 2560, height: 1441 },
    mobile: { src: mobileBackground, width: 1440, height: 2559 },
  },
  founder: { src: founder1315, width: 1315, height: 1196, srcSet: `${founder960} 960w, ${founder1315} 1315w` },
  /** Alpha channel of the founder cut-out, for the CSS light mask. */
  founderMask: { src: founderMask, width: 960, height: 873 },
  platformRing: { src: platformRing1983, width: 1983, height: 793, srcSet: `${platformRing1200} 1200w, ${platformRing1983} 1983w` },
  effects: {
    energyTrailA: { src: energyTrailA1774, width: 1774, height: 887, srcSet: `${energyTrailA1200} 1200w, ${energyTrailA1774} 1774w` },
    energyTrailB: { src: energyTrailB1774, width: 1774, height: 887, srcSet: `${energyTrailB1200} 1200w, ${energyTrailB1774} 1774w` },
    particles: { src: particles1774, width: 1774, height: 887, srcSet: `${particles1200} 1200w, ${particles1774} 1774w` },
    lensFlare: { src: lensFlare2048, width: 2048, height: 768, srcSet: `${lensFlare1280} 1280w, ${lensFlare2048} 2048w` },
    waveGrid: { src: waveGrid, width: 1983, height: 793 },
  },
  panels: {
    website: { src: panelWebsite, width: 900, height: 750, srcSet: `${panelWebsite660} 660w, ${panelWebsite} 900w` },
    crm: { src: panelCrm, width: 900, height: 750, srcSet: `${panelCrm660} 660w, ${panelCrm} 900w` },
    ai: { src: panelAi, width: 900, height: 750, srcSet: `${panelAi660} 660w, ${panelAi} 900w` },
    automation: { src: panelAutomation, width: 900, height: 750, srcSet: `${panelAutomation660} 660w, ${panelAutomation} 900w` },
    booking: { src: panelBooking, width: 900, height: 750, srcSet: `${panelBooking660} 660w, ${panelBooking} 900w` },
    analytics: { src: panelAnalytics, width: 900, height: 750, srcSet: `${panelAnalytics660} 660w, ${panelAnalytics} 900w` },
  },
  brand: {
    vabLogo: {
      src: vabLogo,
      width: 480,
      height: 240,
      trim: { x: 67 / 900, y: 19 / 450, w: (858 - 67) / 900, h: (428 - 19) / 450 },
    },
  },
  technologyLogos: {
    highlevel: {
      src: highlevelLogo,
      width: 525,
      height: 180,
      trim: { x: 383 / 4929, y: 378 / 1690, w: (4551 - 383) / 4929, h: (1312 - 378) / 1690 },
    },
    n8n: { src: n8nLogo, width: 480, height: 96, trim: FULL },
    zapier: { src: zapierLogo, width: 500, height: 136, trim: FULL },
    wordpress: {
      src: wordpressLogo,
      width: 160,
      height: 160,
      trim: { x: 166 / 1000, y: 166 / 1000, w: (834 - 166) / 1000, h: (834 - 166) / 1000 },
    },
  },
} as const satisfies {
  backgrounds: Record<'desktop' | 'mobile', HeroImage>
  founder: HeroImage
  founderMask: HeroImage
  platformRing: HeroImage
  effects: Record<string, HeroImage>
  panels: Record<string, HeroImage>
  brand: { vabLogo: TrimmedImage }
  technologyLogos: Record<string, TrimmedImage>
}

/** Assets the manifest marks as temporary placeholders for later replacement. */
export const TEMPORARY_ASSETS = ['backgrounds.desktop', 'backgrounds.mobile'] as const
