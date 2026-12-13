import { HeroSection } from '../../components/HeroSection'
import { VABLogoIntro } from '../../intro/VABLogoIntro'
import { AboutSection } from '../../sections/AboutSection'
import { BookingSection, ContactSection, FAQSection } from '../../sections/ClosingSections'
import { EngagementSection } from '../../sections/EngagementSection'
import { FreeToolsSection } from '../../sections/FreeToolsSection'
import { IntroductionSection } from '../../sections/IntroductionSection'
import { LiveWebsitesSection } from '../../sections/LiveWebsitesSection'
import { ProcessSection } from '../../sections/ProcessSection'
import { ProjectsSection } from '../../sections/ProjectsSection'
import { ReliabilitySection } from '../../sections/ReliabilitySection'
import { SampleWorksSection } from '../../sections/SampleWorksSection'
import { SystemsLabSection } from '../../sections/SystemsLabSection'
import { TechnologyStackSection } from '../../sections/TechnologyStackSection'
import { VisitorPathwaysSection } from '../../sections/VisitorPathwaysSection'
import { WebStudioSection } from '../../sections/WebStudioSection'

/**
 * The homepage: the approved cinematic hero, then the sections in the owner's order.
 * The "What I do, in under a minute." introduction video follows the Free Tools band, and Velonie Web Studio follows it.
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
      <WebStudioSection />
      <SystemsLabSection />
      <VisitorPathwaysSection />
      <ProjectsSection />
      <SampleWorksSection />
      <LiveWebsitesSection />
      <ReliabilitySection />
      <ProcessSection />
      <EngagementSection />
      <TechnologyStackSection />
      <AboutSection />
      <FAQSection />
      <BookingSection />
      <ContactSection />
    </>
  )
}
