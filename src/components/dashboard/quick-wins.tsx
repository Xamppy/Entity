"use client"

import React from "react"
import { motion } from "framer-motion"
import { Zap, Clock, ArrowRight, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"

// ============================================
// Quick Wins — Bento Grid Cards
// ============================================
// "What should I do TODAY?" — the most actionable section.
// Each card has the AI glow border to signal intelligence.

type QuickWin = {
  id: string
  title: string
  description: string
  estimatedMinutes: number
  impact: "high" | "medium" | "low"
  category: string
  site: string
}

const IMPACT_CONFIG = {
  high: { badge: "success" as const, label: "High Impact", ring: "ring-emerald/20" },
  medium: { badge: "warning" as const, label: "Medium", ring: "ring-amber/20" },
  low: { badge: "default" as const, label: "Low", ring: "ring-ink-ghost/20" },
}

export function QuickWinsGrid({
  wins,
  className,
}: {
  wins: QuickWin[]
  className?: string
}) {
  return (
    <div className={cn("grid gap-4", className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-glow border border-amber/20">
            <Zap className="h-4 w-4 text-amber" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-ink">Quick Wins</h2>
            <p className="text-xs text-ink-faint">High impact, low effort</p>
          </div>
        </div>
        <Badge variant="ai">
          <Sparkles className="h-3 w-3" />
          AI Prioritized
        </Badge>
      </div>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {wins.slice(0, 3).map((win, i) => (
          <QuickWinCard key={win.id} win={win} index={i} featured={i === 0} />
        ))}
      </div>
    </div>
  )
}

function QuickWinCard({
  win,
  index,
  featured,
}: {
  win: QuickWin
  index: number
  featured: boolean
}) {
  const impact = IMPACT_CONFIG[win.impact]

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 + index * 0.08, duration: 0.4, ease: "easeOut" }}
      className={cn(
        "ai-glow-border-static group cursor-pointer",
        featured && "md:col-span-1"
      )}
    >
      <div className="relative h-full rounded-2xl bg-canvas-subtle p-5 transition-all duration-300 hover:bg-canvas-muted">
        {/* Category + Impact */}
        <div className="flex items-start justify-between mb-3">
          <span className="text-[11px] font-medium text-ink-faint uppercase tracking-wider">
            {win.category}
          </span>
          <Badge variant={impact.badge} className="text-[10px]">
            {impact.label}
          </Badge>
        </div>

        {/* Title */}
        <h3 className="text-sm font-semibold text-ink leading-snug mb-2 group-hover:text-emerald transition-colors">
          {win.title}
        </h3>

        {/* Description */}
        <p className="text-xs text-ink-muted leading-relaxed line-clamp-2 mb-4">
          {win.description}
        </p>

        {/* Footer */}
        <div className="flex items-center justify-between mt-auto">
          <div className="flex items-center gap-1.5 text-ink-faint">
            <Clock className="h-3 w-3" />
            <span className="text-[11px]">{win.estimatedMinutes} min</span>
          </div>
          <div className="flex items-center gap-1 text-xs text-iris opacity-0 group-hover:opacity-100 transition-opacity">
            <span>Fix</span>
            <ArrowRight className="h-3 w-3" />
          </div>
        </div>

        {/* Site indicator */}
        <div className="mt-3 pt-3 border-t border-ink-ghost/15">
          <span className="text-[11px] text-ink-faint">{win.site}</span>
        </div>
      </div>
    </motion.div>
  )
}
