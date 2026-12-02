import { heroAssets, type TrimmedImage as TrimmedImageAsset } from '../assets/heroAssets'
import { TrimmedImage } from './TrimmedImage'

interface TechLogo {
  name: string
  image: TrimmedImageAsset
  /** Optical height multiplier so wordmarks of different build read as one size. */
  scale: number
  /** Show the name as text when the supplied file is a symbol without a wordmark. */
  showLabel?: boolean
}

const LOGOS: TechLogo[] = [
  { name: 'HighLevel', image: heroAssets.technologyLogos.highlevel, scale: 1.12 },
  { name: 'n8n', image: heroAssets.technologyLogos.n8n, scale: 1 },
  { name: 'Zapier', image: heroAssets.technologyLogos.zapier, scale: 1.02 },
  { name: 'WordPress', image: heroAssets.technologyLogos.wordpress, scale: 1.2, showLabel: true },
]

/** The four official platform logos, shown as supplied (no recolouring or redrawing). */
export function TechnologyStrip() {
  return (
    <div className="tech-strip enter enter--tech">
      <p className="tech-strip__label" id="tech-strip-label">
        Built with
      </p>
      <ul className="tech-strip__list" aria-labelledby="tech-strip-label">
        {LOGOS.map((logo) => (
          <li className="tech-strip__item" key={logo.name}>
            <TrimmedImage
              image={logo.image}
              alt={logo.showLabel ? '' : logo.name}
              height={`calc(var(--tech-logo-h) * ${logo.scale})`}
            />
            {logo.showLabel && <span className="tech-strip__name">{logo.name}</span>}
          </li>
        ))}
      </ul>
    </div>
  )
}
