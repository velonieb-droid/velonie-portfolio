import { useRef, useState } from 'react'
import { ContentPage } from '../../design-system/templates'
import type { PageContent } from '../../design-system/types'
import './tools-pages.css'

/*
 * Free Tools directory (live: /tools/). Copy is the live page's, verbatim.
 * The live landing descriptions differ from content/tools.ts, so the cards use
 * the landing text. Search and category filter mirror assets/tools/js/directory.js
 * (cards are plain links and work without it). No click tracking (the live page has none).
 */

type Category = 'business' | 'crm' | 'seo' | 'ai'

const CATEGORY_LABEL: Record<Category, string> = {
  business: 'Business',
  crm: 'CRM and messaging',
  seo: 'SEO',
  ai: 'AI and prompts',
}

const FILTERS: { value: 'all' | Category; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'business', label: 'Business' },
  { value: 'crm', label: 'CRM and messaging' },
  { value: 'seo', label: 'SEO' },
  { value: 'ai', label: 'AI and prompts' },
]

const TOOLS: { name: string; href: string; category: Category; keywords: string; description: string }[] = [
  {
    name: 'Invoice Generator',
    href: '/tools/invoice-generator/',
    category: 'business',
    keywords: 'invoice bill pdf logo line items tax discount freelancer receipt quote',
    description: 'Build a branded invoice with your logo, line items, tax and discount, watch it update live, and save it as a PDF.',
  },
  {
    name: 'Automation ROI Calculator',
    href: '/tools/automation-roi-calculator/',
    category: 'business',
    keywords: 'roi return payback time savings automation cost hours calculator leads',
    description: 'See how many hours and how much money manual work costs each year, and how quickly automating it would pay back.',
  },
  {
    name: 'SMS Segment and Cost Calculator',
    href: '/tools/sms-segment-calculator/',
    category: 'crm',
    keywords: 'sms text message segments characters gsm ucs-2 emoji cost campaign gohighlevel twilio counter',
    description: 'Count the segments in a text message, find the characters that raise the cost, and estimate the price of a campaign.',
  },
  {
    name: 'SEO Meta Tag Generator',
    href: '/tools/seo-meta-generator/',
    category: 'seo',
    keywords: 'title description open graph twitter card canonical robots html head page checker analyzer keywords audit',
    description: 'Check a page for title, description and keyword suggestions, then create the title, meta description, canonical, Open Graph and Twitter/X tags.',
  },
  {
    name: 'FAQ Schema Generator',
    href: '/tools/faq-schema-generator/',
    category: 'seo',
    keywords: 'json-ld structured data faqpage schema.org questions answers',
    description: 'Turn your questions and answers into valid Schema.org FAQPage JSON-LD that is safe to paste into a page.',
  },
  {
    name: 'AI Prompt Builder',
    href: '/tools/ai-prompt-builder/',
    category: 'ai',
    keywords: 'chatgpt claude gemini template prompt engineering agent crm automation',
    description: 'Build a clear, structured prompt for ChatGPT, Claude or Gemini from guided fields and ready-made templates.',
  },
]

/** The text directory.js searched: the card's text content plus its data-keywords. */
const searchText = (t: (typeof TOOLS)[number]) =>
  `${CATEGORY_LABEL[t.category]}Available ${t.name} ${t.description} Open tool → ${t.keywords}`.toLowerCase()

function ToolDirectory() {
  const [term, setTerm] = useState('')
  const [category, setCategory] = useState<'all' | Category>('all')
  const searchRef = useRef<HTMLInputElement>(null)

  const q = term.trim().toLowerCase()
  const visible = TOOLS.map((t) => (category === 'all' || t.category === category) && (!q || searchText(t).includes(q)))
  const shown = visible.filter(Boolean).length

  const clearSearch = () => {
    setTerm('')
    setCategory('all')
    searchRef.current?.focus()
  }

  return (
    <section className="sx sx--base ds-section tl-directory" aria-labelledby="tools-title">
      <div className="sx__inner">
        <h2 id="tools-title" className="visually-hidden">
          All tools
        </h2>
        <div className="tl-finder">
          <div>
            <label htmlFor="toolSearch" className="visually-hidden">
              Search tools
            </label>
            <input
              type="search"
              id="toolSearch"
              ref={searchRef}
              className="ds-input"
              placeholder="Search tools, for example invoice or SMS"
              autoComplete="off"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
            />
          </div>
          <div className="tl-filters" role="group" aria-label="Filter by category">
            {FILTERS.map((f) => (
              <button key={f.value} type="button" className="tl-filter" aria-pressed={category === f.value} onClick={() => setCategory(f.value)}>
                {f.label}
              </button>
            ))}
          </div>
          <p className="ds-field__hint" id="resultCount" role="status" aria-live="polite">
            {`${shown} of ${TOOLS.length} tools shown`}
          </p>
        </div>

        <ul className="ds-grid ds-grid--3 tl-tool-cards" role="list">
          {TOOLS.map((t, i) => (
            <li key={t.href} className="ds-card glass glass--interactive tl-tool-card" hidden={!visible[i]}>
              <div className="tl-tagrow">
                <span className="tl-tag">{CATEGORY_LABEL[t.category]}</span>
                <span className="tl-tag tl-tag--live">Available</span>
              </div>
              <h3 className="ds-card__title">
                <a href={t.href}>{t.name}</a>
              </h3>
              <p className="ds-card__body">{t.description}</p>
              <span className="tl-go" aria-hidden="true">
                Open tool →
              </span>
            </li>
          ))}
        </ul>
        {shown === 0 && (
          <div className="tl-empty">
            <p>No tools match that search.</p>
            <p>
              <button type="button" className="ds-btn-quiet" onClick={clearSearch}>
                Clear search
              </button>
            </p>
          </div>
        )}
      </div>
    </section>
  )
}

const content: PageContent = {
  hero: {
    breadcrumbs: [{ label: 'Portfolio', href: '/' }, { label: 'Free Tools' }],
    eyebrow: 'Free tools',
    title: 'Free tools for',
    titleAccent: 'business, SEO and automation',
    lede: 'Small, practical tools I built for the jobs that come up in almost every website and automation project. Use them as often as you like, with no login and no cost.',
    note: 'Every tool runs in your browser. What you type is not uploaded, stored or sent to an AI service.',
  },
  blocks: [
    { type: 'custom', render: () => <ToolDirectory /> },
    {
      type: 'cards',
      id: 'why',
      title: 'Why these tools are different',
      columns: 3,
      variant: 'compact',
      items: [
        { title: 'Private by design', body: 'The work happens on your device. There is no account, no upload and no saved history.' },
        { title: 'Honest about what they do', body: 'The generators follow fixed rules. Nothing here pretends to be AI, and nothing promises rankings.' },
        { title: 'Output you can use', body: 'Valid, escaped code and clean text you can copy or download and put straight to work.' },
      ],
    },
    {
      type: 'cta',
      id: 'about',
      title: 'Built by Velonie Baluarte',
      body: 'I am a GoHighLevel CRM and AI automation specialist. I build and test CRM workflows, integrations and websites for service businesses and agencies. If you need more than a tool, I can help with the full system.',
      actions: [{ label: 'View my portfolio', href: '/', variant: 'secondary' }],
    },
  ],
}

export default function ToolsIndexPage() {
  return <ContentPage content={content} />
}
