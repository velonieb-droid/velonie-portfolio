import type { ReactNode } from 'react'
import { caseStudyPages, servicePages } from '../config/links'
import { Blocks } from './BlockRenderer'
import { PageHero } from './components'
import type { Block, PageContent } from './types'

/**
 * Page templates. Every non-home page is: one PageHero (the only <h1>) +
 * content blocks. The templates only add what a page type always has.
 */
export function ContentPage({ content, children }: { content: PageContent; children?: ReactNode }) {
  return (
    <article className="ds-page">
      <PageHero hero={content.hero} />
      <Blocks blocks={content.blocks} />
      {children}
    </article>
  )
}

/** "Related services" block: the other four service pages (same labels as the site navigation). */
export function relatedServicesBlock(currentPath: string, opts: { title?: string; eyebrow?: string; intro?: string; id?: string } = {}): Block {
  return {
    type: 'links',
    id: opts.id,
    eyebrow: opts.eyebrow ?? 'Related services',
    title: opts.title ?? 'Other parts of the system',
    intro: opts.intro,
    items: servicePages.filter((s) => s.href !== currentPath).map((s) => ({ label: s.label, desc: s.desc, href: s.href })),
  }
}

/** "More case studies" block: the other case studies. */
export function relatedCaseStudiesBlock(currentPath: string, opts: { title?: string; eyebrow?: string; id?: string } = {}): Block {
  return {
    type: 'links',
    id: opts.id,
    eyebrow: opts.eyebrow ?? 'More case studies',
    title: opts.title ?? 'Related work',
    items: caseStudyPages.filter((s) => s.href !== currentPath).map((s) => ({ label: s.label, desc: s.desc, href: s.href })),
  }
}

export const homeCrumb = { label: 'Home', href: '/' }
