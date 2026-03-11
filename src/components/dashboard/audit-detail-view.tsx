"use client"

import React from "react"
import { motion } from "framer-motion"
import {
  ArrowLeft,
  Clock,
  Shield,
  ShieldAlert,
  FileCode2,
  Gauge,
  BookOpen,
  Bot,
  Zap,
  AlertTriangle,
  Info,
  Lightbulb,
  CheckCircle2,
  XCircle,
  ChevronDown,
  Sparkles,
  ExternalLink,
  User,
} from "lucide-react"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { ScoreRadial } from "@/components/dashboard/score-radial"
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion"

// ============================================
// Audit Detail View — Client Component
// ============================================
// Receives transformed audit data from the Server Component page
// and renders the full audit detail with Observatory styling.

export type AuditDetailData = {
  id: string
  status: string
  url: string
  siteName: string
  completedAt: string
  startedAt: string
  aiReadinessScore: number
  llmReadabilityScore: number
  metrics: {
    inp: {
      value: number
      isReliable: boolean
      rating: "good" | "needs-improvement" | "poor"
    }
    llmReadability: {
      value: number
      max: number
    }
    schemaCoverage: {
      types: number
      hasAuthor: boolean
      hasProfilePage: boolean
    }
    botCompliance: {
      allowed: number
      total: number
      blocked: string[]
    }
  }
  insights: Array<{
    id: string
    title: string
    description: string
    impact: string
    action: string
    severity: "critical" | "warning" | "opportunity"
    category: string
    isQuickWin: boolean
    estimatedMinutes: number
    aiVisibilityImpact: "high" | "medium" | "low"
  }>
  summary: string
  verdict: "excellent" | "good" | "needs-work" | "critical"
}

// ============================================
// Severity + Verdict Config
// ============================================

const SEVERITY_CONFIG = {
  critical: {
    icon: AlertTriangle,
    color: "text-rose",
    bg: "bg-rose-glow",
    border: "border-rose/20",
    label: "Critical",
    badgeVariant: "danger" as const,
  },
  warning: {
    icon: Info,
    color: "text-amber",
    bg: "bg-amber-glow",
    border: "border-amber/20",
    label: "Warning",
    badgeVariant: "warning" as const,
  },
  opportunity: {
    icon: Lightbulb,
    color: "text-iris",
    bg: "bg-iris-glow",
    border: "border-iris/20",
    label: "Opportunity",
    badgeVariant: "ai" as const,
  },
}

const VERDICT_CONFIG = {
  excellent: {
    label: "Excellent",
    color: "text-emerald",
    bg: "bg-emerald-glow",
    border: "border-emerald/20",
  },
  good: {
    label: "Good",
    color: "text-emerald",
    bg: "bg-emerald-glow",
    border: "border-emerald/20",
  },
  "needs-work": {
    label: "Needs Work",
    color: "text-amber",
    bg: "bg-amber-glow",
    border: "border-amber/20",
  },
  critical: {
    label: "Critical",
    color: "text-rose",
    bg: "bg-rose-glow",
    border: "border-rose/20",
  },
}

const IMPACT_LABELS = {
  high: { text: "High Impact", color: "text-emerald" },
  medium: { text: "Medium Impact", color: "text-amber" },
  low: { text: "Low Impact", color: "text-ink-faint" },
}

const INP_CONFIG = {
  good: { label: "Good", color: "text-emerald", bg: "bg-emerald-glow" },
  "needs-improvement": { label: "Needs Improvement", color: "text-amber", bg: "bg-amber-glow" },
  poor: { label: "Poor", color: "text-rose", bg: "bg-rose-glow" },
}

// ============================================
// Metric Card — Reusable sub-component
// ============================================

function MetricCard({
  icon: Icon,
  label,
  children,
  className,
  delay = 0,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  children: React.ReactNode
  className?: string
  delay?: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className={cn("metric-card", className)}
    >
      <div className="flex items-center gap-2 mb-3">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-canvas-muted border border-ink-ghost/20">
          <Icon className="h-3.5 w-3.5 text-ink-muted" />
        </div>
        <span className="text-[11px] text-ink-faint uppercase tracking-wider font-medium">
          {label}
        </span>
      </div>
      {children}
    </motion.div>
  )
}

// ============================================
// Main Component
// ============================================

export function AuditDetailView({ audit }: { audit: AuditDetailData }) {
  const verdict = VERDICT_CONFIG[audit.verdict]
  const { metrics, insights } = audit

  const criticalCount = insights.filter((i) => i.severity === "critical").length
  const warningCount = insights.filter((i) => i.severity === "warning").length
  const quickWinCount = insights.filter((i) => i.isQuickWin).length
  const totalMinutes = insights.reduce((sum, i) => sum + i.estimatedMinutes, 0)

  const completedDate = audit.completedAt
    ? new Date(audit.completedAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "In progress"

  const duration =
    audit.startedAt && audit.completedAt
      ? Math.round(
          (new Date(audit.completedAt).getTime() -
            new Date(audit.startedAt).getTime()) /
            1000
        )
      : null

  return (
    <div className="noise-overlay min-h-screen">
      <div className="relative z-10 px-4 py-6 sm:px-6 lg:px-10 lg:py-8 max-w-7xl mx-auto space-y-6">
        {/* Back Navigation + Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <Link
            href="/dashboard/audits"
            className="inline-flex items-center gap-1.5 text-sm text-ink-faint hover:text-ink transition-colors mb-4"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Audits
          </Link>

          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-display text-ink tracking-tight">
                {audit.siteName}
              </h1>
              <div className="flex flex-wrap items-center gap-3 mt-1.5">
                <a
                  href={audit.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-sm text-ink-faint hover:text-iris transition-colors"
                >
                  {audit.url}
                  <ExternalLink className="h-3 w-3" />
                </a>
                <span className="text-ink-ghost">&middot;</span>
                <span className="text-sm text-ink-faint">{completedDate}</span>
                {duration !== null && (
                  <>
                    <span className="text-ink-ghost">&middot;</span>
                    <span className="inline-flex items-center gap-1 text-sm text-ink-faint">
                      <Clock className="h-3 w-3" />
                      {duration}s
                    </span>
                  </>
                )}
              </div>
            </div>
            <Badge
              variant={
                audit.status === "COMPLETED"
                  ? "success"
                  : audit.status === "FAILED"
                    ? "danger"
                    : "default"
              }
            >
              {audit.status}
            </Badge>
          </div>
        </motion.div>

        {/* Score + Verdict Hero */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6"
        >
          {/* AI Readiness Score */}
          <div className="lg:col-span-4 metric-card flex flex-col items-center justify-center py-8">
            <ScoreRadial
              score={audit.aiReadinessScore}
              size={180}
              strokeWidth={10}
              label="AI Readiness"
            />
            <div className="mt-3 flex items-center gap-2">
              <Badge
                variant={
                  audit.verdict === "excellent" || audit.verdict === "good"
                    ? "success"
                    : audit.verdict === "needs-work"
                      ? "warning"
                      : "danger"
                }
              >
                {verdict.label}
              </Badge>
            </div>
          </div>

          {/* LLM Readability Score */}
          <div className="lg:col-span-4 metric-card flex flex-col items-center justify-center py-8">
            <ScoreRadial
              score={audit.llmReadabilityScore}
              size={180}
              strokeWidth={10}
              label="LLM Readability"
            />
          </div>

          {/* Summary Stats Grid */}
          <div className="lg:col-span-4 grid grid-cols-2 gap-3">
            <MiniStat
              label="Critical"
              value={String(criticalCount)}
              color="text-rose"
              delay={0.15}
            />
            <MiniStat
              label="Warnings"
              value={String(warningCount)}
              color="text-amber"
              delay={0.2}
            />
            <MiniStat
              label="Quick Wins"
              value={String(quickWinCount)}
              color="text-iris"
              delay={0.25}
            />
            <MiniStat
              label="Est. Fix Time"
              value={totalMinutes >= 60 ? `${Math.ceil(totalMinutes / 60)}h` : `${totalMinutes}m`}
              color="text-emerald"
              delay={0.3}
            />
          </div>
        </motion.div>

        {/* Technical Metrics Grid */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {/* INP (Interaction to Next Paint) */}
          <MetricCard icon={Gauge} label="INP" delay={0.2}>
            <div className="flex items-baseline gap-2">
              <span className={cn("text-2xl font-display tabular-nums", INP_CONFIG[metrics.inp.rating].color)}>
                {metrics.inp.value}
              </span>
              <span className="text-sm text-ink-faint">ms</span>
            </div>
            <div className="flex items-center gap-2 mt-2">
              <Badge
                variant={
                  metrics.inp.rating === "good"
                    ? "success"
                    : metrics.inp.rating === "needs-improvement"
                      ? "warning"
                      : "danger"
                }
                className="text-[10px]"
              >
                {INP_CONFIG[metrics.inp.rating].label}
              </Badge>
              {!metrics.inp.isReliable && (
                <span className="text-[10px] text-ink-faint italic">
                  Low confidence
                </span>
              )}
            </div>
          </MetricCard>

          {/* LLM Readability */}
          <MetricCard icon={BookOpen} label="LLM Readability" delay={0.25}>
            <div className="flex items-baseline gap-2">
              <span
                className={cn(
                  "text-2xl font-display tabular-nums",
                  metrics.llmReadability.value >= 70
                    ? "text-emerald"
                    : metrics.llmReadability.value >= 40
                      ? "text-amber"
                      : "text-rose"
                )}
              >
                {metrics.llmReadability.value}
              </span>
              <span className="text-sm text-ink-faint">
                / {metrics.llmReadability.max}
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full rounded-full bg-canvas-muted overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{
                  width: `${(metrics.llmReadability.value / metrics.llmReadability.max) * 100}%`,
                }}
                transition={{ delay: 0.5, duration: 0.8, ease: "easeOut" }}
                className={cn(
                  "h-full rounded-full",
                  metrics.llmReadability.value >= 70
                    ? "bg-emerald"
                    : metrics.llmReadability.value >= 40
                      ? "bg-amber"
                      : "bg-rose"
                )}
              />
            </div>
          </MetricCard>

          {/* Schema.org Coverage */}
          <MetricCard icon={FileCode2} label="Schema Coverage" delay={0.3}>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-display tabular-nums text-iris">
                {metrics.schemaCoverage.types}
              </span>
              <span className="text-sm text-ink-faint">types found</span>
            </div>
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <div className="inline-flex items-center gap-1">
                {metrics.schemaCoverage.hasAuthor ? (
                  <CheckCircle2 className="h-3 w-3 text-emerald" />
                ) : (
                  <XCircle className="h-3 w-3 text-rose" />
                )}
                <span className="text-[11px] text-ink-muted">Author</span>
              </div>
              <div className="inline-flex items-center gap-1">
                {metrics.schemaCoverage.hasProfilePage ? (
                  <CheckCircle2 className="h-3 w-3 text-emerald" />
                ) : (
                  <XCircle className="h-3 w-3 text-rose" />
                )}
                <span className="text-[11px] text-ink-muted">ProfilePage</span>
              </div>
            </div>
          </MetricCard>

          {/* AI Bot Compliance */}
          <MetricCard icon={Bot} label="Bot Compliance" delay={0.35}>
            <div className="flex items-baseline gap-2">
              <span
                className={cn(
                  "text-2xl font-display tabular-nums",
                  metrics.botCompliance.blocked.length === 0
                    ? "text-emerald"
                    : "text-amber"
                )}
              >
                {metrics.botCompliance.allowed}
              </span>
              <span className="text-sm text-ink-faint">
                / {metrics.botCompliance.total} allowed
              </span>
            </div>
            {metrics.botCompliance.blocked.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {metrics.botCompliance.blocked.map((bot) => (
                  <Badge key={bot} variant="danger" className="text-[10px]">
                    <ShieldAlert className="h-2.5 w-2.5" />
                    {bot}
                  </Badge>
                ))}
              </div>
            )}
            {metrics.botCompliance.blocked.length === 0 && (
              <div className="mt-2 flex items-center gap-1.5">
                <Shield className="h-3.5 w-3.5 text-emerald" />
                <span className="text-xs text-emerald">All bots allowed</span>
              </div>
            )}
          </MetricCard>
        </motion.div>

        {/* AI Summary Section */}
        {audit.summary && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="ai-glow-border"
          >
            <div className="relative bg-canvas-subtle rounded-2xl p-6">
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-iris-glow border border-iris/20">
                  <Sparkles className="h-4 w-4 text-iris" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-ink mb-1">
                    AI Summary
                  </h3>
                  <p className="text-sm text-ink-muted leading-relaxed">
                    {audit.summary}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Insights Section */}
        {insights.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.5 }}
            className="space-y-3"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-display text-ink tracking-tight">
                Findings &amp; Recommendations
              </h2>
              <span className="text-sm text-ink-faint">
                {insights.length} findings
              </span>
            </div>

            <Accordion type="multiple" className="space-y-3">
              {insights.map((insight, i) => {
                const severity = SEVERITY_CONFIG[insight.severity]
                const impact = IMPACT_LABELS[insight.aiVisibilityImpact]
                const SeverityIcon = severity.icon

                return (
                  <motion.div
                    key={insight.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 + i * 0.05, duration: 0.35 }}
                  >
                    <AccordionItem
                      value={insight.id}
                      className="metric-card border-0 overflow-hidden"
                    >
                      <AccordionTrigger className="px-0 py-0 hover:no-underline">
                        <div className="flex items-start gap-3 text-left w-full py-4">
                          <div
                            className={cn(
                              "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg mt-0.5 border",
                              severity.bg,
                              severity.border
                            )}
                          >
                            <SeverityIcon
                              className={cn("h-4 w-4", severity.color)}
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                              <span className="text-[11px] font-medium text-ink-faint uppercase tracking-wider">
                                {insight.category}
                              </span>
                              <Badge
                                variant={severity.badgeVariant}
                                className="text-[10px]"
                              >
                                {severity.label}
                              </Badge>
                              <span
                                className={cn(
                                  "text-[10px] font-medium",
                                  impact.color
                                )}
                              >
                                {impact.text}
                              </span>
                              {insight.isQuickWin && (
                                <Badge variant="ai" className="text-[10px]">
                                  <Zap className="h-2.5 w-2.5" />
                                  Quick Win
                                </Badge>
                              )}
                            </div>
                            <h3 className="text-sm font-semibold text-ink leading-snug pr-6">
                              {insight.title}
                            </h3>
                            <div className="flex items-center gap-3 mt-1.5 text-xs text-ink-faint">
                              <div className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                ~{insight.estimatedMinutes} min
                              </div>
                            </div>
                          </div>
                        </div>
                      </AccordionTrigger>

                      <AccordionContent className="px-0 pb-0">
                        <div className="border-t border-ink-ghost/20 pt-4 pb-2 ml-11 space-y-4">
                          {/* Why this matters */}
                          <div>
                            <p className="text-[11px] text-ink-faint uppercase tracking-wider font-medium mb-1.5">
                              Why this matters
                            </p>
                            <p className="text-sm text-ink-muted leading-relaxed">
                              {insight.description}
                            </p>
                          </div>

                          {/* Impact on AI Visibility */}
                          <div>
                            <p className="text-[11px] text-ink-faint uppercase tracking-wider font-medium mb-1.5">
                              Impact on AI Visibility
                            </p>
                            <p className="text-sm text-ink-muted leading-relaxed">
                              {insight.impact}
                            </p>
                          </div>

                          {/* What to do */}
                          <div className="ai-glow-border-static">
                            <div className="bg-canvas-muted rounded-2xl p-4">
                              <p className="text-[11px] text-iris uppercase tracking-wider font-medium mb-1.5">
                                Recommended Action
                              </p>
                              <p className="text-sm text-ink leading-relaxed">
                                {insight.action}
                              </p>
                            </div>
                          </div>
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  </motion.div>
                )
              })}
            </Accordion>
          </motion.div>
        )}
      </div>
    </div>
  )
}

// ============================================
// Mini Stat Card
// ============================================
function MiniStat({
  label,
  value,
  color,
  delay,
}: {
  label: string
  value: string
  color: string
  delay: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay, duration: 0.4 }}
      className="metric-card flex flex-col justify-between"
    >
      <span className="text-[11px] text-ink-faint uppercase tracking-wider">
        {label}
      </span>
      <div className="mt-3">
        <span className={cn("text-2xl font-display tabular-nums", color)}>
          {value}
        </span>
      </div>
    </motion.div>
  )
}
