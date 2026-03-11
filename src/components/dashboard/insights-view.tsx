"use client"

import React from "react"
import { motion } from "framer-motion"
import {
  Zap,
  Clock,
  AlertTriangle,
  Info,
  Lightbulb,
  ChevronRight,
  Filter,
} from "lucide-react"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"

// ============================================
// Insights View — Client Component
// ============================================

export type InsightItem = {
  id: string
  title: string
  severity: "critical" | "warning" | "opportunity"
  category: string
  isQuickWin: boolean
  estimatedMinutes: number
  aiVisibilityImpact: "high" | "medium" | "low"
  siteName: string
  auditId: string
}

type InsightsViewProps = {
  insights: InsightItem[]
}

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

const IMPACT_LABELS = {
  high: { text: "High Impact", color: "text-emerald" },
  medium: { text: "Medium Impact", color: "text-amber" },
  low: { text: "Low Impact", color: "text-ink-faint" },
}

export function InsightsView({ insights }: InsightsViewProps) {
  const criticalCount = insights.filter(
    (i) => i.severity === "critical"
  ).length
  const quickWinCount = insights.filter((i) => i.isQuickWin).length
  const totalMinutes = insights.reduce(
    (sum, i) => sum + i.estimatedMinutes,
    0
  )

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
              AI Insights
            </h1>
            <p className="text-sm text-ink-faint mt-1">
              {insights.length} findings across all sites &middot; Prioritized by impact
            </p>
          </div>
          <button className="inline-flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-ink-muted border border-ink-ghost/20 bg-canvas-subtle hover:bg-canvas-muted transition-colors">
            <Filter className="h-3.5 w-3.5" />
            Filter
          </button>
        </motion.div>

        {/* Summary Stats */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.4 }}
          className="grid grid-cols-2 sm:grid-cols-4 gap-3"
        >
          <div className="metric-card">
            <p className="text-[11px] text-ink-faint uppercase tracking-wider">
              Total Findings
            </p>
            <p className="text-2xl font-display text-ink mt-2 tabular-nums">
              {insights.length}
            </p>
          </div>
          <div className="metric-card">
            <p className="text-[11px] text-ink-faint uppercase tracking-wider">
              Critical
            </p>
            <p className="text-2xl font-display text-rose mt-2 tabular-nums">
              {criticalCount}
            </p>
          </div>
          <div className="metric-card">
            <p className="text-[11px] text-ink-faint uppercase tracking-wider">
              Quick Wins
            </p>
            <p className="text-2xl font-display text-iris mt-2 tabular-nums">
              {quickWinCount}
            </p>
          </div>
          <div className="metric-card">
            <p className="text-[11px] text-ink-faint uppercase tracking-wider">
              Est. Fix Time
            </p>
            <p className="text-2xl font-display text-amber mt-2 tabular-nums">
              {Math.ceil(totalMinutes / 60)}h
            </p>
          </div>
        </motion.div>

        {/* Insights List */}
        <div className="space-y-3">
          {insights.map((insight, i) => {
            const severity = SEVERITY_CONFIG[insight.severity]
            const impact = IMPACT_LABELS[insight.aiVisibilityImpact]
            const SeverityIcon = severity.icon

            return (
              <motion.div
                key={insight.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 + i * 0.05, duration: 0.35 }}
              >
                <Link href={`/dashboard/audits/${insight.auditId}`}>
                  <div className="metric-card group hover:border-iris/15 transition-all duration-300 cursor-pointer">
                    <div className="flex items-start gap-3">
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
                            className={cn("text-[10px] font-medium", impact.color)}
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
                        <h3 className="text-sm font-semibold text-ink leading-snug">
                          {insight.title}
                        </h3>
                        <div className="flex items-center gap-3 mt-2 text-xs text-ink-faint">
                          <span>{insight.siteName}</span>
                          <span>&middot;</span>
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            ~{insight.estimatedMinutes} min
                          </div>
                        </div>
                      </div>

                      <ChevronRight className="h-4 w-4 text-ink-ghost shrink-0 mt-2 group-hover:text-iris transition-colors" />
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
