import { heroAssets } from '../assets/heroAssets'
import { GlassPanel } from '../components/GlassPanel'
import { panelLayouts } from './panelLayout'

/**
 * Panel 6: Analytics / Growth.
 * PREVIEW: shows the approved reference image (glass-panels/references/06-analytics-reports-growth.webp).
 * To be rebuilt as an editable HTML/CSS/SVG component before production.
 */
export function AnalyticsPanel() {
  return <GlassPanel id="analytics" image={heroAssets.panels.analytics} layout={panelLayouts.analytics} />
}
