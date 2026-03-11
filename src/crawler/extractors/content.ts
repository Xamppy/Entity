import type { Page } from "playwright"
import type { HeadingNode } from "@/types"

// ============================================
// Content Extractor & Analyzer
// ============================================
// Extracts content structure, readability, and FAQ/HowTo signals.

/**
 * Extracts heading hierarchy from the page.
 * A clean heading hierarchy is critical for AI engines to
 * understand the content structure and cite specific sections.
 */
export async function extractHeadings(page: Page): Promise<{
  hasH1: boolean
  h1Text: string | null
  headingHierarchy: HeadingNode[]
  isValidHeadingHierarchy: boolean
}> {
  const headings = await page.evaluate(() => {
    const elements = document.querySelectorAll("h1, h2, h3, h4, h5, h6")
    return Array.from(elements).map((el) => ({
      level: parseInt(el.tagName.charAt(1)),
      text: el.textContent?.trim() ?? "",
    }))
  })

  const h1Elements = headings.filter((h: { level: number; text: string }) => h.level === 1)
  const hasH1 = h1Elements.length === 1
  const h1Text = h1Elements[0]?.text ?? null

  // Build tree
  const hierarchy = buildHeadingTree(headings)

  // Validate hierarchy
  const isValid = validateHeadingHierarchy(headings)

  return {
    hasH1,
    h1Text,
    headingHierarchy: hierarchy,
    isValidHeadingHierarchy: isValid,
  }
}

/**
 * Extracts content metrics: word count, readability grade,
 * FAQ/HowTo detection, and a content snippet.
 */
export async function extractContentMetrics(page: Page): Promise<{
  wordCount: number
  readabilityGrade: number
  hasFAQContent: boolean
  hasHowToContent: boolean
  contentSnippet: string
}> {
  const contentData = await page.evaluate(() => {
    // Get main content area (prefer semantic elements)
    const mainEl =
      document.querySelector("main") ??
      document.querySelector("article") ??
      document.querySelector('[role="main"]') ??
      document.body

    const text = mainEl.textContent ?? ""
    const html = mainEl.innerHTML ?? ""

    // FAQ detection: look for FAQ patterns
    const hasFAQ =
      !!document.querySelector('[itemtype*="FAQPage"]') ||
      !!document.querySelector(".faq") ||
      /(?:frequently\s+asked|FAQ|preguntas\s+frecuentes)/i.test(html) ||
      document.querySelectorAll("details, .accordion").length >= 3

    // HowTo detection
    const hasHowTo =
      !!document.querySelector('[itemtype*="HowTo"]') ||
      /(?:how\s+to|paso\s+a\s+paso|step\s+by\s+step|instrucciones)/i.test(html) ||
      document.querySelectorAll("ol li").length >= 3

    // Get first meaningful paragraph as snippet
    const paragraphs = mainEl.querySelectorAll("p")
    let snippet = ""
    for (const p of paragraphs) {
      const pText = p.textContent?.trim() ?? ""
      if (pText.length > 50) {
        snippet = pText.substring(0, 200)
        break
      }
    }

    return { text, hasFAQ, hasHowTo, snippet }
  })

  const words = contentData.text
    .split(/\s+/)
    .filter((w: string) => w.length > 0)
  const wordCount = words.length

  const readabilityGrade = calculateReadabilityGrade(contentData.text)

  return {
    wordCount,
    readabilityGrade,
    hasFAQContent: contentData.hasFAQ,
    hasHowToContent: contentData.hasHowTo,
    contentSnippet: contentData.snippet,
  }
}

/**
 * Extracts meta information from the page.
 */
export async function extractMeta(page: Page): Promise<{
  title: string | null
  metaDescription: string | null
  canonicalUrl: string | null
  language: string | null
}> {
  return page.evaluate(() => {
    const title = document.title || null
    const metaDesc =
      document
        .querySelector('meta[name="description"]')
        ?.getAttribute("content") ?? null
    const canonical =
      document
        .querySelector('link[rel="canonical"]')
        ?.getAttribute("href") ?? null
    const language = document.documentElement.lang || null

    return {
      title,
      metaDescription: metaDesc,
      canonicalUrl: canonical,
      language,
    }
  })
}

// ============================================
// Internal helpers
// ============================================

function buildHeadingTree(
  headings: Array<{ level: number; text: string }>
): HeadingNode[] {
  const root: HeadingNode[] = []
  const stack: HeadingNode[] = []

  for (const heading of headings) {
    const node: HeadingNode = {
      level: heading.level,
      text: heading.text,
      children: [],
    }

    // Pop stack until we find a parent with lower level
    while (stack.length > 0 && stack[stack.length - 1]!.level >= heading.level) {
      stack.pop()
    }

    if (stack.length === 0) {
      root.push(node)
    } else {
      stack[stack.length - 1]!.children.push(node)
    }

    stack.push(node)
  }

  return root
}

/**
 * Validates heading hierarchy:
 * - Exactly one H1
 * - No skipped levels (e.g., H1 -> H3 without H2)
 */
function validateHeadingHierarchy(
  headings: Array<{ level: number; text: string }>
): boolean {
  if (headings.length === 0) return false

  const h1Count = headings.filter((h) => h.level === 1).length
  if (h1Count !== 1) return false

  // Check no levels are skipped
  for (let i = 1; i < headings.length; i++) {
    const current = headings[i]!.level
    const previous = headings[i - 1]!.level
    // Going deeper: should only go one level at a time
    if (current > previous && current - previous > 1) {
      return false
    }
  }

  return true
}

/**
 * Calculates Flesch-Kincaid grade level.
 * Optimal for AI readability: grade 8-10.
 *
 * Formula: 0.39 * (words/sentences) + 11.8 * (syllables/words) - 15.59
 */
function calculateReadabilityGrade(text: string): number {
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0)
  const words = text.split(/\s+/).filter((w) => w.length > 0)

  if (sentences.length === 0 || words.length === 0) return 0

  const syllables = words.reduce(
    (total, word) => total + countSyllables(word),
    0
  )

  const grade =
    0.39 * (words.length / sentences.length) +
    11.8 * (syllables / words.length) -
    15.59

  return Math.max(0, Math.round(grade * 10) / 10)
}

/**
 * Rough syllable counter for English/Spanish text.
 */
function countSyllables(word: string): number {
  const cleaned = word.toLowerCase().replace(/[^a-záéíóúñü]/g, "")
  if (cleaned.length <= 2) return 1

  // Count vowel groups
  const vowelGroups = cleaned.match(/[aeiouyáéíóúü]+/gi)
  let count = vowelGroups ? vowelGroups.length : 1

  // Adjust for silent 'e' at end (English)
  if (cleaned.endsWith("e") && count > 1) count--

  return Math.max(1, count)
}
