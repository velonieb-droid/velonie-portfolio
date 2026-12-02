import { useEffect, useState } from 'react'
import { Paragraphs, RichList } from './RichText'
import type { LegalSection } from './types'

/**
 * Long-form legal / policy text: a sticky table of contents (desktop) that
 * highlights the section being read, and readable measure-limited prose.
 * Section ids are the live page's anchors, so existing deep links still work.
 */
export function LegalBody({ sections, toc, updated }: { sections: LegalSection[]; toc: boolean; updated?: string }) {
  const [active, setActive] = useState<string | null>(null)

  useEffect(() => {
    if (!toc || typeof IntersectionObserver === 'undefined') return
    const els = sections.map((s) => document.getElementById(s.id)).filter((el): el is HTMLElement => !!el)
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (vis[0]) setActive(vis[0].target.id)
      },
      { rootMargin: '-20% 0px -65% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [sections, toc])

  return (
    <div className={toc ? 'ds-legal ds-legal--toc' : 'ds-legal'}>
      {toc && (
        <nav className="ds-toc glass" aria-labelledby="toc-title">
          <h2 id="toc-title" className="ds-toc__title">
            On this page
          </h2>
          <ol>
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} aria-current={active === s.id ? 'location' : undefined}>
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      )}
      <div className="ds-legal__text">
        {updated && <p className="ds-legal__updated">{updated}</p>}
        {sections.map((s) => (
          <section key={s.id} className="ds-legal__section" aria-labelledby={s.id}>
            <h2 id={s.id}>{s.title}</h2>
            <Paragraphs text={s.body} />
            <RichList items={s.list} />
            {s.subsections?.map((sub, i) => (
              <div key={sub.title + i} className="ds-legal__sub">
                <h3 id={sub.id}>{sub.title}</h3>
                <Paragraphs text={sub.body} />
                <RichList items={sub.list} />
              </div>
            ))}
          </section>
        ))}
      </div>
    </div>
  )
}
