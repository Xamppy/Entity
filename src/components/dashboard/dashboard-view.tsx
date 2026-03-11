"use client"

import React from "react"
import { motion } from "framer-motion"
import { Plus, TrendingUp, TrendingDown, Minus, Sparkles, Zap, Target, Shield } from "lucide-react"
import { ScoreRadial } from "@/components/dashboard/score-radial"
import { QuickWinsGrid } from "@/components/dashboard/quick-wins"
import { ActivityFeed, type AuditActivity } from "@/components/dashboard/activity-feed"
import { TrendChart } from "@/components/dashboard/trend-chart"
import { CategoryRadar } from "@/components/dashboard/category-radar"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

// ============================================
// Dashboard View — Client Component
// ============================================
// Observatory-style dashboard with cinematic animations
// and premium visual treatments

export type DashboardViewProps = {
  score: number
  previousScore: number
  sitesCount: number
  llmReadability: number
  botCompliance: string
  schemaTypes: number
  breakdown: Array<{ label: string; value: number; max: number }>
  trendData: Array<{ date: string; score: number; label: string }>
  radarData: Array<{ category: string; score: number; fullMark: number }>
  quickWins: Array<{
    id: string
    title: string
    description: string
    estimatedMinutes: number
    impact: "high" | "medium" | "low"
    category: string
    site: string
  }>
  activities: AuditActivity[]
}

// Animation variants for staggered entrance
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1,
    },
  },
} as const

const itemVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: "spring" as const,
      stiffness: 100,
      damping: 15,
    },
  },
}

const fadeInVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5 },
  },
}

export function DashboardView({
  score,
  previousScore,
  sitesCount,
  llmReadability,
  botCompliance,
  schemaTypes,
  breakdown,
  trendData,
  radarData,
  quickWins,
  activities,
}: DashboardViewProps) {
  const scoreDelta = score - previousScore
  const TrendIcon = scoreDelta > 0 ? TrendingUp : scoreDelta < 0 ? TrendingDown : Minus

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Ambient background glows */}
      <div className="ambient-glow ambient-glow-1" />
      <div className="ambient-glow ambient-glow-2" />
      <div className="ambient-glow ambient-glow-3" />
      
      {/* Noise overlay for texture */}
      <div className="noise-overlay fixed inset-0 pointer-events-none" />

      {/* Main content */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="relative z-10 px-4 py-6 sm:px-6 lg:px-10 lg:py-8 max-w-7xl mx-auto space-y-8"
      >
        {/* Page header */}
        <motion.div
          variants={fadeInVariants}
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        >
          <div>
            <h1 className="text-3xl font-display text-ink tracking-tight flex items-center gap-3">
              Dashboard
              <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-emerald/10 border border-emerald/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald animate-pulse mr-2" />
                <span className="text-xs font-sans font-medium text-emerald">Live</span>
              </span>
            </h1>
            <p className="text-sm text-ink-faint mt-1.5 flex items-center gap-2">
              <span className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-canvas-muted">
                <Zap className="w-3 h-3 text-iris" />
              </span>
              {sitesCount} sites monitored • Updated just now
            </p>
          </div>
          <Button variant="primary" size="default" className="group">
            <Plus className="h-4 w-4 transition-transform group-hover:rotate-90" />
            New Audit
          </Button>
        </motion.div>

        {/* Hero Section — Score + Breakdown */}
        <motion.div
          variants={itemVariants}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6"
        >
          {/* Radial Score */}
          <motion.div 
            variants={itemVariants}
            className="lg:col-span-4 metric-card card-spotlight flex flex-col items-center justify-center py-8"
          >
            <div className="relative">
              {/* Glow ring behind score */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className={cn(
                  "w-48 h-48 rounded-full opacity-20 blur-2xl",
                  score >= 75 ? "bg-emerald" : score >= 50 ? "bg-amber" : "bg-rose"
                )} />
              </div>
              <ScoreRadial score={score} size={190} strokeWidth={11} />
            </div>
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 }}
              className="mt-5 flex items-center gap-2 px-3 py-1.5 rounded-full bg-canvas-muted/50 border border-ink-ghost/20"
            >
              <TrendIcon
                className={cn(
                  "h-4 w-4",
                  scoreDelta > 0 ? "text-emerald" : scoreDelta < 0 ? "text-rose" : "text-ink-faint"
                )}
              />
              <span
                className={cn(
                  "text-sm font-medium",
                  scoreDelta > 0 ? "text-emerald" : scoreDelta < 0 ? "text-rose" : "text-ink-faint"
                )}
              >
                {scoreDelta > 0 ? "+" : ""}{scoreDelta} from last week
              </span>
            </motion.div>
          </motion.div>

          {/* Score Breakdown Bars */}
          <motion.div 
            variants={itemVariants}
            className="lg:col-span-4 metric-card card-spotlight flex flex-col justify-center space-y-4 py-6"
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-ink flex items-center gap-2">
                <Target className="w-4 h-4 text-iris" />
                Score Breakdown
              </h3>
              <span className="text-xs text-ink-faint px-2 py-0.5 rounded-md bg-canvas-muted">
                5 categories
              </span>
            </div>
            {breakdown.map((item, index) => {
              const pct = (item.value / item.max) * 100
              const color = pct >= 80 ? "emerald" : pct >= 50 ? "amber" : "rose"
              return (
                <motion.div 
                  key={item.label}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs text-ink-muted">{item.label}</span>
                    <span className={cn(
                      "text-xs font-mono font-medium",
                      `text-${color}`
                    )}>
                      {item.value}/{item.max}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-canvas-muted overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ delay: 0.4 + index * 0.1, duration: 0.8, ease: "easeOut" }}
                      className={cn(
                        "h-full rounded-full relative",
                        pct >= 80 ? "bg-gradient-to-r from-emerald to-emerald/80" : 
                        pct >= 50 ? "bg-gradient-to-r from-amber to-amber/80" : 
                        "bg-gradient-to-r from-rose to-rose/80"
                      )}
                    >
                      {/* Shine effect */}
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                    </motion.div>
                  </div>
                </motion.div>
              )
            })}
          </motion.div>

          {/* Stats cards */}
          <div className="lg:col-span-4 grid grid-cols-2 gap-3">
            <MiniStat
              label="LLM Readability"
              value={String(llmReadability)}
              suffix="%"
              icon={Sparkles}
              color="iris"
              delay={0.2}
            />
            <MiniStat
              label="Bot Compliance"
              value={botCompliance}
              icon={Shield}
              color="emerald"
              delay={0.25}
            />
            <MiniStat
              label="Schema Types"
              value={String(schemaTypes)}
              icon={Zap}
              color="amber"
              delay={0.3}
            />
            <MiniStat
              label="Quick Wins"
              value={String(quickWins.length)}
              icon={Target}
              color="rose"
              delay={0.35}
              badge="Available"
            />
          </div>
        </motion.div>

        {/* Charts Section — Trend + Radar */}
        <motion.div
          variants={itemVariants}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6"
        >
          <motion.div 
            variants={itemVariants}
            className="lg:col-span-8 metric-card card-spotlight p-6"
          >
            <TrendChart data={trendData} />
          </motion.div>
          <motion.div 
            variants={itemVariants}
            className="lg:col-span-4 metric-card card-spotlight p-6"
          >
            <CategoryRadar data={radarData} />
          </motion.div>
        </motion.div>

        {/* Quick Wins Section */}
        <motion.div variants={itemVariants}>
          <QuickWinsGrid wins={quickWins} />
        </motion.div>

        {/* Activity Feed */}
        <motion.div
          variants={itemVariants}
          className="metric-card card-spotlight"
        >
          <ActivityFeed activities={activities} className="p-1" />
        </motion.div>
      </motion.div>
    </div>
  )
}

// ============================================
// Mini Stat Card — Enhanced version
// ============================================
function MiniStat({
  label,
  value,
  suffix,
  icon: Icon,
  color,
  delay,
  badge,
}: {
  label: string
  value: string
  suffix?: string
  icon: React.ElementType
  color: "emerald" | "amber" | "rose" | "iris"
  delay: number
  badge?: string
}) {
  const colorClasses = {
    emerald: {
      text: "text-emerald",
      bg: "bg-emerald/10",
      border: "border-emerald/20",
      glow: "shadow-emerald/20",
    },
    amber: {
      text: "text-amber",
      bg: "bg-amber/10",
      border: "border-amber/20",
      glow: "shadow-amber/20",
    },
    rose: {
      text: "text-rose",
      bg: "bg-rose/10",
      border: "border-rose/20",
      glow: "shadow-rose/20",
    },
    iris: {
      text: "text-iris",
      bg: "bg-iris/10",
      border: "border-iris/20",
      glow: "shadow-iris/20",
    },
  }

  const colors = colorClasses[color]

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ delay, duration: 0.4, type: "spring" }}
      whileHover={{ scale: 1.02, y: -2 }}
      className="metric-card card-spotlight flex flex-col justify-between group cursor-default"
    >
      <div className="flex items-start justify-between">
        <span className="text-[11px] text-ink-faint uppercase tracking-wider font-medium">
          {label}
        </span>
        <motion.div 
          whileHover={{ rotate: 15, scale: 1.1 }}
          className={cn(
            "flex h-7 w-7 items-center justify-center rounded-lg transition-all",
            colors.bg,
            colors.border,
            "border"
          )}
        >
          <Icon className={cn("h-3.5 w-3.5", colors.text)} />
        </motion.div>
      </div>
      <div className="mt-3 flex items-end justify-between">
        <div>
          <span className={cn(
            "text-3xl font-display tabular-nums tracking-tight",
            colors.text
          )}>
            {value}
          </span>
          {suffix && (
            <span className="text-lg text-ink-faint ml-0.5 font-display">{suffix}</span>
          )}
        </div>
        {badge && (
          <span className={cn(
            "text-[10px] font-medium px-2 py-0.5 rounded-full",
            colors.bg,
            colors.text
          )}>
            {badge}
          </span>
        )}
      </div>
    </motion.div>
  )
}
