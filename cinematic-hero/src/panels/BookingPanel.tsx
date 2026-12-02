import { heroAssets } from '../assets/heroAssets'
import { GlassPanel } from '../components/GlassPanel'
import { panelLayouts } from './panelLayout'

/**
 * Panel 5: Booking Systems (calendar and appointments).
 * PREVIEW: shows the approved reference image (glass-panels/references/05-booking-calendar-appointments.webp).
 * To be rebuilt as an editable HTML/CSS/SVG component before production.
 */
export function BookingPanel() {
  return <GlassPanel id="booking" image={heroAssets.panels.booking} layout={panelLayouts.booking} />
}
