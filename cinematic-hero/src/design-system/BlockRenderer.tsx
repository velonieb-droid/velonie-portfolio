import { Fragment, useId } from 'react'
import { FlowDiagram } from '../components/motion/FlowDiagram'
import { Accordion } from '../components/ui/Accordion'
import { Callout, CardGrid, CtaBand, DataTable, Figure, FindingList, LinkList, Paragraphs, RichList, Section, StatGrid, Timeline, VideoPlayer } from './components'
import { LegalBody } from './LegalBody'
import { renderRich } from './RichText'
import type { Block } from './types'

/** Renders one content block with the shared section scaffolding. */
export function BlockView({ block }: { block: Block }) {
  const uid = useId().replace(/:/g, '')
  const { id, eyebrow, title, intro, atmos, tone } = block
  const frame = { id, eyebrow, title, intro, atmos, tone }

  switch (block.type) {
    case 'prose':
      return (
        <Section {...frame} className="ds-prose-block">
          <div className={block.aside ? 'ds-prose ds-prose--aside' : 'ds-prose'}>
            <div className="ds-prose__main">
              <Paragraphs text={block.body} />
              <RichList items={block.list} ordered={block.ordered} className="ds-list ds-list--check" />
            </div>
            {block.aside && (
              <aside className="ds-prose__aside glass">
                {block.aside.title && <p className="ds-prose__aside-title">{block.aside.title}</p>}
                <Paragraphs text={block.aside.body} />
              </aside>
            )}
          </div>
        </Section>
      )
    case 'cards':
      return (
        <Section {...frame}>
          <CardGrid items={block.items} columns={block.columns} variant={block.variant} />
          {block.footnote && <p className="ds-footnote">{renderRich(block.footnote)}</p>}
        </Section>
      )
    case 'steps':
      return (
        <Section {...frame}>
          <Timeline items={block.items} layout={block.layout} />
        </Section>
      )
    case 'flow':
      return (
        <Section {...frame}>
          <div className="ds-flow glass">
            <FlowDiagram nodes={block.nodes} label={block.label} variant="service" note={block.illustrative === false ? undefined : 'Illustrative workflow'} />
            {block.note && <p className="ds-flow__note">{renderRich(block.note)}</p>}
          </div>
        </Section>
      )
    case 'faq':
      return (
        <Section {...frame} className="ds-faq">
          <Accordion
            items={block.items.map((f, i) => ({ id: `${uid}-${i}`, title: f.q, content: <Paragraphs text={f.a} /> }))}
            multiple
          />
        </Section>
      )
    case 'links':
      return (
        <Section {...frame}>
          <LinkList items={block.items} />
        </Section>
      )
    case 'cta':
      return <CtaBand id={id} eyebrow={eyebrow} title={title} body={block.body} actions={block.actions} note={block.note} />
    case 'video':
      return (
        <Section {...frame}>
          <div className={block.side ? 'ds-media ds-media--side' : 'ds-media'}>
            <figure className="ds-media__player">
              <VideoPlayer video={block.video} />
              {block.caption && <figcaption>{renderRich(block.caption)}</figcaption>}
            </figure>
            {block.side && (
              <div className="ds-media__copy">
                <Paragraphs text={block.side} />
              </div>
            )}
          </div>
        </Section>
      )
    case 'image':
      return (
        <Section {...frame}>
          <div className={block.side ? 'ds-media ds-media--side' : 'ds-media'}>
            <Figure image={block.image} />
            {block.side && (
              <div className="ds-media__copy">
                <Paragraphs text={block.side} />
              </div>
            )}
          </div>
        </Section>
      )
    case 'stats':
      return (
        <Section {...frame}>
          <StatGrid items={block.items} />
        </Section>
      )
    case 'table':
      return (
        <Section {...frame}>
          <DataTable caption={block.caption} head={block.head} rows={block.rows} />
        </Section>
      )
    case 'findings':
      return (
        <Section {...frame}>
          <FindingList items={block.items} />
        </Section>
      )
    case 'legal':
      return (
        <Section {...frame} className="ds-legal-section">
          <LegalBody sections={block.sections} toc={block.toc ?? true} updated={block.updated} />
        </Section>
      )
    case 'callout':
      return (
        <Section {...frame} className="ds-callout-block">
          <Callout body={block.body} variant={block.variant} />
        </Section>
      )
    case 'custom':
      return <Fragment>{block.render()}</Fragment>
  }
}

export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, i) => (
        <BlockView key={(b.id ?? b.type) + i} block={b} />
      ))}
    </>
  )
}
