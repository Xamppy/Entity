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
  Row,
  Column,
  Tailwind,
  pixelBasedPreset,
} from "@react-email/components"

// ============================================
// Weekly Digest Email Template
// ============================================
// Uses React Email + Tailwind CSS with pixelBasedPreset
// for mobile-responsive rendering across all email clients.
//
// IMPORTANT: Always use pixelBasedPreset because email clients
// do NOT support rem units. This converts all Tailwind values
// to pixel-based equivalents.

type SiteSummary = {
  name: string
  url: string
  aiReadinessScore: number
  previousScore: number | null
  quickWinsCount: number
  topInsight: string
}

type WeeklyDigestProps = {
  userName: string
  sites: SiteSummary[]
  weekOf: string
  dashboardUrl: string
}

export default function WeeklyDigest({
  userName,
  sites,
  weekOf,
  dashboardUrl,
}: WeeklyDigestProps) {
  const avgScore =
    sites.length > 0
      ? Math.round(
          sites.reduce((sum, s) => sum + s.aiReadinessScore, 0) / sites.length
        )
      : 0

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
                accent: "#10b981",
                danger: "#ef4444",
                warning: "#f59e0b",
                surface: "#f8fafc",
              },
            },
          },
        }}
      >
        <Head />
        <Preview>
          Tu AI Readiness Score promedio es {String(avgScore)}/100 - Semana del{" "}
          {weekOf}
        </Preview>
        <Body className="bg-surface font-sans">
          <Container className="mx-auto py-10 px-5 max-w-xl">
            {/* Header */}
            <Section className="bg-brand rounded-t-lg px-8 py-6 text-center">
              <Heading className="text-2xl font-bold text-white m-0">
                Entity
              </Heading>
              <Text className="text-sm text-indigo-200 m-0 mt-1">
                AI Visibility Report
              </Text>
            </Section>

            {/* Main content */}
            <Section className="bg-white px-8 py-6">
              <Text className="text-base text-gray-800 leading-6">
                Hola {userName},
              </Text>
              <Text className="text-base text-gray-600 leading-6">
                Aqui tienes tu resumen semanal de visibilidad en motores de IA
                para la semana del <strong>{weekOf}</strong>.
              </Text>

              {/* Overall score */}
              <Section className="bg-surface rounded-lg p-6 text-center my-4">
                <Text className="text-sm text-gray-500 m-0">
                  AI Readiness Score Promedio
                </Text>
                <Heading
                  className={`text-5xl font-bold m-0 mt-2 ${
                    avgScore >= 60
                      ? "text-accent"
                      : avgScore >= 35
                        ? "text-warning"
                        : "text-danger"
                  }`}
                >
                  {avgScore}
                </Heading>
                <Text className="text-sm text-gray-500 m-0 mt-1">
                  de 100
                </Text>
              </Section>

              <Hr className="border-gray-200 my-6" />

              {/* Sites breakdown */}
              <Heading className="text-lg font-semibold text-gray-800 mb-4">
                Tus Sitios
              </Heading>

              {sites.map((site, index) => {
                const scoreChange =
                  site.previousScore !== null
                    ? site.aiReadinessScore - site.previousScore
                    : null

                return (
                  <Section
                    key={index}
                    className="bg-surface rounded-lg p-4 mb-3"
                  >
                    <Row>
                      <Column className="w-3/4">
                        <Text className="text-base font-semibold text-gray-800 m-0">
                          {site.name}
                        </Text>
                        <Text className="text-xs text-gray-500 m-0 mt-1">
                          {site.url}
                        </Text>
                      </Column>
                      <Column className="w-1/4 text-right">
                        <Text
                          className={`text-2xl font-bold m-0 ${
                            site.aiReadinessScore >= 60
                              ? "text-accent"
                              : site.aiReadinessScore >= 35
                                ? "text-warning"
                                : "text-danger"
                          }`}
                        >
                          {site.aiReadinessScore}
                        </Text>
                        {scoreChange !== null && (
                          <Text
                            className={`text-xs m-0 ${
                              scoreChange > 0
                                ? "text-accent"
                                : scoreChange < 0
                                  ? "text-danger"
                                  : "text-gray-400"
                            }`}
                          >
                            {scoreChange > 0 ? "+" : ""}
                            {scoreChange} vs semana pasada
                          </Text>
                        )}
                      </Column>
                    </Row>
                    {site.quickWinsCount > 0 && (
                      <Text className="text-sm text-brand m-0 mt-2">
                        {site.quickWinsCount} Quick Win
                        {site.quickWinsCount > 1 ? "s" : ""} disponible
                        {site.quickWinsCount > 1 ? "s" : ""}
                      </Text>
                    )}
                    <Text className="text-sm text-gray-600 m-0 mt-1">
                      {site.topInsight}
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
                  Ver Dashboard Completo
                </Button>
              </Section>
            </Section>

            {/* Footer */}
            <Section className="px-8 py-4 text-center">
              <Text className="text-xs text-gray-400 m-0">
                Entity - AI Visibility Audit Platform
              </Text>
              <Text className="text-xs text-gray-400 m-0 mt-1">
                Recibes este email porque tienes una cuenta en Entity.
              </Text>
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  )
}

// Preview data for React Email dev server
WeeklyDigest.PreviewProps = {
  userName: "Maria",
  weekOf: "10 Mar 2026",
  dashboardUrl: "https://entity.app/dashboard",
  sites: [
    {
      name: "Mi E-commerce",
      url: "https://tienda.example.com",
      aiReadinessScore: 72,
      previousScore: 65,
      quickWinsCount: 3,
      topInsight:
        "Las IAs no pueden identificar que productos vendes. Agrega schema ProductGroup.",
    },
    {
      name: "Blog Corporativo",
      url: "https://blog.example.com",
      aiReadinessScore: 45,
      previousScore: 45,
      quickWinsCount: 5,
      topInsight:
        "Tu contenido no tiene autor visible. Los LLMs priorizan contenido con autoria clara.",
    },
  ],
} satisfies WeeklyDigestProps
