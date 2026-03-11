import { inngest } from "../client"
import { calculateAIReadinessScore, getAIReadinessVerdict } from "@/crawler/analyzers/ai-readiness"
import { calculateLLMReadabilityScore } from "@/crawler/analyzers/llm-readability"
import { db } from "@/lib/db"
import type { PageCrawlData } from "@/types"

// ============================================
// Audit Analyze - Inngest Workflow Step 2
// ============================================
// Calculates AI Readiness and LLM Readability scores
// from the raw crawl data. Then triggers AI insight generation.

export const auditAnalyze = inngest.createFunction(
  {
    id: "audit-analyze",
    retries: 2,
    onFailure: async ({ error, event }: { error: Error; event: { data: Record<string, unknown> } }) => {
      const auditId = (event.data as Record<string, unknown>).auditId as string
      await db.audit.update({
        where: { id: auditId },
        data: { status: "FAILED", errorMessage: error.message },
      })
    },
  },
  { event: "audit/analyze.requested" },
  async ({ event, step }) => {
    const { auditId, pageData } = event.data as {
      auditId: string
      pageData: PageCrawlData
    }

    // Step 1: Update status
    await step.run("update-status-analyzing", async () => {
      await db.audit.update({
        where: { id: auditId },
        data: { status: "ANALYZING" },
      })
    })

    // Step 2: Calculate AI Readiness Score
    const aiReadiness = await step.run("calculate-ai-readiness", async () => {
      return calculateAIReadinessScore(pageData)
    })

    // Step 3: Calculate LLM Readability Score
    const llmReadability = await step.run("calculate-llm-readability", async () => {
      return calculateLLMReadabilityScore(pageData)
    })

    // Step 4: Save scores to audit
    await step.run("save-scores", async () => {
      await db.audit.update({
        where: { id: auditId },
        data: {
          aiReadinessScore: aiReadiness.total,
          llmReadabilityScore: llmReadability.total,
        },
      })

      // Also update the site's latest score
      const audit = await db.audit.findUniqueOrThrow({
        where: { id: auditId },
        select: { siteId: true },
      })
      await db.site.update({
        where: { id: audit.siteId },
        data: { aiReadinessScore: aiReadiness.total },
      })
    })

    // Step 5: Trigger AI insight generation
    await step.sendEvent("send-to-insights", {
      name: "audit/insights.generate",
      data: {
        auditId,
        pageData,
        scores: {
          aiReadiness: aiReadiness.total,
          llmReadability: llmReadability.total,
          verdict: getAIReadinessVerdict(aiReadiness.total),
        },
      },
    })

    return {
      success: true,
      aiReadinessScore: aiReadiness.total,
      llmReadabilityScore: llmReadability.total,
    }
  }
)
