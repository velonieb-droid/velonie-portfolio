import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createToolTracker, type ToolTracker } from '../../analytics'
import { Icon } from '../../components/ui/Icon'
import { freeTools } from '../../content/tools'
import { Blocks } from '../../design-system/BlockRenderer'
import { LinkList, PageHero, Section } from '../../design-system/components'
import type { Block, PageHeroData } from '../../design-system/types'

/**
 * Shared layout for every free tool (usability first, decoration last):
 *   breadcrumbs → title + privacy note → the working tool → the live page's
 *   guide (prose blocks) → the other tools.
 * The background runs in its calm 'utility' profile on these routes.
 */
export interface ToolLayoutProps {
  /** Route path, e.g. '/tools/sms-segment-calculator/'. */
  path: string
  hero: Omit<PageHeroData, 'breadcrumbs'>
  /** The live page's privacy line ("Runs in your browser…"). */
  localNote: string
  /** The live page's <noscript> notice. */
  noscript?: string
  /** The tool itself (ToolWorkspace etc.). */
  children: ReactNode
  /** The live page's guide and notes below the tool. */
  guide?: Block[]
}

export function ToolLayout({ path, hero, localNote, noscript, children, guide }: ToolLayoutProps) {
  const others = freeTools.filter((t) => t.href !== path)
  return (
    <article className="ds-page ds-tool-page">
      <PageHero
        hero={{
          ...hero,
          breadcrumbs: [
            { label: 'Portfolio', href: '/' },
            { label: 'Free Tools', href: '/tools/' },
            { label: hero.title + (hero.titleAccent ? ` ${hero.titleAccent}` : '') },
          ],
          note: undefined,
        }}
      />
      <section className="sx sx--base ds-tool" aria-label="Tool">
        <div className="sx__inner">
          <p className="ds-pill">
            <Icon name="shield" size={16} /> {localNote}
          </p>
          {noscript && (
            <noscript>
              <p className="ds-callout ds-callout--warn">{noscript}</p>
            </noscript>
          )}
          <div className="ds-tool__body">{children}</div>
        </div>
      </section>
      {guide && <Blocks blocks={guide} />}
      <Section eyebrow="Free Tools" title="More free tools" atmos="utility">
        <LinkList items={others.map((t) => ({ label: t.name, desc: t.description, href: t.href }))} />
      </Section>
    </article>
  )
}

/**
 * GA4 tool tracker with the live tool's id. `tool_open` is sent once per page
 * view (guarded against React StrictMode's double effect in development).
 */
export function useToolTracker(toolId: string): ToolTracker {
  const [tracker] = useState(() => createToolTracker(toolId))
  const opened = useRef(false)
  useEffect(() => {
    if (opened.current) return
    opened.current = true
    tracker.open()
  }, [tracker])
  return tracker
}
