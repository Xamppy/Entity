import {
  Html,
  Head,
  Preview,
  Body,
  Container,
  Section,
  Heading,
  Text,
  Button,
  Hr,
  Tailwind,
  pixelBasedPreset,
} from "@react-email/components"

// ============================================
// Audit Complete Notification Email
// ============================================

type AuditInsightPreview = {
  title: string
  severity: "critical" | "warning" | "opportunity"
  isQuickWin: boolean
}

type AuditCompleteProps = {
  userName: string
  siteName: string
  siteUrl: string
  aiReadinessScore: number
  llmReadabilityScore: number
  verdict: "not-ready" | "needs-work" | "good" | "excellent"
  quickWinsCount: number
  topInsights: AuditInsightPreview[]
  dashboardUrl: string
}

const VERDICT_LABELS: Record<string, { label: string; color: string }> = {
  "not-ready": { label: "No Preparado", color: "text-red-600" },
  "needs-work": { label: "Necesita Mejoras", color: "text-amber-600" },
  good: { label: "Buen Estado", color: "text-emerald-600" },
  excellent: { label: "Excelente", color: "text-emerald-700" },
}

const SEVERITY_STYLES: Record<string, { bg: string; text: string; label: string }> = {
  critical: { bg: "bg-red-100", text: "text-red-700", label: "Critico" },
  warning: { bg: "bg-amber-100", text: "text-amber-700", label: "Atencion" },
  opportunity: { bg: "bg-blue-100", text: "text-blue-700", label: "Oportunidad" },
}

export default function AuditComplete({
  userName,
  siteName,
  siteUrl,
  aiReadinessScore,
  llmReadabilityScore,
  verdict,
  quickWinsCount,
  topInsights,
  dashboardUrl,
}: AuditCompleteProps) {
  const verdictInfo = VERDICT_LABELS[verdict] ?? VERDICT_LABELS["needs-work"]!

  return (
    <Html lang="es">
      <Tailwind
        config={{
          presets: [pixelBasedPreset],
          theme: {
            extend: {
              colors: {
                brand: "#6366f1",
                "brand-dark": "#4f46e5",
              },
            },
          },
        }}
      >
        <Head />
        <Preview>
          Auditoria completada: {siteName} obtuvo {String(aiReadinessScore)}/100 en AI
          Readiness
        </Preview>
        <Body className="bg-gray-50 font-sans">
          <Container className="mx-auto py-10 px-5 max-w-xl">
            {/* Header */}
            <Section className="bg-brand rounded-t-lg px-8 py-6 text-center">
              <Heading className="text-2xl font-bold text-white m-0">
                Auditoria Completada
              </Heading>
              <Text className="text-sm text-indigo-200 m-0 mt-1">
                {siteName}
              </Text>
            </Section>

            {/* Scores */}
            <Section className="bg-white px-8 py-6">
              <Text className="text-base text-gray-800 leading-6">
                Hola {userName},
              </Text>
              <Text className="text-base text-gray-600 leading-6">
                La auditoria de <strong>{siteName}</strong> ({siteUrl}) ha
                finalizado. Aqui tienes los resultados:
              </Text>

              {/* Score cards */}
              <Section className="bg-gray-50 rounded-lg p-6 text-center my-4">
                <Text className="text-sm text-gray-500 m-0">
                  AI Readiness Score
                </Text>
                <Heading
                  className={`text-5xl font-bold m-0 mt-2 ${
                    aiReadinessScore >= 60
                      ? "text-emerald-600"
                      : aiReadinessScore >= 35
                        ? "text-amber-600"
                        : "text-red-600"
                  }`}
                >
                  {aiReadinessScore}
                </Heading>
                <Text className={`text-sm font-semibold m-0 mt-1 ${verdictInfo.color}`}>
                  {verdictInfo.label}
                </Text>
              </Section>

              <Section className="bg-gray-50 rounded-lg p-4 text-center my-4">
                <Text className="text-sm text-gray-500 m-0">
                  LLM Readability Score
                </Text>
                <Text className="text-3xl font-bold text-gray-800 m-0 mt-1">
                  {llmReadabilityScore}
                </Text>
              </Section>

              {quickWinsCount > 0 && (
                <Section className="bg-indigo-50 rounded-lg p-4 my-4 text-center">
                  <Text className="text-base font-semibold text-brand m-0">
                    {quickWinsCount} Quick Win
                    {quickWinsCount > 1 ? "s" : ""} identificado
                    {quickWinsCount > 1 ? "s" : ""}
                  </Text>
                  <Text className="text-sm text-gray-600 m-0 mt-1">
                    Cambios rapidos con alto impacto en tu visibilidad IA
                  </Text>
                </Section>
              )}

              <Hr className="border-gray-200 my-6" />

              {/* Top insights preview */}
              <Heading className="text-lg font-semibold text-gray-800 mb-4">
                Principales Hallazgos
              </Heading>

              {topInsights.map((insight, index) => {
                const style = SEVERITY_STYLES[insight.severity] ?? SEVERITY_STYLES["warning"]!
                return (
                  <Section key={index} className="mb-3">
                    <Text className="text-base text-gray-800 m-0">
                      <span className={`${style.bg} ${style.text} text-xs font-semibold px-2 py-1 rounded mr-2`}>
                        {style.label}
                      </span>
                      {insight.isQuickWin && (
                        <span className="bg-indigo-100 text-brand text-xs font-semibold px-2 py-1 rounded mr-2">
                          Quick Win
                        </span>
                      )}
                      {insight.title}
                    </Text>
                  </Section>
                )
              })}

              <Hr className="border-gray-200 my-6" />

              {/* CTA */}
              <Section className="text-center">
                <Button
                  href={dashboardUrl}
                  className="bg-brand text-white px-8 py-3 rounded-lg font-semibold text-base no-underline"
                >
                  Ver Auditoria Completa
                </Button>
              </Section>
            </Section>

            {/* Footer */}
            <Section className="px-8 py-4 text-center">
              <Text className="text-xs text-gray-400 m-0">
                Entity - AI Visibility Audit Platform
              </Text>
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  )
}

// Preview data for React Email dev server
AuditComplete.PreviewProps = {
  userName: "Maria",
  siteName: "Mi E-commerce",
  siteUrl: "https://tienda.example.com",
  aiReadinessScore: 52,
  llmReadabilityScore: 68,
  verdict: "needs-work",
  quickWinsCount: 4,
  dashboardUrl: "https://entity.app/dashboard/audits/abc123",
  topInsights: [
    {
      title: "Las IAs no saben que servicios ofreces",
      severity: "critical",
      isQuickWin: true,
    },
    {
      title: "Tu contenido no tiene autor visible",
      severity: "critical",
      isQuickWin: false,
    },
    {
      title: "Puedes aparecer en respuestas de IA agregando FAQ estructurado",
      severity: "opportunity",
      isQuickWin: true,
    },
  ],
} satisfies AuditCompleteProps
