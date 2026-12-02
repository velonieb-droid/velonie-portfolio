import { heroAssets } from '../assets/heroAssets'
import { GlassPanel } from '../components/GlassPanel'
import { panelLayouts } from './panelLayout'

/**
 * Panel 2: CRM / HighLevel contact pipeline.
 * PREVIEW: shows the approved reference image (glass-panels/references/02-crm-gohighlevel.webp).
 * To be rebuilt as an editable HTML/CSS/SVG component before production.
 */
export function CRMPipelinePanel() {
  return <GlassPanel id="crm" image={heroAssets.panels.crm} layout={panelLayouts.crm} />
}
