import { auditCrawl } from "./functions/audit.crawl"
import { auditAnalyze } from "./functions/audit.analyze"
import { auditGenerateInsights } from "./functions/audit.generate-insights"
import { emailWeeklyDigest } from "./functions/email.weekly-digest"

// ============================================
// Inngest Functions Registry
// ============================================
// Export all functions for the Inngest serve handler.

export const inngestFunctions = [
  auditCrawl,
  auditAnalyze,
  auditGenerateInsights,
  emailWeeklyDigest,
]
