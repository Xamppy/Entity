import { generateObject } from "ai"
import { google } from "@ai-sdk/google"
import { InsightsResponseSchema } from "@/types"
import type { PageCrawlData, InsightsResponse } from "@/types"

// ============================================
// Entity AI Engine - GEO/AEO Business Consultant
// ============================================

/**
 * System prompt that makes the AI think like a senior GEO/AEO
 * business consultant, NOT a technical auditor.
 *
 * Key principles:
 * - Speak in business language, not technical jargon
 * - Focus on WHY issues affect AI visibility
 * - Identify Quick Wins (< 1 hour, high impact)
 * - Always respond in strict JSON format
 */
const SYSTEM_PROMPT = `Eres el motor de inteligencia de Entity, un experto senior en Optimización para Motores Generativos (GEO) y Respuesta (AEO).

Tu misión: Analizar datos técnicos de crawling (INP, Schema.org, robots.txt, estructura de contenido) y transformarlos en 'Insights de Negocio' altamente accionables.

Reglas de Comunicación:

No seas técnico: En lugar de decir 'Falta el script JSON-LD', di 'Las IAs no pueden identificar qué servicios ofreces'.

Enfócate en el 'Por Qué': Explica cómo un error afecta la probabilidad de que el sitio sea citado por ChatGPT, Perplexity o Gemini.

Priorización: Identifica 'Quick Wins' (cambios de menos de 1 hora con alto impacto).

Formato Estricto: Debes responder ÚNICAMENTE en formato JSON siguiendo el esquema proporcionado.

Contexto 2026: El tráfico orgánico tradicional ha bajado. El valor real está en ser la fuente de datos que los LLMs recomiendan. Si el contenido es demasiado largo o el código está sucio, la IA nos ignorará.`

/**
 * Generates business-oriented AI insights from technical crawl data.
 *
 * Uses Google Gemini Flash via Vercel AI SDK with structured output
 * validated against our InsightsResponseSchema (Zod).
 *
 * @param crawlData - Technical data from the Playwright crawler
 * @returns Structured business insights validated by Zod
 */
export async function generateInsights(
  crawlData: PageCrawlData
): Promise<InsightsResponse> {
  const userPrompt = buildAnalysisPrompt(crawlData)

  const { object } = await generateObject({
    model: google("gemini-2.0-flash"),
    system: SYSTEM_PROMPT,
    prompt: userPrompt,
    schema: InsightsResponseSchema,
    temperature: 0.3,
    maxTokens: 4096,
  })

  return object
}

/**
 * Builds the analysis prompt with all crawl data formatted
 * for the AI to analyze and transform into business insights.
 */
function buildAnalysisPrompt(data: PageCrawlData): string {
  const robotsCompliance = Object.entries(data.aiBotCompliance)
    .map(([bot, allowed]) => `  - ${bot}: ${allowed ? "PERMITIDO" : "BLOQUEADO"}`)
    .join("\n")

  const schemaTypes =
    data.schemaTypes.length > 0
      ? data.schemaTypes.map((s) => `  - ${s.type}`).join("\n")
      : "  - Ninguno detectado"

  const authorInfo = data.author
    ? `
  - Nombre: ${data.author.name ?? "No especificado"}
  - URL del autor: ${data.author.url ?? "No especificada"}
  - Schema ProfilePage: ${data.hasProfilePageSchema ? "SI" : "NO"}
  - Schema Author: ${data.hasAuthorSchema ? "SI" : "NO"}
  - Perfiles sociales: ${data.author.socialProfiles.length > 0 ? data.author.socialProfiles.join(", ") : "Ninguno"}`
    : "  - No se detectó información de autoría"

  const inpInfo = data.inpMetrics.inp !== null
    ? `${data.inpMetrics.inp}ms (${data.inpMetrics.isReliable ? "medición confiable" : "medición poco confiable - recursos limitados del contenedor"}, muestras: ${data.inpMetrics.sampleSize})`
    : "No medido"

  return `Analiza los siguientes datos técnicos de crawling y genera insights de negocio accionables.

== DATOS DEL SITIO ==
URL: ${data.url}
Título: ${data.title ?? "Sin título"}
Meta descripción: ${data.metaDescription ?? "Sin meta descripción"} (${data.metaDescription?.length ?? 0} caracteres)
Idioma: ${data.language ?? "No especificado"}
HTTPS: ${data.isHttps ? "SÍ" : "NO"}
Estado HTTP: ${data.httpStatus}
Tiempo de respuesta: ${data.responseTimeMs}ms
Sitemap: ${data.hasSitemap ? "SÍ" : "NO"}

== ESTRUCTURA DE ENCABEZADOS ==
Tiene H1: ${data.hasH1 ? "SÍ" : "NO"}
Texto H1: ${data.h1Text ?? "N/A"}
Jerarquía válida: ${data.isValidHeadingHierarchy ? "SÍ" : "NO"}

== CONTENIDO ==
Palabras: ${data.wordCount}
Grado de legibilidad: ${data.readabilityGrade} (óptimo: 8-10)
Contiene FAQ: ${data.hasFAQContent ? "SÍ" : "NO"}
Contiene How-To: ${data.hasHowToContent ? "SÍ" : "NO"}
Fragmento: "${data.contentSnippet}"

== SCHEMA.ORG ==
Tipos detectados:
${schemaTypes}
ProfilePage Schema: ${data.hasProfilePageSchema ? "SÍ" : "NO"}
Author Schema: ${data.hasAuthorSchema ? "SÍ" : "NO"}

== AUTORÍA / E-E-A-T ==
${authorInfo}

== ROBOTS.TXT - BOTS DE IA ==
${robotsCompliance}

== RENDIMIENTO (INP) ==
Interaction to Next Paint: ${inpInfo}
${data.inpMetrics.containerCpuWarning ? "⚠ NOTA: La medición de INP puede estar inflada por restricciones de CPU del contenedor Docker. Considera este dato con cautela." : ""}

Genera insights priorizando:
1. Quick Wins que mejoren la visibilidad en IA inmediatamente
2. Problemas críticos que estén bloqueando activamente la citación por LLMs
3. Oportunidades estratégicas para diferenciarse en respuestas de IA

Recuerda: Habla como consultor de negocio, NO como desarrollador.`
}
