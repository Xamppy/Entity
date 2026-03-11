import { z } from "zod"

// ============================================
// Insight Types - AI Generated Business Insights
// ============================================

export const InsightSeverity = z.enum(["critical", "warning", "opportunity"])
export type InsightSeverity = z.infer<typeof InsightSeverity>

export const InsightCategory = z.enum([
  "llm-readability",
  "schema-markup",
  "robots-compliance",
  "content-structure",
  "performance",
  "author-authority",
])
export type InsightCategory = z.infer<typeof InsightCategory>

/**
 * Schema for a single AI-generated business insight.
 * The AI must respond ONLY in this format.
 */
export const InsightSchema = z.object({
  title: z
    .string()
    .describe(
      "Titulo corto orientado al negocio. Ej: 'Las IAs no pueden identificar tus servicios'"
    ),
  description: z
    .string()
    .describe(
      "Explicacion en lenguaje de negocio de por que esto importa para la visibilidad en IA. NO uses jerga tecnica."
    ),
  impact: z
    .string()
    .describe(
      "Como este problema afecta la probabilidad de ser citado por ChatGPT, Perplexity o Gemini"
    ),
  action: z
    .string()
    .describe(
      "Accion concreta que el usuario puede tomar. Se especifico."
    ),
  severity: InsightSeverity,
  category: InsightCategory,
  isQuickWin: z
    .boolean()
    .describe(
      "true si el cambio se puede implementar en menos de 1 hora y tiene alto impacto"
    ),
  estimatedTimeMinutes: z
    .number()
    .min(5)
    .max(480)
    .describe("Tiempo estimado de implementacion en minutos"),
  aiVisibilityImpact: z
    .enum(["high", "medium", "low"])
    .describe(
      "Impacto estimado en la visibilidad del sitio en respuestas de motores de IA"
    ),
})
export type Insight = z.infer<typeof InsightSchema>

/**
 * Full response schema the AI must follow.
 */
export const InsightsResponseSchema = z.object({
  insights: z
    .array(InsightSchema)
    .min(3)
    .max(10)
    .describe("Lista de insights ordenados por severidad (critical primero)"),
  summary: z
    .string()
    .describe(
      "Resumen ejecutivo de 2-3 oraciones sobre el estado de AI Readiness del sitio"
    ),
  aiReadinessVerdict: z
    .enum(["not-ready", "needs-work", "good", "excellent"])
    .describe("Veredicto general de preparacion para IA"),
  quickWinsCount: z
    .number()
    .describe("Cantidad de Quick Wins identificados"),
  estimatedTotalImprovementTime: z
    .string()
    .describe(
      "Tiempo total estimado para implementar todas las mejoras. Ej: '4-6 horas'"
    ),
})
export type InsightsResponse = z.infer<typeof InsightsResponseSchema>

// ============================================
// Audit Data Types - Input for AI Analysis
// ============================================

export type AIBotName =
  | "GPTBot"
  | "OAI-SearchBot"
  | "ClaudeBot"
  | "Anthropic-AI"
  | "Google-Extended"
  | "PerplexityBot"
  | "Applebot-Extended"

export type AIBotCompliance = Record<AIBotName, boolean>

export type HeadingNode = {
  level: number
  text: string
  children: HeadingNode[]
}

export type SchemaOrgType = {
  type: string
  properties: Record<string, unknown>
}

export type AuthorInfo = {
  name: string | null
  url: string | null
  hasProfilePage: boolean
  hasAuthorSchema: boolean
  socialProfiles: string[]
}

export type INPMetrics = {
  inp: number | null
  isReliable: boolean
  sampleSize: number
  containerCpuWarning: boolean
}

export type PageCrawlData = {
  url: string
  title: string | null
  metaDescription: string | null
  canonicalUrl: string | null
  language: string | null

  // Heading structure
  hasH1: boolean
  h1Text: string | null
  headingHierarchy: HeadingNode[]
  isValidHeadingHierarchy: boolean

  // Content
  wordCount: number
  readabilityGrade: number
  hasFAQContent: boolean
  hasHowToContent: boolean
  contentSnippet: string

  // Schema.org
  schemaTypes: SchemaOrgType[]
  hasProfilePageSchema: boolean
  hasAuthorSchema: boolean

  // Author / E-E-A-T (2026)
  author: AuthorInfo | null

  // robots.txt
  aiBotCompliance: AIBotCompliance

  // Performance
  inpMetrics: INPMetrics

  // Technical
  httpStatus: number
  responseTimeMs: number
  isHttps: boolean
  hasSitemap: boolean
}

// ============================================
// Audit Status
// ============================================

export const AuditStatus = z.enum([
  "PENDING",
  "CRAWLING",
  "ANALYZING",
  "GENERATING_INSIGHTS",
  "COMPLETED",
  "FAILED",
])
export type AuditStatus = z.infer<typeof AuditStatus>
