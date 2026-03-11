import type { PageCrawlData } from "@/types"

// ============================================
// AI Readiness Score Calculator
// ============================================
// Composite score (0-100) measuring how well a page
// is optimized for AI engine citation and visibility.

type ScoreBreakdown = {
  headingHierarchy: number   // max 25
  schemaPresence: number     // max 25
  contentStructure: number   // max 20
  readability: number        // max 15
  metaQuality: number        // max 15
  authorAuthority: number    // BONUS: max 10 (2026 E-E-A-T)
  total: number              // max 110 (capped at 100)
}

/**
 * Calculates the AI Readiness Score for a crawled page.
 *
 * Scoring breakdown:
 * 1. Clear heading hierarchy: 25 points
 * 2. Schema.org presence: 25 points
 * 3. Content structure (FAQ/HowTo): 20 points
 * 4. Readability (optimal grade 8-10): 15 points
 * 5. Meta quality: 15 points
 * 6. BONUS - Author Authority (2026 E-E-A-T): up to 10 points
 *
 * Total is capped at 100.
 */
export function calculateAIReadinessScore(data: PageCrawlData): ScoreBreakdown {
  let headingHierarchy = 0
  let schemaPresence = 0
  let contentStructure = 0
  let readability = 0
  let metaQuality = 0
  let authorAuthority = 0

  // 1. Clear heading hierarchy (25 points)
  if (data.hasH1 && data.isValidHeadingHierarchy) {
    headingHierarchy = 25
  } else if (data.hasH1) {
    headingHierarchy = 15 // Has H1 but hierarchy is broken
  } else {
    headingHierarchy = 0
  }

  // 2. Schema.org presence (25 points)
  // Base: 5 points per unique schema type, max 20
  schemaPresence = Math.min(20, data.schemaTypes.length * 5)
  // Bonus: +5 for having ProfilePage or Author schema (critical in 2026)
  if (data.hasProfilePageSchema || data.hasAuthorSchema) {
    schemaPresence = Math.min(25, schemaPresence + 5)
  }

  // 3. Content structure (20 points)
  if (data.hasFAQContent) contentStructure += 10
  if (data.hasHowToContent) contentStructure += 10

  // 4. Readability - optimal grade 8-10 (15 points)
  const gradeScore = 15 - Math.abs(data.readabilityGrade - 9) * 2
  readability = Math.max(0, Math.round(gradeScore))

  // 5. Meta quality (15 points)
  const descLength = data.metaDescription?.length ?? 0
  if (descLength >= 120 && descLength <= 160) {
    metaQuality = 15
  } else if (descLength >= 80 && descLength <= 200) {
    metaQuality = 8 // Partial credit
  }

  // 6. BONUS - Author Authority / E-E-A-T (10 points, 2026)
  // In 2026, AI engines heavily prioritize content with clear authorship
  if (data.author) {
    if (data.author.name) authorAuthority += 3
    if (data.author.hasProfilePage) authorAuthority += 3
    if (data.author.hasAuthorSchema) authorAuthority += 2
    if (data.author.socialProfiles.length > 0) authorAuthority += 2
  }

  const rawTotal =
    headingHierarchy +
    schemaPresence +
    contentStructure +
    readability +
    metaQuality +
    authorAuthority

  return {
    headingHierarchy,
    schemaPresence,
    contentStructure,
    readability,
    metaQuality,
    authorAuthority,
    total: Math.min(100, rawTotal),
  }
}

/**
 * Returns a human-readable verdict based on the score.
 */
export function getAIReadinessVerdict(
  score: number
): "not-ready" | "needs-work" | "good" | "excellent" {
  if (score >= 85) return "excellent"
  if (score >= 60) return "good"
  if (score >= 35) return "needs-work"
  return "not-ready"
}
