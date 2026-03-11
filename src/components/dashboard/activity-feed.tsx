"use client"

import React from "react"
import { motion } from "framer-motion"
import {
  CheckCircle2,
  AlertCircle,
  Loader2,
  Clock,
  ExternalLink,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"

// ============================================
// Activity Feed — Recent Audits
// ============================================
// A minimal, scannable list of recent audit activity.
// Each row communicates status in < 1 second.

export type AuditActivity = {
  id: string
  siteName: string
  siteUrl: string
  status: "COMPLETED" | "FAILED" | "CRAWLING" | "ANALYZING" | "PENDING" | "GENERATING_INSIGHTS"
  score: number | null
  completedAt: string | null
  startedAt: string
}

const STATUS_CONFIG = {
  COMPLETED: {
    icon: CheckCircle2,
    color: "text-emerald",
    badge: "success" as const,
    label: "Completed",
  },
  FAILED: {
    icon: AlertCircle,
    color: "text-rose",
    badge: "danger" as const,
    label: "Failed",
  },
  CRAWLING: {
    icon: Loader2,
    color: "text-amber",
    badge: "warning" as const,
    label: "Crawling",
    animate: true,
  },
  ANALYZING: {
    icon: Loader2,
    color: "text-iris",
    badge: "ai" as const,
    label: "Analyzing",
    animate: true,
  },
  PENDING: {
    icon: Clock,
    color: "text-ink-faint",
    badge: "default" as const,
    label: "Pending",
  },
  GENERATING_INSIGHTS: {
    icon: Loader2,
    color: "text-iris",
    badge: "ai" as const,
    label: "AI Insights",
    animate: true,
  },
}

export function ActivityFeed({
  activities,
  className,
}: {
  activities: AuditActivity[]
  className?: string
}) {
  return (
    <div className={cn("", className)}>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-semibold text-ink">Recent Audits</h2>
        <button className="text-xs text-ink-faint hover:text-ink transition-colors">
          View all
        </button>
      </div>

      <div className="space-y-1">
        {activities.map((activity, i) => (
          <ActivityRow key={activity.id} activity={activity} index={i} />
        ))}
      </div>
    </div>
  )
}

function ActivityRow({
  activity,
  index,
}: {
  activity: AuditActivity
  index: number
}) {
  const config = STATUS_CONFIG[activity.status] ?? STATUS_CONFIG.PENDING
  const Icon = config.icon

  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      className="group flex items-center gap-3 rounded-xl px-3 py-3 hover:bg-canvas-muted/50 transition-colors cursor-pointer"
    >
      {/* Status icon */}
      <div className={cn("shrink-0", config.color)}>
        <Icon
          className={cn(
            "h-4 w-4",
            "animate" in config && config.animate && "animate-spin"
          )}
        />
      </div>

      {/* Site info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-ink truncate">
          {activity.siteName}
        </p>
        <p className="text-xs text-ink-faint truncate">{activity.siteUrl}</p>
      </div>

      {/* Score (if completed) */}
      {activity.score !== null && (
        <span
          className={cn(
            "text-lg font-display tabular-nums",
            activity.score >= 60 ? "text-emerald" : activity.score >= 35 ? "text-amber" : "text-rose"
          )}
        >
          {activity.score}
        </span>
      )}

      {/* Badge */}
      <Badge variant={config.badge} className="shrink-0 hidden sm:inline-flex">
        {config.label}
      </Badge>

      {/* External link (hover) */}
      <ExternalLink className="h-3.5 w-3.5 text-ink-ghost opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
    </motion.div>
  )
}
