import { AnalyticsSection } from './components/AnalyticsSection'
import { CinematicIntro } from './components/CinematicIntro'
import { DevelopmentProcess } from './components/DevelopmentProcess'
import { FaqSection } from './components/FaqSection'
import { InteractivePortfolio } from './components/InteractivePortfolio'
import { ProjectCta } from './components/ProjectCta'
import { SeoAeoSection } from './components/SeoAeoSection'
import { StudioBand } from './components/StudioBand'
import { VideoShowcase } from './components/VideoShowcase'
import { WebsiteCapabilities } from './components/WebsiteCapabilities'
import './website-development.css'

/**
 * /website-development/: the Website Development service page.
 *
 * Rendered inside the shared shell (App.tsx): global cinematic background,
 * navigation and footer. Each section names its background atmosphere with
 * data-atmos. Copy and media: ./data/content.ts; FAQ (also the FAQPage
 * JSON-LD): ./data/faq.ts; head metadata: src/seo/pageHead.json.
 */
export default function WebsiteDevelopmentPage() {
  return (
    <article className="wd-page">
      <CinematicIntro />
      <VideoShowcase />
      <InteractivePortfolio />
      <StudioBand />
      <WebsiteCapabilities />
      <SeoAeoSection />
      <AnalyticsSection />
      <DevelopmentProcess />
      <FaqSection />
      <ProjectCta />
    </article>
  )
}
