"use client"

import React from "react"
import { motion } from "framer-motion"
import {
  Clock,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Filter,
} from "lucide-react"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"

// ============================================
// Audits View — Client Component
// ============================================

export type AuditItem = {
  id: string
  siteName: string
  siteDomain: string
  siteUrl: string
  status: string
  aiReadinessScore: number | null
  llmReadabilityScore: number | null
  insightsCount: number
  criticalCount: number
  quickWinsCount: number
  startedAt: string
  completedAt: string | null
}

type AuditsViewProps = {
  audits: AuditItem[]
}

const STATUS_CONFIG: Record<
  string,
  {
    icon: typeof CheckCircle2
    color: string
    bg: string
    label: string
    badgeVariant: "default" | "success" | "warning" | "danger" | "ai"
  }
> = {
  PENDING: {
    icon: Clock,
    color: "text-ink-faint",
    bg: "bg-canvas-muted",
    label: "Pending",
    badgeVariant: "default",
  },
  CRAWLING: {
    icon: Loader2,
    color: "text-iris",
    bg: "bg-iris-glow",
    label: "Crawling",
    badgeVariant: "ai",
  },
  ANALYZING: {
    icon: Loader2,
    color: "text-iris",
    bg: "bg-iris-glow",
    label: "Analyzing",
    badgeVariant: "ai",
  },
  GENERATING_INSIGHTS: {
    icon: Loader2,
    color: "text-iris",
    bg: "bg-iris-glow",
    label: "Generating",
    badgeVariant: "ai",
  },
  COMPLETED: {
    icon: CheckCircle2,
    color: "text-emerald",
    bg: "bg-emerald-glow",
    label: "Completed",
    badgeVariant: "success",
  },
  FAILED: {
    icon: AlertTriangle,
    color: "text-rose",
    bg: "bg-rose-glow",
    label: "Failed",
    badgeVariant: "danger",
  },
}

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

function getScoreColor(score: number | null) {
  if (score === null) return "text-ink-faint"
  if (score >= 70) return "text-emerald"
  if (score >= 40) return "text-amber"
  return "text-rose"
}

export function AuditsView({ audits }: AuditsViewProps) {
  return (
    <div className="noise-overlay min-h-screen">
      <div className="relative z-10 px-4 py-6 sm:px-6 lg:px-10 lg:py-8 max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        >
          <div>
            <h1 className="text-2xl font-display text-ink tracking-tight">
              Audits
            </h1>
            <p className="text-sm text-ink-faint mt-1">
              {audits.length} total audits &middot; Track AI readiness over time
            </p>
          </div>
          <button className="inline-flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-ink-muted border border-ink-ghost/20 bg-canvas-subtle hover:bg-canvas-muted transition-colors">
            <Filter className="h-3.5 w-3.5" />
            Filter
          </button>
        </motion.div>

        {/* Audit Table/List */}
        <div className="space-y-3">
          {audits.map((audit, i) => {
            const statusConfig = STATUS_CONFIG[audit.status] ?? STATUS_CONFIG.PENDING
            const StatusIcon = statusConfig.icon
            const isRunning = ["CRAWLING", "ANALYZING", "GENERATING_INSIGHTS"].includes(audit.status)

            return (
              <motion.div
                key={audit.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08 + i * 0.05, duration: 0.35 }}
              >
                <Link href={`/dashboard/audits/${audit.id}`}>
                  <div className="metric-card group hover:border-iris/15 transition-all duration-300 cursor-pointer">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                      {/* Status + Site info */}
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div
                          className={cn(
                            "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-ink-ghost/20",
                            statusConfig.bg,
                          )}
                        >
                          <StatusIcon
                            className={cn(
                              "h-4 w-4",
                              statusConfig.color,
                              isRunning && "animate-spin"
                            )}
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <h3 className="text-sm font-semibold text-ink truncate">
                              {audit.siteName}
                            </h3>
                            <Badge variant={statusConfig.badgeVariant} className="text-[10px]">
                              {statusConfig.label}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-ink-faint mt-0.5">
                            <span>{audit.siteDomain}</span>
                            <span>&middot;</span>
                            <span>{formatDate(audit.startedAt)}</span>
                          </div>
                        </div>
                      </div>

                      {/* Scores */}
                      <div className="flex items-center gap-6 sm:gap-8 shrink-0">
                        <div className="text-center">
                          <p className="text-[10px] text-ink-faint uppercase tracking-wider mb-0.5">
                            AI Score
                          </p>
                          <span
                            className={cn(
                              "text-xl font-display tabular-nums",
                              getScoreColor(audit.aiReadinessScore)
                            )}
                          >
                            {audit.aiReadinessScore ?? "\u2014"}
                          </span>
                        </div>
                        <div className="text-center">
                          <p className="text-[10px] text-ink-faint uppercase tracking-wider mb-0.5">
                            LLM Read.
                          </p>
                          <span
                            className={cn(
                              "text-xl font-display tabular-nums",
                              getScoreColor(audit.llmReadabilityScore)
                            )}
                          >
                            {audit.llmReadabilityScore ?? "\u2014"}
                          </span>
                        </div>
                        {audit.status === "COMPLETED" && (
                          <div className="hidden md:flex items-center gap-3 text-xs text-ink-faint">
                            <span>{audit.insightsCount} insights</span>
                            {audit.criticalCount > 0 && (
                              <span className="text-rose">
                                {audit.criticalCount} critical
                              </span>
                            )}
                            {audit.quickWinsCount > 0 && (
                              <span className="text-iris">
                                {audit.quickWinsCount} quick wins
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
