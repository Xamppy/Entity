import { getQuickWins, getInsightStats } from "@/actions/insight.actions"
import { safeAction } from "@/lib/utils"
import { InsightsView } from "@/components/dashboard/insights-view"

// ============================================
// Insights Page — /dashboard/insights (Server Component)
// ============================================

const DEMO_INSIGHTS = [
  {
    id: "i1",
    title: "Las IAs no pueden identificar que servicios ofreces",
    severity: "critical" as const,
    category: "Schema Markup",
    isQuickWin: true,
    estimatedMinutes: 30,
    aiVisibilityImpact: "high" as const,
    siteName: "Tienda Example",
    auditId: "audit-001",
  },
  {
    id: "i2",
    title: "Tu contenido no tiene dueno visible",
    severity: "critical" as const,
    category: "E-E-A-T / Author",
    isQuickWin: false,
    estimatedMinutes: 60,
    aiVisibilityImpact: "high" as const,
    siteName: "Tienda Example",
    auditId: "audit-001",
  },
  {
    id: "i3",
    title: "Estas bloqueando a 2 bots de IA importantes",
    severity: "warning" as const,
    category: "Bot Compliance",
    isQuickWin: true,
    estimatedMinutes: 10,
    aiVisibilityImpact: "high" as const,
    siteName: "Tienda Example",
    auditId: "audit-001",
  },
  {
    id: "i4",
    title: "Heading hierarchy is broken on 3 pages",
    severity: "warning" as const,
    category: "Content Structure",
    isQuickWin: true,
    estimatedMinutes: 20,
    aiVisibilityImpact: "medium" as const,
    siteName: "Blog Corporativo",
    auditId: "audit-003",
  },
  {
    id: "i5",
    title: "Meta descripcion debil - la IA no entiende tu propuesta",
    severity: "warning" as const,
    category: "Meta Quality",
    isQuickWin: true,
    estimatedMinutes: 15,
    aiVisibilityImpact: "medium" as const,
    siteName: "Tienda Example",
    auditId: "audit-001",
  },
  {
    id: "i6",
    title: "No sitemap.xml found for AI crawlers",
    severity: "opportunity" as const,
    category: "Technical",
    isQuickWin: false,
    estimatedMinutes: 45,
    aiVisibilityImpact: "low" as const,
    siteName: "Landing Page",
    auditId: "audit-003",
  },
]

export default async function InsightsPage() {
  const [quickWinsData, stats] = await Promise.all([
    safeAction(() => getQuickWins(20), []),
    safeAction(() => getInsightStats(), { total: 0, critical: 0, quickWins: 0 }),
  ])

  const hasRealData = stats.total > 0

  if (!hasRealData) {
    return <InsightsView insights={DEMO_INSIGHTS} />
  }

  // Map real quick wins data to the view format
  const insights = quickWinsData.map((qw) => ({
    id: qw.id,
    title: qw.title,
    severity: qw.severity as "critical" | "warning" | "opportunity",
    category: qw.category,
    isQuickWin: qw.isQuickWin,
    estimatedMinutes: qw.estimatedTimeMinutes,
    aiVisibilityImpact: qw.aiVisibilityImpact as "high" | "medium" | "low",
    siteName: qw.audit.site.name,
    auditId: qw.auditId,
  }))

  return <InsightsView insights={insights.length > 0 ? insights : DEMO_INSIGHTS} />
}
