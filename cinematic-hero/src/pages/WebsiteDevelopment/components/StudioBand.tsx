import { RevealOnScroll } from '../../../components/ui/RevealOnScroll'
import { WebStudioLink } from '../../../components/ui/WebStudioLink'
import { webStudio } from '../../../content/webStudio'
import { ids, studio } from '../data/content'
import { WdSection } from './parts'

/** Introduces Velonie Web Studio, the dedicated website division, right after this page's own demos. */
export function StudioBand() {
  return (
    <WdSection id={ids.studio} atmos="projects" tone="deep" labelledBy="wd-studio-title" className="wd-studio">
      <RevealOnScroll variant="rise" className="wd-studio__panel">
        <div>
          <p className="eyebrow">{studio.eyebrow}</p>
          <h2 id="wd-studio-title" className="wd-studio__title">
            {webStudio.name}
          </h2>
        </div>
        <div>
          <p className="wd-studio__body">{studio.body}</p>
          <WebStudioLink location="website_development" className="btn btn--primary" iconSize={18}>
            <span>{studio.cta}</span>
          </WebStudioLink>
        </div>
      </RevealOnScroll>
    </WdSection>
  )
}
