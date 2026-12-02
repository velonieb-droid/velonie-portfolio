import type { ReactNode } from 'react'
import type { AtmosphereKey } from '../background/atmosphere'
import type { IconName } from '../components/ui/Icon'
import type { Rich } from './RichText'

/*
 * Content schema shared by every page except the homepage (which keeps its
 * bespoke sections). Page files hold the copy (migrated verbatim from the live
 * pages); the design system decides how it looks.
 *
 * Heading levels are fixed by the renderer: the page hero is the only <h1>,
 * block titles are <h2>, item titles are <h3>.
 */

export interface Action {
  label: string
  href: string
  variant?: 'primary' | 'secondary' | 'text'
  /** Live-site analytics hooks (data-hero-cta / data-ft-loc / data-ft-tool). */
  heroCta?: string
  ftLoc?: string
  ftTool?: string
}

export interface Crumb {
  label: string
  href?: string
}

export interface VideoRef {
  src: string
  type?: string
  poster: string
  posterWidth: number
  posterHeight: number
  captions?: string
  /** Accessible name. */
  label: string
  aspect?: '16/9' | '4/3' | '9/16'
  /** GA4 portfolio_video_start, as on the live page (omit if the live page did not track it). */
  analytics?: { title: string; context: string }
}

export interface ImageRef {
  src: string
  alt: string
  width: number
  height: number
  caption?: Rich
}

export interface MetaItem {
  label: string
  value: Rich
}

export type StatusTone = 'implemented' | 'audit' | 'research' | 'proposed' | 'info' | 'warn'

export interface PageHeroData {
  breadcrumbs?: Crumb[]
  eyebrow?: string
  /** The <h1>. `titleAccent` is rendered after it in the accent colour (same heading). */
  title: string
  titleAccent?: string
  lede?: Rich | Rich[]
  actions?: Action[]
  /** Short facts shown as a definition list (client, scope, status …). */
  meta?: MetaItem[]
  chips?: string[]
  status?: { label: string; tone: StatusTone }
  note?: Rich
  media?: { video: VideoRef } | { image: ImageRef }
}

interface BlockBase {
  /** Anchor id (preserve the live page's ids where they exist). */
  id?: string
  eyebrow?: string
  title?: string
  intro?: Rich | Rich[]
  /** Background atmosphere while this block is in view. */
  atmos?: AtmosphereKey
  tone?: 'base' | 'deep' | 'glow' | 'panel'
}

export interface CardItem {
  title: string
  body?: Rich | Rich[]
  list?: Rich[]
  icon?: IconName
  /** Small label above the title (e.g. "01", a platform, a severity). */
  tag?: string
  /** Small line under the body (e.g. role or date). */
  meta?: string
  href?: string
  linkLabel?: string
  status?: { label: string; tone: StatusTone }
}

export interface StepItem {
  title: string
  label?: string
  body?: Rich | Rich[]
  list?: Rich[]
}

export interface FindingItem {
  /** e.g. "Critical", "High", "Medium" (copy from the live page). */
  severity?: string
  title: string
  finding: Rich | Rich[]
  fixTitle?: string
  fix?: Rich | Rich[]
  /** e.g. "Fixed", "Proposed", "Pending client" (copy from the live page). */
  status?: { label: string; tone: StatusTone }
}

export interface LegalSection {
  id: string
  title: string
  body?: Rich[]
  list?: Rich[]
  subsections?: { id?: string; title: string; body?: Rich[]; list?: Rich[] }[]
}

export type Block =
  | (BlockBase & { type: 'prose'; body: Rich[]; list?: Rich[]; ordered?: boolean; aside?: { title?: string; body: Rich | Rich[] } })
  | (BlockBase & { type: 'cards'; items: CardItem[]; columns?: 2 | 3 | 4; variant?: 'feature' | 'numbered' | 'compact'; footnote?: Rich })
  | (BlockBase & { type: 'steps'; items: StepItem[]; layout?: 'timeline' | 'row' })
  | (BlockBase & { type: 'flow'; nodes: { stage: string; label: string }[]; label: string; note?: Rich; illustrative?: boolean })
  | (BlockBase & { type: 'faq'; items: { q: string; a: Rich | Rich[] }[] })
  | (BlockBase & { type: 'links'; items: { label: string; desc?: Rich; href: string; tag?: string }[] })
  | (BlockBase & { type: 'cta'; body?: Rich | Rich[]; actions: Action[]; note?: Rich })
  | (BlockBase & { type: 'video'; video: VideoRef; caption?: Rich; side?: Rich[] })
  | (BlockBase & { type: 'image'; image: ImageRef; side?: Rich[] })
  | (BlockBase & { type: 'stats'; items: { value: string; label: string; note?: Rich }[] })
  | (BlockBase & { type: 'table'; caption?: string; head: string[]; rows: Rich[][] })
  | (BlockBase & { type: 'findings'; items: FindingItem[] })
  | (BlockBase & { type: 'legal'; sections: LegalSection[]; toc?: boolean; updated?: string })
  | (BlockBase & { type: 'callout'; variant?: 'info' | 'warn' | 'status'; body: Rich | Rich[] })
  | (BlockBase & { type: 'custom'; render: () => ReactNode })

export interface PageContent {
  hero: PageHeroData
  blocks: Block[]
}
