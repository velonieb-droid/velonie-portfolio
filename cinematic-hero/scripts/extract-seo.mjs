// Extracts the <head> SEO metadata of every live page into src/seo/legacyHead.json.
//
// Read-only: it parses the original HTML files in the repository root and never
// writes outside cinematic-hero/. Re-run after the live pages change:
//   node scripts/extract-seo.mjs
//
// Captured per page: <html lang>, <title>, every <meta name|property> except
// charset/viewport, canonical/icon/alternate links, and each JSON-LD block
// (parsed, so the prerender can serialize it once per page without duplicates).
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const repo = resolve(here, '../..')
const out = resolve(here, '../src/seo/legacyHead.json')

/** Route id → original file (relative to the repository root). */
export const SOURCES = {
  home: 'index.html',
  hireMe: 'hire-me/index.html',
  ghlSpecialist: 'go-highlevel-automation-specialist/index.html',
  ghlCrmSetup: 'ghl-crm-setup/index.html',
  ghlWorkflowAutomation: 'ghl-workflow-automation/index.html',
  n8nGhlIntegration: 'n8n-go-highlevel-integration/index.html',
  ghlSystemsAudit: 'ghl-systems-audit/index.html',
  caseSystemsAudit: 'case-study-systems-audit.html',
  caseAutomationBuild: 'case-study-automation-build.html',
  caseGoogleAds: 'case-study-google-ads-conversion-qa.html',
  tools: 'tools/index.html',
  toolSeoMeta: 'tools/seo-meta-generator/index.html',
  toolFaqSchema: 'tools/faq-schema-generator/index.html',
  toolPromptBuilder: 'tools/ai-prompt-builder/index.html',
  toolInvoice: 'tools/invoice-generator/index.html',
  toolRoi: 'tools/automation-roi-calculator/index.html',
  toolSms: 'tools/sms-segment-calculator/index.html',
  seoReporting: 'seo-reporting.html',
  privacyPolicy: 'privacy-policy.html',
}

const decode = (s) =>
  s
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')

const attrs = (tag) => {
  const o = {}
  for (const m of tag.matchAll(/([a-zA-Z:-]+)\s*=\s*("([^"]*)"|'([^']*)')/g)) o[m[1].toLowerCase()] = decode(m[3] ?? m[4] ?? '')
  return o
}

const result = {}
for (const [id, file] of Object.entries(SOURCES)) {
  const html = readFileSync(resolve(repo, file), 'utf8')
  const head = html.slice(0, html.search(/<\/head>/i))
  const lang = attrs(html.match(/<html\b[^>]*>/i)?.[0] ?? '').lang ?? 'en'
  const title = decode(head.match(/<title>([\s\S]*?)<\/title>/i)?.[1].trim() ?? '')
  const meta = []
  for (const m of head.matchAll(/<meta\b[^>]*>/gi)) {
    const a = attrs(m[0])
    if (a.charset || a.name === 'viewport' || a['http-equiv']) continue
    if (a.name) meta.push({ name: a.name, content: a.content ?? '' })
    else if (a.property) meta.push({ property: a.property, content: a.content ?? '' })
  }
  const links = []
  for (const m of head.matchAll(/<link\b[^>]*>/gi)) {
    const a = attrs(m[0])
    const rel = (a.rel ?? '').toLowerCase()
    if (['canonical', 'icon', 'apple-touch-icon', 'alternate', 'shortcut icon'].includes(rel)) links.push(a)
  }
  const jsonLd = []
  for (const m of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    jsonLd.push(JSON.parse(m[1]))
  }
  result[id] = { source: file, lang, title, meta, links, jsonLd }
}

writeFileSync(out, JSON.stringify(result, null, 2) + '\n')
console.log(`Wrote ${Object.keys(result).length} pages → ${out}`)
