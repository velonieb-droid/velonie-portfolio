import { useLoadGate } from '../hooks/useLoadGate'
import { AIPanel } from '../panels/AIPanel'
import { AnalyticsPanel } from '../panels/AnalyticsPanel'
import { AutomationPanel } from '../panels/AutomationPanel'
import { BookingPanel } from '../panels/BookingPanel'
import { CRMPipelinePanel } from '../panels/CRMPipelinePanel'
import { WebsitePanel } from '../panels/WebsitePanel'
import type { CSSVars } from '../types'
import { LensFlareSweep } from './CinematicLighting'
import { EnergyTrailABack, EnergyTrailAFront, EnergyTrailB } from './EnergyTrailSystem'
import { FounderPortrait } from './FounderPortrait'
import { ConnectionLines, ParticleTexture, StageGlow } from './HeroEffects'
import { PlatformRing } from './PlatformRing'

interface HeroStageProps {
  reducedMotion: boolean
}

/**
 * The right-hand visual stage. Source order is the paint order, back to front:
 *
 *   glow → trail B → back panels → particle texture (back) → connectors
 *   → platform back half + disc lighting → trail A back half
 *   → FOUNDER → platform front rim → trail A front half → resting flare
 *   → mid panels → front panels → particle texture (front) → flare sweep
 *
 * Entrance delays are absolute hero-timeline marks. `--since` (seconds already
 * elapsed when the key images finished loading) is subtracted in CSS, so a slow
 * load shortens the wait instead of shifting the whole sequence.
 */
export function HeroStage({ reducedMotion }: HeroStageProps) {
  const { readyAt: since, markLoaded } = useLoadGate(2)

  return (
    <div
      className="stage"
      data-ready={since !== null}
      style={{ '--since': `${(since ?? 0).toFixed(3)}s` } as CSSVars}
      role="img"
      aria-label="Velonie Baluarte, founder of Velonie Automation, at the centre of a connected business system: website lead capture, HighLevel CRM, AI voice and chat, automation integrations, booking and analytics."
    >
      <StageGlow />
      <EnergyTrailB reducedMotion={reducedMotion} />
      <AIPanel />
      <BookingPanel />
      <ParticleTexture plane="back" reducedMotion={reducedMotion} />
      <ConnectionLines />
      <PlatformRing half="back" onLoad={markLoaded} />
      <EnergyTrailABack reducedMotion={reducedMotion} />
      <FounderPortrait onLoad={markLoaded} reducedMotion={reducedMotion} />
      <PlatformRing half="front" />
      <EnergyTrailAFront reducedMotion={reducedMotion} />
      <WebsitePanel />
      <AnalyticsPanel />
      <AutomationPanel />
      <CRMPipelinePanel />
      <ParticleTexture plane="front" reducedMotion={reducedMotion} />
      <LensFlareSweep reducedMotion={reducedMotion} />
    </div>
  )
}
