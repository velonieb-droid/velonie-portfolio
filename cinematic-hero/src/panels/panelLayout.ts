/**
 * Placement of the six floating glass panels inside the hero stage.
 *
 * Coordinates are percentages of the stage box: `x` and `w` of its width, `y`
 * of its height. The stage keeps a fixed aspect ratio, so the composition holds
 * at every desktop size. Founder face sits at roughly x 40–63 %, y 14–40 %.
 *
 * Arrangement: an orbit mirrored around the founder at three depths.
 *   back  pair (AI, Booking)        small, high, behind the head
 *   mid   pair (Website, Analytics) at shoulder height
 *   front pair (Automation, CRM)    largest, flanking the platform
 * Entrance runs front → back.
 *
 * Tiers set z-order and parallax depth:
 *   back  = behind the founder, smaller, dimmer
 *   mid   = beside the founder
 *   front = in front of founder and platform, largest and sharpest
 */

export type PanelId = 'website' | 'crm' | 'ai' | 'automation' | 'booking' | 'analytics'
export type PanelTier = 'back' | 'mid' | 'front'

interface Placement {
  x: number
  y: number
  w: number
}

export interface PanelLayout {
  label: string
  tier: PanelTier
  desktop: Placement
  /** Tablet portrait / stacked layout. `null` hides the panel there. */
  tablet: Placement | null
  /** Phones. `null` hides the panel there. */
  mobile: Placement | null
  /** rotateY / rotateZ in degrees: left panels turn toward the founder (+), right panels (−). */
  tilt: { y: number; z: number }
  /**
   * Ambient motion: seconds per cycle, phase offset (s), vertical float (px) and
   * independent sway around the tilt (degrees, Y and Z axes).
   */
  float: { duration: number; delay: number; amplitude: number; swayY: number; swayZ: number }
  /** Entrance order (0 = first). */
  order: number
}

export const panelLayouts: Record<PanelId, PanelLayout> = {
  crm: {
    label: 'CRM / HighLevel',
    tier: 'front',
    desktop: { x: 67, y: 54, w: 33 },
    tablet: { x: 67, y: 54, w: 33 },
    mobile: { x: 58, y: 56, w: 40 },
    tilt: { y: -14, z: -1 },
    float: { duration: 9, delay: 0, amplitude: 18, swayY: 4, swayZ: 1.2 },
    order: 0,
  },
  website: {
    label: 'Website Lead Capture',
    tier: 'mid',
    desktop: { x: 3, y: 24, w: 26 },
    tablet: { x: 3, y: 24, w: 26 },
    mobile: { x: 2.5, y: 16, w: 33.5 },
    tilt: { y: 16, z: -1.2 },
    float: { duration: 10.5, delay: 1.2, amplitude: 16, swayY: 4.5, swayZ: 1.4 },
    order: 2,
  },
  analytics: {
    label: 'Analytics / Growth',
    tier: 'mid',
    desktop: { x: 72, y: 28, w: 26 },
    tablet: { x: 72, y: 28, w: 26 },
    mobile: { x: 63, y: 12, w: 34.5 },
    tilt: { y: -16, z: 1 },
    float: { duration: 11.5, delay: 0.6, amplitude: 20, swayY: 4, swayZ: 1.6 },
    order: 3,
  },
  ai: {
    label: 'AI Voice / Chat Assist',
    tier: 'back',
    desktop: { x: 21, y: 3, w: 19 },
    tablet: { x: 21, y: 3, w: 19 },
    mobile: null,
    tilt: { y: 10, z: -1.5 },
    float: { duration: 12, delay: 2.1, amplitude: 13, swayY: 3, swayZ: 1.2 },
    order: 4,
  },
  automation: {
    label: 'Automation Integrations',
    tier: 'front',
    desktop: { x: 0, y: 57, w: 31 },
    tablet: { x: 0, y: 57, w: 31 },
    mobile: { x: 2, y: 58, w: 38 },
    tilt: { y: 14, z: 1.2 },
    float: { duration: 8.5, delay: 1.8, amplitude: 15, swayY: 5, swayZ: 1.5 },
    order: 1,
  },
  booking: {
    label: 'Booking Systems',
    tier: 'back',
    desktop: { x: 62, y: 7, w: 19 },
    tablet: { x: 62, y: 7, w: 19 },
    mobile: null,
    tilt: { y: -10, z: 1.2 },
    float: { duration: 12.5, delay: 0.9, amplitude: 13, swayY: 3, swayZ: 1 },
    order: 5,
  },
}

/** Parallax travel in px at full pointer offset, per tier. */
export const tierDepth: Record<PanelTier, number> = { back: 7, mid: 15, front: 24 }
