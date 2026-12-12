import { HeroSection } from '../../components/HeroSection'
import { VABLogoIntro } from '../../intro/VABLogoIntro'
import { AboutSection, CareerTimelineSection } from '../../sections/AboutSection'
import { BookingSection, ContactSection, FAQSection } from '../../sections/ClosingSections'
import { EngagementSection } from '../../sections/EngagementSection'
import { FeaturedCaseStudiesSection } from '../../sections/FeaturedCaseStudiesSection'
import { FreeToolsSection } from '../../sections/FreeToolsSection'
import { IntroductionSection } from '../../sections/IntroductionSection'
import { LiveWebsitesSection } from '../../sections/LiveWebsitesSection'
import { ProcessSection } from '../../sections/ProcessSection'
import { ProjectsSection } from '../../sections/ProjectsSection'
import { ReliabilitySection } from '../../sections/ReliabilitySection'
import { SampleWorksSection } from '../../sections/SampleWorksSection'
import { MarketingAnalyticsSection, ServicesSection } from '../../sections/ServicesSection'
import { SystemsLabSection } from '../../sections/SystemsLabSection'
import { TechnologyStackSection } from '../../sections/TechnologyStackSection'
import { VisitorPathwaysSection } from '../../sections/VisitorPathwaysSection'
import { WebStudioSection } from '../../sections/WebStudioSection'

/**
 * The homepage: the approved cinematic hero and every existing homepage section.
 * The "What I do, in under a minute." introduction video follows the Free Tools band.
 * Section ids are preserved so existing inbound anchors (/#book, /#projects,
 * /#how-i-solve-it …) keep working.
 */
export default function HomePage() {
  return (
    <>
      <VABLogoIntro />
      <HeroSection />
      <FreeToolsSection />
      <IntroductionSection />
      <SystemsLabSection />
      <FeaturedCaseStudiesSection />
      <VisitorPathwaysSection />
      <ProjectsSection />
      <SampleWorksSection />
      <LiveWebsitesSection />
      <WebStudioSection />
      <ServicesSection />
      <MarketingAnalyticsSection />
      <ReliabilitySection />
      <ProcessSection />
      <EngagementSection />
      <TechnologyStackSection />
      <AboutSection />
      <CareerTimelineSection />
      <FAQSection />
      <BookingSection />
      <ContactSection />
    </>
  )
}
