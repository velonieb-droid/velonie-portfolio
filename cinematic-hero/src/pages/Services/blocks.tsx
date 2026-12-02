import { links } from '../../config/links'
import { ActionRow, Section, StatGrid } from '../../design-system/components'
import type { Action, Block } from '../../design-system/types'
import './services.css'

/*
 * Helpers shared by the five service pages. Only markup patterns live here;
 * every page keeps its own copy in content/*.ts (migrated verbatim).
 */

/** Hero buttons used on every live service page ("../#book", "../#projects"). */
export const serviceHeroActions: Action[] = [
  { label: 'Book My Free Systems Call', href: links.bookCall, variant: 'primary' },
  { label: 'See Project Work', href: links.work, variant: 'secondary' },
]

/** The small line under the hero buttons on every live service page. */
export const serviceHeroNote = '20 minutes · no pitch · written next-step plan after the call'

/** Closing CTA buttons: booking + the page's own email subject (href kept exactly as live). */
export const closingActions = (mailto: string): Action[] => [
  { label: 'Book My Free Systems Call', href: links.bookCall, variant: 'primary' },
  { label: 'Email Me', href: mailto, variant: 'secondary' },
]

/** The live "A → B → C" workflow line as flow nodes (numbered in order). */
export const flowNodes = (labels: string[]) => labels.map((label, i) => ({ stage: String(i + 1).padStart(2, '0'), label }))

/**
 * The live "Proof" section: short figures with a line each, followed by the
 * case-study buttons, kept together in one section.
 */
export function proofBlock(opts: {
  eyebrow: string
  title: string
  items: { value: string; label: string }[]
  actions: Action[]
  id?: string
}): Block {
  return {
    type: 'custom',
    id: opts.id,
    render: () => (
      <Section id={opts.id} eyebrow={opts.eyebrow} title={opts.title} atmos="cases">
        <StatGrid items={opts.items} />
        <ActionRow actions={opts.actions} className="svc-proof__actions" />
      </Section>
    ),
  }
}
