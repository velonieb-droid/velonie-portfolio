import { ContentPage } from '../../design-system/templates'
import type { PageContent } from '../../design-system/types'
import './case-studies.css'

/** Case-study page shell: the shared content template plus case-study-only styles (cs-*). */
export function CaseStudyLayout({ content }: { content: PageContent }) {
  return (
    <div className="cs-page">
      <ContentPage content={content} />
    </div>
  )
}
