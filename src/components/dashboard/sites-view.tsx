"use client"

import React from "react"
import { motion } from "framer-motion"
import {
  Globe,
  Plus,
  ExternalLink,
  Zap,
  MoreHorizontal,
  BarChart3,
  Clock,
} from "lucide-react"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

// ============================================
// Sites View — Client Component
// ============================================

export type SiteItem = {
  id: string
  name: string
  domain: string
  url: string
  aiReadinessScore: number | null
  lastAuditAt: string | null
  auditCount: number
  status: "active" | "new"
}

type SitesViewProps = {
  sites: SiteItem[]
}

function formatRelativeDate(dateString: string | null) {
  if (!dateString) return "Never"
  const date = new Date(dateString)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const hours = Math.floor(diff / (1000 * 60 * 60))
  if (hours < 1) return "Just now"
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

function getScoreColor(score: number | null) {
  if (score === null) return "text-ink-faint"
  if (score >= 70) return "text-emerald"
  if (score >= 40) return "text-amber"
  return "text-rose"
}

export function SitesView({ sites }: SitesViewProps) {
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
              Sites
            </h1>
            <p className="text-sm text-ink-faint mt-1">
              {sites.length} sites &middot; Manage and audit your web properties
            </p>
          </div>
          <Button variant="primary">
            <Plus className="h-4 w-4" />
            Add Site
          </Button>
        </motion.div>

        {/* Sites Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {sites.map((site, i) => (
            <motion.div
              key={site.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.07, duration: 0.4 }}
            >
              <div className="metric-card group relative">
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-canvas-muted border border-ink-ghost/20">
                      <Globe className="h-5 w-5 text-ink-faint" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-ink truncate">
                        {site.name}
                      </h3>
                      <a
                        href={site.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-ink-faint hover:text-iris transition-colors"
                      >
                        {site.domain}
                        <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    </div>
                  </div>
                  <Badge
                    variant={site.status === "new" ? "warning" : "success"}
                    className="shrink-0"
                  >
                    {site.status === "new" ? "New" : "Active"}
                  </Badge>
                </div>

                {/* Score */}
                <div className="flex items-baseline gap-2 mb-4">
                  <span
                    className={cn(
                      "text-3xl font-display tabular-nums",
                      getScoreColor(site.aiReadinessScore)
                    )}
                  >
                    {site.aiReadinessScore ?? "\u2014"}
                  </span>
                  <span className="text-sm text-ink-faint">
                    {site.aiReadinessScore !== null ? "/ 100" : "No score yet"}
                  </span>
                </div>

                {/* Meta */}
                <div className="flex items-center gap-4 text-xs text-ink-faint">
                  <div className="flex items-center gap-1.5">
                    <BarChart3 className="h-3 w-3" />
                    <span>{site.auditCount} audits</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="h-3 w-3" />
                    <span>{formatRelativeDate(site.lastAuditAt)}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-5 flex items-center gap-2">
                  <Link
                    href={`/dashboard/audits/${site.id}`}
                    className="flex-1"
                  >
                    <Button variant="ghost" size="sm" className="w-full justify-center">
                      <Zap className="h-3.5 w-3.5" />
                      Run Audit
                    </Button>
                  </Link>
                  <Button variant="ghost" size="sm" className="px-2">
                    <MoreHorizontal className="h-4 w-4 text-ink-faint" />
                  </Button>
                </div>
              </div>
            </motion.div>
          ))}

          {/* Add Site Card */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + sites.length * 0.07, duration: 0.4 }}
          >
            <button className="w-full h-full min-h-[200px] rounded-2xl border-2 border-dashed border-ink-ghost/20 bg-canvas-subtle/50 hover:border-iris/30 hover:bg-canvas-subtle transition-all duration-300 flex flex-col items-center justify-center gap-3 group">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-canvas-muted border border-ink-ghost/20 group-hover:border-iris/20 group-hover:bg-iris-glow transition-all">
                <Plus className="h-5 w-5 text-ink-faint group-hover:text-iris transition-colors" />
              </div>
              <span className="text-sm text-ink-faint group-hover:text-ink-muted transition-colors">
                Add a new site
              </span>
            </button>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
