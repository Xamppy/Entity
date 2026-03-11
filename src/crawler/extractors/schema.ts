import type { Page } from "playwright"
import type { SchemaOrgType, AuthorInfo } from "@/types"

// ============================================
// Schema.org Extractor
// ============================================
// In 2026, AI engines heavily weight Schema.org markup,
// especially ProfilePage and Author schemas for E-E-A-T signals.

/**
 * Extracts all Schema.org JSON-LD data from a page.
 * Prioritizes detection of ProfilePage and Author schemas
 * which are critical for AI citation in 2026.
 */
export async function extractSchemaOrg(page: Page): Promise<{
  schemaTypes: SchemaOrgType[]
  hasProfilePageSchema: boolean
  hasAuthorSchema: boolean
  author: AuthorInfo | null
}> {
  const schemas = await page.evaluate(() => {
    const scripts = document.querySelectorAll(
      'script[type="application/ld+json"]'
    )
    const results: Array<{ type: string; properties: Record<string, unknown> }> = []

    scripts.forEach((script) => {
      try {
        const data = JSON.parse(script.textContent ?? "")
        // Handle both single objects and @graph arrays
        const items = Array.isArray(data["@graph"])
          ? data["@graph"]
          : Array.isArray(data)
            ? data
            : [data]

        items.forEach((item: Record<string, unknown>) => {
          if (item["@type"]) {
            const types = Array.isArray(item["@type"])
              ? item["@type"]
              : [item["@type"]]
            types.forEach((type: string) => {
              results.push({ type, properties: item })
            })
          }
        })
      } catch {
        // Malformed JSON-LD, skip silently
      }
    })

    return results
  })

  const hasProfilePageSchema = schemas.some(
    (s: { type: string }) => s.type === "ProfilePage"
  )

  const hasAuthorSchema = schemas.some(
    (s: { type: string }) => s.type === "Person" || s.type === "Author"
  )

  const author = extractAuthorInfo(schemas)

  return {
    schemaTypes: schemas,
    hasProfilePageSchema,
    hasAuthorSchema,
    author,
  }
}

/**
 * Extracts author/E-E-A-T information from Schema.org data.
 *
 * In 2026, AI engines prioritize content with clear authorship:
 * - ProfilePage schema tells AI who created the content
 * - Author schema with sameAs links provides authority signals
 * - Social profiles increase trust and citation probability
 */
function extractAuthorInfo(
  schemas: SchemaOrgType[]
): AuthorInfo | null {
  // Look for Person schema (most common for authors)
  const personSchema = schemas.find(
    (s) => s.type === "Person" || s.type === "Author"
  )

  // Also check for author nested within Article/WebPage schemas
  const articleSchema = schemas.find(
    (s) =>
      s.type === "Article" ||
      s.type === "BlogPosting" ||
      s.type === "WebPage"
  )

  const authorData =
    personSchema?.properties ??
    (articleSchema?.properties?.author as Record<string, unknown> | undefined)

  if (!authorData) return null

  const sameAs = authorData.sameAs as string[] | string | undefined
  const socialProfiles = Array.isArray(sameAs)
    ? sameAs
    : sameAs
      ? [sameAs]
      : []

  return {
    name: (authorData.name as string) ?? null,
    url: (authorData.url as string) ?? null,
    hasProfilePage: schemas.some((s) => s.type === "ProfilePage"),
    hasAuthorSchema: true,
    socialProfiles,
  }
}
