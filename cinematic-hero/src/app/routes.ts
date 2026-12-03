import type { ComponentType } from 'react'
import { normalizePath, ROUTE_MANIFEST, type RouteInfo } from './routeManifest'

export { normalizePath, PASSTHROUGH_FILES, ROUTE_MANIFEST } from './routeManifest'
export type { BackgroundProfile, RouteInfo, RouteKind } from './routeManifest'

export interface PageModule {
  default: ComponentType
}

export interface RouteDef extends RouteInfo {
  load: () => Promise<PageModule>
}

/** Lazy page modules: each route is its own chunk. */
const LOADERS: Record<string, () => Promise<PageModule>> = {
  home: () => import('../pages/Home/HomePage'),
  hireMe: () => import('../pages/HireMe/HireMePage'),
  ghlSpecialist: () => import('../pages/Services/pages/GhlSpecialistPage'),
  ghlCrmSetup: () => import('../pages/Services/pages/GhlCrmSetupPage'),
  ghlWorkflowAutomation: () => import('../pages/Services/pages/GhlWorkflowAutomationPage'),
  n8nGhlIntegration: () => import('../pages/Services/pages/N8nGhlIntegrationPage'),
  ghlSystemsAudit: () => import('../pages/Services/pages/GhlSystemsAuditPage'),
  websiteDevelopment: () => import('../pages/WebsiteDevelopment/WebsiteDevelopmentPage'),
  caseSystemsAudit: () => import('../pages/CaseStudies/pages/SystemsAuditCasePage'),
  caseAutomationBuild: () => import('../pages/CaseStudies/pages/AutomationBuildCasePage'),
  caseGoogleAds: () => import('../pages/CaseStudies/pages/GoogleAdsCasePage'),
  tools: () => import('../pages/Tools/ToolsIndexPage'),
  toolSeoMeta: () => import('../pages/Tools/pages/SeoMetaGeneratorPage'),
  toolFaqSchema: () => import('../pages/Tools/pages/FaqSchemaGeneratorPage'),
  toolPromptBuilder: () => import('../pages/Tools/pages/AiPromptBuilderPage'),
  toolInvoice: () => import('../pages/Tools/pages/InvoiceGeneratorPage'),
  toolRoi: () => import('../pages/Tools/pages/AutomationRoiCalculatorPage'),
  toolSms: () => import('../pages/Tools/pages/SmsSegmentCalculatorPage'),
  seoReporting: () => import('../pages/Legal/SeoReportingPage'),
  privacyPolicy: () => import('../pages/Legal/PrivacyPolicyPage'),
}

export const ROUTES: RouteDef[] = ROUTE_MANIFEST.map((r) => ({ ...r, load: LOADERS[r.id] }))

const byPath = new Map(ROUTES.map((r) => [r.path, r]))

export function matchRoute(pathname: string): RouteDef | undefined {
  return byPath.get(normalizePath(pathname))
}

export const routeById = (id: string) => ROUTES.find((r) => r.id === id)!
