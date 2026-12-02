import { heroAssets } from '../../assets/heroAssets'
import type { StackLogo } from '../../content/profile'
import { TrimmedImage } from '../TrimmedImage'

/**
 * Official logo where one was supplied (HighLevel, n8n, Zapier, WordPress),
 * shown exactly as supplied; otherwise a clean text label. No invented logos,
 * no affiliation or partner badges.
 */
export function TechnologyLogo({ name, logo, height = '1.1rem' }: { name: string; logo?: StackLogo; height?: string }) {
  if (!logo) return <span className="tech-label">{name}</span>
  const image = heroAssets.technologyLogos[logo]
  return (
    <span className="tech-logo" title={name}>
      <TrimmedImage image={image} alt={logo === 'wordpress' ? '' : name} height={height} />
      {logo === 'wordpress' && <span className="tech-logo__name">WordPress</span>}
    </span>
  )
}
