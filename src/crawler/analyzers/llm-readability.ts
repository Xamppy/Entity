import type { PageCrawlData } from "@/types"

// ============================================
// LLM Readability Score
// ============================================
// Measures how easily a Large Language Model can parse,
// understand, and accurately cite the content.

type LLMReadabilityBreakdown = {
  structureClarity: number    // max 30
  contentDensity: number      // max 25
  semanticMarkup: number      // max 20
  noiseRatio: number          // max 15
  citability: number          // max 10
  total: number               // max 100
}

/**
 * Calculates how readable a page is for LLMs.
 *
 * Unlike human readability (Flesch-Kincaid), this measures:
 * - How well-structured content is for chunking
 * - Signal-to-noise ratio (ads, nav, footer vs actual content)
 * - Whether the page can be accurately cited (clear claims, data)
 */
export function calculateLLMReadabilityScore(
  data: PageCrawlData
): LLMReadabilityBreakdown {
  // 1. Structure Clarity (30 points)
  // LLMs chunk content by headings - clear hierarchy = better chunks
  let structureClarity = 0
  if (data.hasH1 && data.isValidHeadingHierarchy) {
    structureClarity += 20
  }
  // Bonus for having FAQ/HowTo structure (easy to parse)
  if (data.hasFAQContent) structureClarity += 5
  if (data.hasHowToContent) structureClarity += 5

  // 2. Content Density (25 points)
  // Too short = not enough value, too long = gets truncated/ignored
  let contentDensity = 0
  if (data.wordCount >= 300 && data.wordCount <= 3000) {
    contentDensity = 25 // Sweet spot for AI engines
  } else if (data.wordCount >= 150 && data.wordCount <= 5000) {
    contentDensity = 15
  } else if (data.wordCount > 5000) {
    contentDensity = 5 // Penalize very long content (AI may truncate)
  }

  // 3. Semantic Markup (20 points)
  // Schema.org helps LLMs understand the type and structure of content
  let semanticMarkup = 0
  semanticMarkup += Math.min(10, data.schemaTypes.length * 3)
  if (data.hasProfilePageSchema) semanticMarkup += 5
  if (data.hasAuthorSchema) semanticMarkup += 5

  // 4. Noise Ratio (15 points)
  // Clean, readable grade = lower noise
  let noiseRatio = 0
  // Readability grade 6-12 is good for LLMs
  if (data.readabilityGrade >= 6 && data.readabilityGrade <= 12) {
    noiseRatio = 15
  } else if (data.readabilityGrade >= 4 && data.readabilityGrade <= 14) {
    noiseRatio = 8
  }

  // 5. Citability (10 points)
  // Can an LLM cite this page accurately?
  let citability = 0
  if (data.title && data.title.length > 10) citability += 3
  if (data.metaDescription && data.metaDescription.length >= 80) citability += 3
  if (data.canonicalUrl) citability += 2
  if (data.language) citability += 2

  const total =
    structureClarity + contentDensity + semanticMarkup + noiseRatio + citability

  return {
    structureClarity,
    contentDensity,
    semanticMarkup,
    noiseRatio,
    citability,
    total: Math.min(100, total),
  }
}
