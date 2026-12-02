/**
 * The six existing free tools (live site /tools/), with their real page titles
 * and descriptions. Each links to its working page; nothing is recreated here.
 */
export type ToolIcon = 'invoice' | 'roi' | 'sms' | 'seo' | 'faq' | 'prompt'

export interface FreeTool {
  name: string
  href: string
  icon: ToolIcon
  description: string
}

const tool = (slug: string) => `/tools/${slug}/`

export const freeTools: FreeTool[] = [
  {
    name: 'Invoice Generator',
    href: tool('invoice-generator'),
    icon: 'invoice',
    description: 'Create a professional invoice with your logo, line items, tax and discount, then save it as a PDF. Free, no sign-up, and nothing leaves your browser.',
  },
  {
    name: 'Automation ROI Calculator',
    href: tool('automation-roi-calculator'),
    icon: 'roi',
    description: 'Estimate the hours and money manual work costs each year, and the return and payback period of automating it. Free, and it shows the formula it uses.',
  },
  {
    name: 'SMS Cost Calculator',
    href: tool('sms-segment-calculator'),
    icon: 'sms',
    description: 'Count SMS characters and segments, find the emoji or curly quotes that raise the cost, and estimate the price of a campaign. Free and browser-based.',
  },
  {
    name: 'SEO Meta Tag Generator',
    href: tool('seo-meta-generator'),
    icon: 'seo',
    description: 'Generate a title tag, meta description, canonical link, Open Graph and Twitter/X card tags with live character counts. Free, and it runs in your browser.',
  },
  {
    name: 'FAQ Schema Generator',
    href: tool('faq-schema-generator'),
    icon: 'faq',
    description: 'Create valid Schema.org FAQPage JSON-LD from your questions and answers. Add, edit and reorder items, then copy or download. Free and browser-based.',
  },
  {
    name: 'AI Prompt Builder',
    href: tool('ai-prompt-builder'),
    icon: 'prompt',
    description: 'Build clear, structured prompts for ChatGPT, Claude and Gemini from guided fields and templates. A prompt builder, not an AI: nothing is sent anywhere.',
  },
]

/** Existing hero copy that introduced the tools (old hero, second paragraph). */
export const freeToolsIntro =
  'Explore practical solutions for your business, or use free browser-based tools for invoices, automation ROI, SMS costs, SEO metadata, FAQ schema and AI prompt building.'
