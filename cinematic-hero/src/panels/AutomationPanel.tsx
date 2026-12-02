import { heroAssets } from '../assets/heroAssets'
import { GlassPanel } from '../components/GlassPanel'
import { panelLayouts } from './panelLayout'

/**
 * Panel 4: Automation Integrations (n8n / Zapier / APIs).
 * PREVIEW: shows the approved reference image (glass-panels/references/04-automation-integrations.webp).
 * To be rebuilt as an editable HTML/CSS/SVG component before production.
 */
export function AutomationPanel() {
  return <GlassPanel id="automation" image={heroAssets.panels.automation} layout={panelLayouts.automation} />
}
