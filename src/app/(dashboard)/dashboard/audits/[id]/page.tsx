import { getAudit } from "@/actions/audit.actions"
import { safeAction } from "@/lib/utils"
import { AuditDetailView } from "@/components/dashboard/audit-detail-view"
import type { AuditDetailData } from "@/components/dashboard/audit-detail-view"

// ============================================
// Audit Detail Page — /dashboard/audits/[id] (Server Component)
// ============================================

const DEMO_AUDIT: AuditDetailData = {
  id: "audit-001",
  status: "COMPLETED",
  url: "https://tienda.example.com",
  siteName: "Tienda Example",
  completedAt: "2026-03-10T14:30:00Z",
  startedAt: "2026-03-10T14:25:00Z",
  aiReadinessScore: 62,
  llmReadabilityScore: 68,
  metrics: {
    inp: { value: 180, isReliable: true, rating: "good" },
    llmReadability: { value: 68, max: 100 },
    schemaCoverage: { types: 3, hasAuthor: false, hasProfilePage: false },
    botCompliance: {
      allowed: 5,
      total: 7,
      blocked: ["PerplexityBot", "Applebot-Extended"],
    },
  },
  insights: [
    {
      id: "i1",
      title: "Las IAs no pueden identificar que servicios ofreces",
      description:
        "Tu pagina principal carece de datos estructurados JSON-LD. Cuando ChatGPT o Perplexity buscan informacion sobre negocios como el tuyo, no pueden encontrar ni recomendar tus servicios porque no hablas su idioma.",
      impact:
        "Cada dia sin schema markup es un dia donde los motores de IA citan a tu competencia en lugar de a ti. Los LLMs priorizan fuentes con datos estructurados claros.",
      action:
        'Agrega un bloque <script type="application/ld+json"> en tu <head> con schema Organization, incluyendo nombre, logo, descripcion, y lista de servicios.',
      severity: "critical",
      category: "Schema Markup",
      isQuickWin: true,
      estimatedMinutes: 30,
      aiVisibilityImpact: "high",
    },
    {
      id: "i2",
      title: "Tu contenido no tiene dueno visible",
      description:
        "No hay informacion de autoria en tu sitio. En 2026, los motores de IA evaluan E-E-A-T (Experience, Expertise, Authority, Trust) para decidir que fuentes citar. Sin un autor identificado, tu contenido tiene cero credibilidad para los LLMs.",
      impact:
        "Google Gemini y ChatGPT estan entrenados para preferir contenido de fuentes con autoridad demostrable. Sin schema Author o ProfilePage, tu sitio es invisible para estas senales.",
      action:
        "Crea una pagina de autor con schema ProfilePage. Agrega schema Person con nombre, cargo, sameAs (links a LinkedIn, Twitter), y vinculalo desde cada articulo con schema Article > author.",
      severity: "critical",
      category: "E-E-A-T / Author",
      isQuickWin: false,
      estimatedMinutes: 60,
      aiVisibilityImpact: "high",
    },
    {
      id: "i3",
      title: "Estas bloqueando a 2 bots de IA importantes",
      description:
        "Tu robots.txt bloquea el acceso a PerplexityBot y Applebot-Extended. Esto significa que Perplexity AI y Apple Intelligence no pueden indexar ni citar tu contenido en sus respuestas.",
      impact:
        "Perplexity tiene mas de 100M de usuarios mensuales. Bloquear su bot es como cerrar tu tienda a una de las avenidas mas transitadas del internet.",
      action:
        "Edita tu robots.txt y agrega: 'User-agent: PerplexityBot\\nAllow: /' y 'User-agent: Applebot-Extended\\nAllow: /'",
      severity: "warning",
      category: "Bot Compliance",
      isQuickWin: true,
      estimatedMinutes: 10,
      aiVisibilityImpact: "high",
    },
    {
      id: "i4",
      title: "Tu FAQ no esta preparada para citacion directa",
      description:
        "Tienes secciones de preguntas frecuentes, pero no estan marcadas con el schema FAQPage. Los LLMs extraen directamente las respuestas de FAQs estructuradas para generar respuestas rapidas.",
      impact:
        "Las FAQs con schema son la forma #1 de aparecer en la 'posicion cero' de las respuestas de IA. Sin el markup, tus respuestas son invisibles para la extraccion automatica.",
      action:
        "Envuelve tus preguntas y respuestas con el schema FAQPage > mainEntity > Question > acceptedAnswer. Manten las respuestas concisas (< 150 palabras).",
      severity: "opportunity",
      category: "Content Structure",
      isQuickWin: true,
      estimatedMinutes: 25,
      aiVisibilityImpact: "medium",
    },
    {
      id: "i5",
      title: "Meta descripcion debil - la IA no entiende tu propuesta",
      description:
        "Tu meta descripcion tiene solo 65 caracteres. Es demasiado corta para que los LLMs comprendan que hace tu negocio. La descripcion ideal tiene entre 120-160 caracteres con keywords naturales.",
      impact:
        "Los LLMs usan la meta descripcion como primer contexto para entender de que trata una pagina. Una descripcion pobre = clasificacion pobre en el modelo mental de la IA.",
      action:
        "Reescribe tu meta descripcion a 140-155 caracteres. Incluye: que haces + para quien + diferenciador.",
      severity: "warning",
      category: "Meta Quality",
      isQuickWin: true,
      estimatedMinutes: 15,
      aiVisibilityImpact: "medium",
    },
  ],
  summary:
    "El sitio tiene una base solida pero carece de las senales que los motores de IA buscan para citar contenido. Las mejoras mas urgentes son: agregar datos estructurados y desbloquear todos los bots de IA. Con 4-6 horas de trabajo, el score podria subir de 62 a 80+.",
  verdict: "needs-work",
}

export default async function AuditDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const audit = await safeAction(() => getAudit(id), null)

  if (!audit) {
    // No database or audit not found — use demo data
    return <AuditDetailView audit={DEMO_AUDIT} />
  }

  // Transform Prisma data to the view format
  const firstPage = audit.pageAudits[0]
  const aiBotCompliance = (firstPage?.aiBotComplianceJson ?? {}) as Record<string, boolean>
  const allowedBots = Object.values(aiBotCompliance).filter(Boolean).length
  const totalBots = Object.keys(aiBotCompliance).length
  const blockedBots = Object.entries(aiBotCompliance)
    .filter(([, allowed]) => !allowed)
    .map(([name]) => name)

  const viewData: AuditDetailData = {
    id: audit.id,
    status: audit.status,
    url: audit.site.url,
    siteName: audit.site.name,
    completedAt: audit.completedAt?.toISOString() ?? "",
    startedAt: audit.startedAt?.toISOString() ?? "",
    aiReadinessScore: audit.aiReadinessScore ?? 0,
    llmReadabilityScore: audit.llmReadabilityScore ?? 0,
    metrics: {
      inp: {
        value: firstPage?.inpValue ?? 0,
        isReliable: firstPage?.inpIsReliable ?? false,
        rating: (firstPage?.inpValue ?? 999) <= 200 ? "good" : (firstPage?.inpValue ?? 999) <= 500 ? "needs-improvement" : "poor",
      },
      llmReadability: {
        value: audit.llmReadabilityScore ?? 0,
        max: 100,
      },
      schemaCoverage: {
        types: Array.isArray(firstPage?.schemaTypesJson) ? (firstPage.schemaTypesJson as unknown[]).length : 0,
        hasAuthor: firstPage?.hasAuthorSchema ?? false,
        hasProfilePage: firstPage?.hasProfilePageSchema ?? false,
      },
      botCompliance: {
        allowed: allowedBots,
        total: totalBots || 7,
        blocked: blockedBots,
      },
    },
    insights: audit.insights.map((insight) => ({
      id: insight.id,
      title: insight.title,
      description: insight.description,
      impact: insight.impact,
      action: insight.action,
      severity: insight.severity as "critical" | "warning" | "opportunity",
      category: insight.category,
      isQuickWin: insight.isQuickWin,
      estimatedMinutes: insight.estimatedTimeMinutes,
      aiVisibilityImpact: insight.aiVisibilityImpact as "high" | "medium" | "low",
    })),
    summary: audit.insights[0]?.summary ?? "",
    verdict: (audit.insights[0]?.aiReadinessVerdict ?? "needs-work") as "excellent" | "good" | "needs-work" | "critical",
  }

  return <AuditDetailView audit={viewData} />
}
