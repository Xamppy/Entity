import { inngest } from "../client"
import { crawlPage } from "@/crawler/browser"
import { db } from "@/lib/db"

// ============================================
// Audit Crawl - Inngest Workflow Step 1
// ============================================
// Crawls a page using Playwright and extracts all technical data.
// Each step is idempotent and has automatic retry.

export const auditCrawl = inngest.createFunction(
  {
    id: "audit-crawl",
    retries: 3,
    onFailure: async ({ error, event }: { error: Error; event: { data: Record<string, unknown> } }) => {
      const auditId = (event.data as Record<string, unknown>).auditId as string
      await db.audit.update({
        where: { id: auditId },
        data: { status: "FAILED", errorMessage: error.message },
      })
    },
  },
  { event: "audit/crawl.requested" },
  async ({ event, step }) => {
    const { auditId, url } = event.data

    // Step 1: Update status to CRAWLING
    await step.run("update-status-crawling", async () => {
      await db.audit.update({
        where: { id: auditId },
        data: { status: "CRAWLING", startedAt: new Date() },
      })
    })

    // Step 2: Crawl the page with Playwright
    const pageData = await step.run("crawl-page", async () => {
      return await crawlPage(url)
    })

    // Step 3: Save raw crawl data to PageAudit
    await step.run("save-page-audit", async () => {
      await db.pageAudit.create({
        data: {
          auditId,
          url: pageData.url,
          httpStatus: pageData.httpStatus,
          responseTimeMs: pageData.responseTimeMs,
          isHttps: pageData.isHttps,
          hasH1: pageData.hasH1,
          h1Text: pageData.h1Text,
          isValidHeadingHierarchy: pageData.isValidHeadingHierarchy,
          headingHierarchyJson: pageData.headingHierarchy,
          wordCount: pageData.wordCount,
          readabilityGrade: pageData.readabilityGrade,
          hasFAQContent: pageData.hasFAQContent,
          hasHowToContent: pageData.hasHowToContent,
          contentSnippet: pageData.contentSnippet,
          title: pageData.title,
          metaDescription: pageData.metaDescription,
          canonicalUrl: pageData.canonicalUrl,
          language: pageData.language,
          schemaTypesJson: JSON.parse(JSON.stringify(pageData.schemaTypes)),
          hasProfilePageSchema: pageData.hasProfilePageSchema,
          hasAuthorSchema: pageData.hasAuthorSchema,
          authorName: pageData.author?.name ?? null,
          authorUrl: pageData.author?.url ?? null,
          authorSocialProfiles: pageData.author?.socialProfiles ?? [],
          aiBotComplianceJson: pageData.aiBotCompliance,
          inpValue: pageData.inpMetrics.inp,
          inpIsReliable: pageData.inpMetrics.isReliable,
          inpSampleSize: pageData.inpMetrics.sampleSize,
          inpContainerCpuWarning: pageData.inpMetrics.containerCpuWarning,
          hasSitemap: pageData.hasSitemap,
        },
      })
    })

    // Step 4: Send to analysis pipeline
    await step.sendEvent("send-to-analysis", {
      name: "audit/analyze.requested",
      data: { auditId, pageData },
    })

    return { success: true, url: pageData.url }
  }
)
