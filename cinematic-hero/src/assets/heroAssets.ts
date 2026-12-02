/**
 * Central registry for every image used by the cinematic hero.
 *
 * All files are imported in place from the portfolio's shared asset folder
 * (../assets/vab-cinematic-hero/, aliased as `@hero-assets`). Nothing is copied
 * into this app. Filenames match ASSET-MANIFEST.md (Phase 2.2, verified 2026-12-02).
 *
 * Pixel sizes are the verified intrinsic dimensions. They are passed to
 * <img width height> so the browser reserves space and avoids layout shift.
 */

// Backgrounds (TEMPORARY: likely upscaled, flagged "Needs Review" in the manifest)
import desktopBackground from '@hero-assets/backgrounds/desktop/desktop-background.webp' // re-encoded by the owner 2026-12-03 (was .png)
import mobileBackground from '@hero-assets/backgrounds/mobile/mobile-background.webp' // re-encoded by the owner 2026-12-03 (was .png)
// Founder
import founderCrossedArms from '@hero-assets/founder/founder-crossed-arms.png'
// Foreground (laptop.png stays in the asset folder but is no longer used in the composition)
import platformRing from '@hero-assets/foreground/platform/platform-ring.png'
// Effects
import energyTrailA from '@hero-assets/effects/energy-trails/energy-trail-a.png'
import energyTrailB from '@hero-assets/effects/energy-trails/energy-trail-b.png'
import particles from '@hero-assets/effects/particles/particles.png'
import lensFlare from '@hero-assets/effects/light-effects/lens-flare.png'
import waveGrid from '@hero-assets/effects/wave-grid/wave-grid.png'
// Glass panel references (preview only: to be rebuilt as HTML/CSS/SVG)
import panelWebsite from '@hero-assets/glass-panels/references/01-website-lead-capture.webp'
import panelCrm from '@hero-assets/glass-panels/references/02-crm-gohighlevel.webp'
import panelAi from '@hero-assets/glass-panels/references/03-ai-voice-chat-assist.webp'
import panelAutomation from '@hero-assets/glass-panels/references/04-automation-integrations.webp'
import panelBooking from '@hero-assets/glass-panels/references/05-booking-calendar-appointments.webp'
import panelAnalytics from '@hero-assets/glass-panels/references/06-analytics-reports-growth.webp'
// Brand
import vabLogo from '@hero-assets/brand/vab-logo/vab-logo-original.png'
import highlevelLogo from '@hero-assets/brand/technology-logos/highlevel-white.png'
import n8nLogo from '@hero-assets/brand/technology-logos/n8n-white.png'
import zapierLogo from '@hero-assets/brand/technology-logos/zapier-white.png'
import wordpressLogo from '@hero-assets/brand/technology-logos/wordpress-white.png'

export interface HeroImage {
  src: string
  width: number
  height: number
}

/**
 * Fractional bounding box of the visible artwork inside a padded image
 * (measured from the alpha channel during the Phase 2 audit). Used to crop
 * transparent padding without scaling or distorting the logo itself.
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
  founder: { src: founderCrossedArms, width: 1315, height: 1196 },
  platformRing: { src: platformRing, width: 1983, height: 793 },
  effects: {
    energyTrailA: { src: energyTrailA, width: 1774, height: 887 },
    energyTrailB: { src: energyTrailB, width: 1774, height: 887 },
    particles: { src: particles, width: 1774, height: 887 },
    lensFlare: { src: lensFlare, width: 2048, height: 768 },
    waveGrid: { src: waveGrid, width: 1983, height: 793 },
  },
  panels: {
    website: { src: panelWebsite, width: 900, height: 750 },
    crm: { src: panelCrm, width: 900, height: 750 },
    ai: { src: panelAi, width: 900, height: 750 },
    automation: { src: panelAutomation, width: 900, height: 750 },
    booking: { src: panelBooking, width: 900, height: 750 },
    analytics: { src: panelAnalytics, width: 900, height: 750 },
  },
  brand: {
    vabLogo: {
      src: vabLogo,
      width: 900,
      height: 450,
      trim: { x: 67 / 900, y: 19 / 450, w: (858 - 67) / 900, h: (428 - 19) / 450 },
    },
  },
  technologyLogos: {
    highlevel: {
      src: highlevelLogo,
      width: 4929,
      height: 1690,
      trim: { x: 383 / 4929, y: 378 / 1690, w: (4551 - 383) / 4929, h: (1312 - 378) / 1690 },
    },
    n8n: { src: n8nLogo, width: 480, height: 96, trim: FULL },
    zapier: { src: zapierLogo, width: 500, height: 136, trim: FULL },
    wordpress: {
      src: wordpressLogo,
      width: 1000,
      height: 1000,
      trim: { x: 166 / 1000, y: 166 / 1000, w: (834 - 166) / 1000, h: (834 - 166) / 1000 },
    },
  },
} as const satisfies {
  backgrounds: Record<'desktop' | 'mobile', HeroImage>
  founder: HeroImage
  platformRing: HeroImage
  effects: Record<string, HeroImage>
  panels: Record<string, HeroImage>
  brand: { vabLogo: TrimmedImage }
  technologyLogos: Record<string, TrimmedImage>
}

/** Assets the manifest marks as temporary placeholders for later replacement. */
export const TEMPORARY_ASSETS = ['backgrounds.desktop', 'backgrounds.mobile'] as const
