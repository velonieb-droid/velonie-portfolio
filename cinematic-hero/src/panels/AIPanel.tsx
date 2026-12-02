import { heroAssets } from '../assets/heroAssets'
import { GlassPanel } from '../components/GlassPanel'
import { panelLayouts } from './panelLayout'

/**
 * Panel 3: AI Voice / Chat Assist.
 * PREVIEW: shows the approved reference image (glass-panels/references/03-ai-voice-chat-assist.webp).
 * To be rebuilt as an editable HTML/CSS/SVG component before production.
 */
export function AIPanel() {
  return <GlassPanel id="ai" image={heroAssets.panels.ai} layout={panelLayouts.ai} />
}
