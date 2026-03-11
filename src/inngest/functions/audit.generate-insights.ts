import { inngest } from "../client"
import { generateInsights } from "@/lib/ai"
import { db } from "@/lib/db"
import type { PageCrawlData } from "@/types"
import type { InsightCategory } from "@prisma/client"

// ============================================
// Audit Generate Insights - Inngest Workflow Step 3
// ============================================
// Sends crawl data to Gemini Flash via the AI engine
// and saves the structured business insights.

export const auditGenerateInsights = inngest.createFunction(
  {
    id: "audit-generate-insights",
    retries: 2,
    onFailure: async ({ error, event }: { error: Error; event: { data: Record<string, unknown> } }) => {
      const auditId = (event.data as Record<string, unknown>).auditId as string
      await db.audit.update({
        where: { id: auditId },
        data: { status: "FAILED", errorMessage: error.message },
      })
    },
  },
  { event: "audit/insights.generate" },
  async ({ event, step }) => {
    const { auditId, pageData, scores } = event.data as {
      auditId: string
      pageData: PageCrawlData
      scores: {
        aiReadiness: number
        llmReadability: number
        verdict: string
      }
    }

    // Step 1: Update status
    await step.run("update-status-generating", async () => {
      await db.audit.update({
        where: { id: auditId },
        data: { status: "GENERATING_INSIGHTS" },
      })
    })

    // Step 2: Generate insights with Gemini via AI engine
    const insightsResponse = await step.run("generate-ai-insights", async () => {
      return await generateInsights(pageData)
    })

    // Step 3: Save insights to database
    await step.run("save-insights", async () => {
      // Map category names from kebab-case to snake_case for Prisma enum
      const categoryMap: Record<string, InsightCategory> = {
        "llm-readability": "llm_readability",
        "schema-markup": "schema_markup",
        "robots-compliance": "robots_compliance",
        "content-structure": "content_structure",
        "performance": "performance",
        "author-authority": "author_authority",
      }

      await db.auditInsight.createMany({
        data: insightsResponse.insights.map((insight) => ({
          auditId,
          title: insight.title,
          description: insight.description,
          impact: insight.impact,
          action: insight.action,
          severity: insight.severity,
          category: categoryMap[insight.category] ?? ("content_structure" as InsightCategory),
          isQuickWin: insight.isQuickWin,
          estimatedTimeMinutes: insight.estimatedTimeMinutes,
          aiVisibilityImpact: insight.aiVisibilityImpact,
          summary: insightsResponse.summary,
          aiReadinessVerdict: insightsResponse.aiReadinessVerdict,
          quickWinsCount: insightsResponse.quickWinsCount,
          estimatedTotalImprovementTime:
            insightsResponse.estimatedTotalImprovementTime,
        })),
      })
    })

    // Step 4: Mark audit as completed
    await step.run("mark-completed", async () => {
      await db.audit.update({
        where: { id: auditId },
        data: {
          status: "COMPLETED",
          completedAt: new Date(),
        },
      })
    })

    // Step 5: Send completion notification email
    await step.sendEvent("send-completion-email", {
      name: "email/audit.completed",
      data: {
        auditId,
        scores,
        quickWinsCount: insightsResponse.quickWinsCount,
        verdict: insightsResponse.aiReadinessVerdict,
      },
    })

    return {
      success: true,
      insightsCount: insightsResponse.insights.length,
      verdict: insightsResponse.aiReadinessVerdict,
    }
  }
)
