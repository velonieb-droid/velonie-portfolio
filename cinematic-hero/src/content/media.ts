/**
 * Every existing portfolio media file the site uses, referenced at its live
 * URL (/assets/…). The files are the originals in ../assets: the dev server
 * serves them read-only and the build copies them unchanged, so URLs used in
 * VideoObject schema and Open Graph tags stay valid. Pixel sizes are the
 * files' real dimensions (for width/height → no layout shift).
 */
export const site = (path: string) => `/assets/${path}`

// Introduction video (on-page): the 56-second "What I Do" introduction, 1280×720 web
// encode, with captions. The previous intro (velonie-intro.mp4 + poster) stays in
// ../assets unchanged, so switching back is a two-line change.
// Also: the 30-second hero reel from the old hero card.
const introVideo = site('velonie-what-i-do-56s-web.mp4')
const introPoster = site('velonie-what-i-do-poster.jpg')
const introVtt = site('velonie-what-i-do.vtt')
const heroReel = site('velonie-hero-vertical-30s-web.mp4')
const heroReelPoster = site('velonie-hero-vertical-poster.jpg')

// Featured case-study overview videos (already published on each case-study page)
const auditVideo = site('velonie-systems-audit-30s-web.mp4')
const auditPoster = site('velonie-systems-audit-poster.webp')
const buildVideo = site('velonie-automation-build-30s-web.mp4')
const buildPoster = site('velonie-automation-build-poster.webp')
const adsVideo = site('velonie-google-ads-confidential-30s-web.mp4')
const adsPoster = site('velonie-google-ads-poster.webp')

// "How I solve it" explainers: video, poster, captions
const hisAiMp4 = site('how-i-solve-it/ai-assistance.mp4')
const hisAiPoster = site('how-i-solve-it/ai-assistance.webp')
const hisAiVtt = site('how-i-solve-it/ai-assistance.vtt')
const hisBookingMp4 = site('how-i-solve-it/booking-problems.mp4')
const hisBookingPoster = site('how-i-solve-it/booking-problems.webp')
const hisBookingVtt = site('how-i-solve-it/booking-problems.vtt')
const hisBrokenMp4 = site('how-i-solve-it/broken-automations.mp4')
const hisBrokenPoster = site('how-i-solve-it/broken-automations.webp')
const hisBrokenVtt = site('how-i-solve-it/broken-automations.vtt')
const hisConversionMp4 = site('how-i-solve-it/conversion-tracking.mp4')
const hisConversionPoster = site('how-i-solve-it/conversion-tracking.webp')
const hisConversionVtt = site('how-i-solve-it/conversion-tracking.vtt')
const hisManualMp4 = site('how-i-solve-it/manual-work.mp4')
const hisManualPoster = site('how-i-solve-it/manual-work.webp')
const hisManualVtt = site('how-i-solve-it/manual-work.vtt')
const hisMissingMp4 = site('how-i-solve-it/missing-leads.mp4')
const hisMissingPoster = site('how-i-solve-it/missing-leads.webp')
const hisMissingVtt = site('how-i-solve-it/missing-leads.vtt')

// Sample works screenshots
const shotPipeline = site('ghl-crm-pipeline.webp')
const shotWebhook = site('ghl-webhook-workflow.webp')
const shotOnboarding = site('ghl-client-onboarding.webp')
const shotZapier = site('zapier-workflow.webp')
const shotN8n = site('n8n-seo-report-full.webp')

export interface Img {
  src: string
  width: number
  height: number
}

export interface VideoAsset {
  src: string
  type: 'video/mp4'
  poster: Img
  captions?: string
}

const img = (src: string, width: number, height: number): Img => ({ src, width, height })
const video = (src: string, poster: Img, captions?: string): VideoAsset => ({ src, type: 'video/mp4', poster, captions })

export const media = {
  intro: video(introVideo, img(introPoster, 1280, 720), introVtt),
  heroReel: video(heroReel, img(heroReelPoster, 720, 1280)),
  cases: {
    audit: video(auditVideo, img(auditPoster, 720, 1280)),
    build: video(buildVideo, img(buildPoster, 720, 1280)),
    ads: video(adsVideo, img(adsPoster, 720, 1280)),
  },
  his: {
    missingLeads: video(hisMissingMp4, img(hisMissingPoster, 1200, 900), hisMissingVtt),
    bookingProblems: video(hisBookingMp4, img(hisBookingPoster, 1200, 900), hisBookingVtt),
    brokenAutomations: video(hisBrokenMp4, img(hisBrokenPoster, 1200, 900), hisBrokenVtt),
    manualWork: video(hisManualMp4, img(hisManualPoster, 1200, 900), hisManualVtt),
    conversionTracking: video(hisConversionMp4, img(hisConversionPoster, 1200, 900), hisConversionVtt),
    aiAssistance: video(hisAiMp4, img(hisAiPoster, 1200, 900), hisAiVtt),
  },
  shots: {
    pipeline: img(shotPipeline, 1137, 1234),
    webhook: img(shotWebhook, 1600, 717),
    onboarding: img(shotOnboarding, 1600, 701),
    zapier: img(shotZapier, 1600, 781),
    n8n: img(shotN8n, 1600, 820),
  },
} as const
