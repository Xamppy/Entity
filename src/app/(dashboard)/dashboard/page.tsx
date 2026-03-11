import { getSites } from "@/actions/site.actions"
import { getRecentAudits } from "@/actions/audit.actions"
import { getQuickWins, getInsightStats } from "@/actions/insight.actions"
import { safeAction } from "@/lib/utils"
import { DashboardView } from "@/components/dashboard/dashboard-view"
import type { AuditActivity } from "@/components/dashboard/activity-feed"

// ============================================
// Dashboard Home — /dashboard (Server Component)
// ============================================
// Fetches data from server actions, falls back to demo data
// if the database is not available (e.g. development without DB).

// Demo fallback data
const DEMO_DASHBOARD = {
  score: 62,
  previousScore: 55,
  sitesCount: 3,
  llmReadability: 68,
  botCompliance: "5/7",
  schemaTypes: 3,
  breakdown: [
    { label: "Heading Hierarchy", value: 25, max: 25 },
    { label: "Schema Coverage", value: 10, max: 25 },
    { label: "Content Structure", value: 10, max: 20 },
    { label: "Readability", value: 12, max: 15 },
    { label: "Meta Quality", value: 5, max: 15 },
  ],
  trendData: [
    { date: "2026-01-20", score: 38, label: "Jan 20" },
    { date: "2026-01-27", score: 41, label: "Jan 27" },
    { date: "2026-02-03", score: 41, label: "Feb 3" },
    { date: "2026-02-10", score: 47, label: "Feb 10" },
    { date: "2026-02-17", score: 50, label: "Feb 17" },
    { date: "2026-02-24", score: 53, label: "Feb 24" },
    { date: "2026-03-03", score: 55, label: "Mar 3" },
    { date: "2026-03-10", score: 62, label: "Mar 10" },
  ],
  radarData: [
    { category: "Headings", score: 25, fullMark: 25 },
    { category: "Schema", score: 10, fullMark: 25 },
    { category: "Content", score: 10, fullMark: 20 },
    { category: "Readability", score: 12, fullMark: 15 },
    { category: "Meta", score: 5, fullMark: 15 },
  ],
  quickWins: [
    {
      id: "1",
      title: "Las IAs no pueden identificar tus servicios",
      description:
        "Tu pagina principal no tiene schema JSON-LD. ChatGPT y Perplexity no saben que ofreces.",
      estimatedMinutes: 30,
      impact: "high" as const,
      category: "Schema Markup",
      site: "tienda.example.com",
    },
    {
      id: "2",
      title: "Tu contenido no tiene autor visible",
      description:
        "Sin schema Author o ProfilePage, los LLMs no pueden verificar la credibilidad de tu contenido.",
      estimatedMinutes: 20,
      impact: "high" as const,
      category: "E-E-A-T",
      site: "blog.example.com",
    },
    {
      id: "3",
      title: "FAQ sin estructura para citacion IA",
      description:
        "Tienes preguntas frecuentes pero no estan marcadas con FAQPage schema. La IA no las puede extraer.",
      estimatedMinutes: 15,
      impact: "medium" as const,
      category: "Content",
      site: "tienda.example.com",
    },
  ],
  activities: [
    {
      id: "a1",
      siteName: "Tienda Example",
      siteUrl: "https://tienda.example.com",
      status: "COMPLETED" as const,
      score: 72 as number | null,
      completedAt: "2026-03-10T14:30:00Z" as string | null,
      startedAt: "2026-03-10T14:25:00Z",
    },
    {
      id: "a2",
      siteName: "Blog Corporativo",
      siteUrl: "https://blog.example.com",
      status: "ANALYZING" as const,
      score: null as number | null,
      completedAt: null as string | null,
      startedAt: "2026-03-11T09:00:00Z",
    },
    {
      id: "a3",
      siteName: "Landing Page",
      siteUrl: "https://landing.example.com",
      status: "COMPLETED" as const,
      score: 45 as number | null,
      completedAt: "2026-03-09T18:00:00Z" as string | null,
      startedAt: "2026-03-09T17:50:00Z",
    },
    {
      id: "a4",
      siteName: "Tienda Example",
      siteUrl: "https://tienda.example.com",
      status: "COMPLETED" as const,
      score: 55 as number | null,
      completedAt: "2026-03-03T14:30:00Z" as string | null,
      startedAt: "2026-03-03T14:20:00Z",
    },
  ],
}

export default async function DashboardPage() {
  // Attempt to fetch real data, fall back to demo data
  const [sites, recentAudits, quickWinsData, insightStats] = await Promise.all([
    safeAction(() => getSites(), []),
    safeAction(() => getRecentAudits(5), []),
    safeAction(() => getQuickWins(5), []),
    safeAction(() => getInsightStats(), { total: 0, critical: 0, quickWins: 0 }),
  ])

  const hasRealData = sites.length > 0

  if (!hasRealData) {
    // No database or no sites — render with demo data
    return <DashboardView {...DEMO_DASHBOARD} />
  }

  // Transform real data into the shape the view expects
  const latestAudit = recentAudits.find((a) => a.status === "COMPLETED")
  const previousAudit = recentAudits.filter((a) => a.status === "COMPLETED")[1]

  const score = latestAudit?.aiReadinessScore ?? 0
  const previousScore = previousAudit?.aiReadinessScore ?? 0

  const activities: AuditActivity[] = recentAudits.map((audit) => ({
    id: audit.id,
    siteName: audit.site.name,
    siteUrl: audit.site.url,
    status: audit.status as AuditActivity["status"],
    score: audit.aiReadinessScore,
    completedAt: audit.completedAt?.toISOString() ?? null,
    startedAt: audit.startedAt?.toISOString() ?? new Date().toISOString(),
  }))

  const quickWins = quickWinsData.map((qw) => ({
    id: qw.id,
    title: qw.title,
    description: qw.description,
    estimatedMinutes: qw.estimatedTimeMinutes,
    impact: qw.aiVisibilityImpact as "high" | "medium" | "low",
    category: qw.category,
    site: qw.audit.site.domain,
  }))

  // Build trend data from completed audits (reverse chronological → chronological)
  const completedAudits = recentAudits
    .filter((a) => a.status === "COMPLETED" && a.aiReadinessScore != null)
    .reverse()

  const trendData = completedAudits.map((a) => ({
    date: a.completedAt?.toISOString() ?? "",
    score: a.aiReadinessScore ?? 0,
    label: a.completedAt
      ? new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(a.completedAt)
      : "",
  }))

  return (
    <DashboardView
      score={score}
      previousScore={previousScore}
      sitesCount={sites.length}
      llmReadability={latestAudit?.llmReadabilityScore ?? 0}
      botCompliance="--"
      schemaTypes={0}
      breakdown={DEMO_DASHBOARD.breakdown}
      trendData={trendData.length > 1 ? trendData : DEMO_DASHBOARD.trendData}
      radarData={DEMO_DASHBOARD.radarData}
      quickWins={quickWins.length > 0 ? quickWins : DEMO_DASHBOARD.quickWins}
      activities={activities.length > 0 ? activities : DEMO_DASHBOARD.activities}
    />
  )
}
