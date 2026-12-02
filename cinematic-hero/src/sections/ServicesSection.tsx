import { sectionIds } from '../config/links'
import { analyticsIntro, analyticsServices, roles, rolesIntro } from '../content/services'
import { SectionContainer, SectionHeading } from '../components/ui/primitives'
import { RevealOnScroll } from '../components/ui/RevealOnScroll'
import { ServiceExplorer } from './ServiceExplorer'

/** What I do (#roles): CRM, automation and websites. */
export function ServicesSection() {
  return (
    <SectionContainer id={sectionIds.roles} labelledBy="roles-title" tone="glow" className="services">
      <RevealOnScroll variant="clip">
        <SectionHeading id="roles-title" eyebrow={rolesIntro.eyebrow} title={rolesIntro.title} intro={rolesIntro.intro} align="split" />
      </RevealOnScroll>
      <RevealOnScroll variant="rise" delay={0.05}>
        <ServiceExplorer idBase="roles" services={roles} icons={['crm', 'automation', 'website']} diagram="flow" label="Services" />
      </RevealOnScroll>
    </SectionContainer>
  )
}

/** SEO, Search & Marketing Analytics (#marketing-analytics). */
export function MarketingAnalyticsSection() {
  return (
    <SectionContainer id={sectionIds.marketingAnalytics} labelledBy="analytics-title" tone="base" className="services services--analytics">
      <RevealOnScroll variant="clip">
        <SectionHeading id="analytics-title" eyebrow={analyticsIntro.eyebrow} title={analyticsIntro.title} intro={analyticsIntro.intro} align="split" />
      </RevealOnScroll>
      <RevealOnScroll variant="rise" delay={0.05}>
        <ServiceExplorer idBase="analytics" services={analyticsServices} icons={['seo', 'roi', 'spark']} diagram="funnel" label="SEO and analytics services" />
      </RevealOnScroll>
    </SectionContainer>
  )
}
