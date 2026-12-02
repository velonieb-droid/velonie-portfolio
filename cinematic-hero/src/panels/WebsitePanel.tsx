import { heroAssets } from '../assets/heroAssets'
import { GlassPanel } from '../components/GlassPanel'
import { panelLayouts } from './panelLayout'

/**
 * Panel 1: Website Lead Capture.
 * PREVIEW: shows the approved reference image (glass-panels/references/01-website-lead-capture.webp).
 * To be rebuilt as an editable HTML/CSS/SVG component before production.
 */
export function WebsitePanel() {
  return <GlassPanel id="website" image={heroAssets.panels.website} layout={panelLayouts.website} />
}
