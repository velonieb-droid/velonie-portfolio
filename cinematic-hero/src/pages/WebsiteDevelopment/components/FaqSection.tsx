import { Accordion } from '../../../components/ui/Accordion'
import { TextLink } from '../../../components/ui/primitives'
import { links } from '../../../config/links'
import { faqIntro, ids } from '../data/content'
import { websiteDevelopmentFaq } from '../data/faq'
import { WdHeading, WdSection } from './parts'

/**
 * FAQ (the site's accessible Accordion). The same text is the page's FAQPage
 * JSON-LD in src/seo/pageHead.json; a test keeps the two identical.
 */
export function FaqSection() {
  return (
    <WdSection id={ids.faq} atmos="faq" tone="panel" labelledBy="wd-faq-title" className="wd-faq">
      <div className="wd-faq__layout">
        <div className="wd-faq__side">
          <WdHeading id="wd-faq-title" eyebrow={faqIntro.eyebrow} title={faqIntro.title} intro={faqIntro.intro} />
          <p className="wd-faq__more">
            Related services:{' '}
            <TextLink href={links.ghlCrmSetup} icon={false}>
              CRM setup
            </TextLink>
            ,{' '}
            <TextLink href={links.ghlWorkflowAutomation} icon={false}>
              workflow automation
            </TextLink>{' '}
            and{' '}
            <TextLink href={links.ghlSystemsAudit} icon={false}>
              systems audits
            </TextLink>
            .
          </p>
        </div>
        <Accordion className="wd-faq__list" defaultOpen={[websiteDevelopmentFaq[0].id]} items={websiteDevelopmentFaq.map((f) => ({ id: f.id, title: f.question, content: <p>{f.answer}</p> }))} />
      </div>
    </WdSection>
  )
}
