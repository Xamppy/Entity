import { getRecentAudits } from "@/actions/audit.actions"
import { safeAction } from "@/lib/utils"
import { AuditsView } from "@/components/dashboard/audits-view"

// ============================================
// Audits Page — /dashboard/audits (Server Component)
// ============================================

const DEMO_AUDITS = [
  {
    id: "audit-001",
    siteName: "Tienda Example",
    siteDomain: "tienda.example.com",
    siteUrl: "https://tienda.example.com",
    status: "COMPLETED" as const,
    aiReadinessScore: 62 as number | null,
    llmReadabilityScore: 68 as number | null,
    insightsCount: 5,
    criticalCount: 2,
    quickWinsCount: 4,
    startedAt: "2026-03-10T14:25:00Z",
    completedAt: "2026-03-10T14:30:00Z" as string | null,
  },
  {
    id: "audit-002",
    siteName: "Blog Corporativo",
    siteDomain: "blog.example.com",
    siteUrl: "https://blog.example.com",
    status: "ANALYZING" as const,
    aiReadinessScore: null as number | null,
    llmReadabilityScore: null as number | null,
    insightsCount: 0,
    criticalCount: 0,
    quickWinsCount: 0,
    startedAt: "2026-03-11T09:00:00Z",
    completedAt: null as string | null,
  },
  {
    id: "audit-003",
    siteName: "Landing Page",
    siteDomain: "landing.example.com",
    siteUrl: "https://landing.example.com",
    status: "COMPLETED" as const,
    aiReadinessScore: 45 as number | null,
    llmReadabilityScore: 52 as number | null,
    insightsCount: 7,
    criticalCount: 4,
    quickWinsCount: 3,
    startedAt: "2026-03-09T17:50:00Z",
    completedAt: "2026-03-09T18:00:00Z" as string | null,
  },
  {
    id: "audit-004",
    siteName: "Tienda Example",
    siteDomain: "tienda.example.com",
    siteUrl: "https://tienda.example.com",
    status: "COMPLETED" as const,
    aiReadinessScore: 55 as number | null,
    llmReadabilityScore: 61 as number | null,
    insightsCount: 6,
    criticalCount: 3,
    quickWinsCount: 4,
    startedAt: "2026-03-03T14:20:00Z",
    completedAt: "2026-03-03T14:30:00Z" as string | null,
  },
  {
    id: "audit-005",
    siteName: "Blog Corporativo",
    siteDomain: "blog.example.com",
    siteUrl: "https://blog.example.com",
    status: "FAILED" as const,
    aiReadinessScore: null as number | null,
    llmReadabilityScore: null as number | null,
    insightsCount: 0,
    criticalCount: 0,
    quickWinsCount: 0,
    startedAt: "2026-03-01T12:00:00Z",
    completedAt: null as string | null,
  },
]

export default async function AuditsPage() {
  const audits = await safeAction(() => getRecentAudits(20), [])

  if (audits.length === 0) {
    return <AuditsView audits={DEMO_AUDITS} />
  }

  const mappedAudits = audits.map((audit) => ({
    id: audit.id,
    siteName: audit.site.name,
    siteDomain: audit.site.domain,
    siteUrl: audit.site.url,
    status: audit.status,
    aiReadinessScore: audit.aiReadinessScore,
    llmReadabilityScore: audit.llmReadabilityScore,
    insightsCount: audit.insights.length,
    criticalCount: audit.insights.filter((i) => i.severity === "critical").length,
    quickWinsCount: audit.insights.filter((i) => i.isQuickWin).length,
    startedAt: audit.startedAt?.toISOString() ?? audit.createdAt.toISOString(),
    completedAt: audit.completedAt?.toISOString() ?? null,
  }))

  return <AuditsView audits={mappedAudits} />
}
