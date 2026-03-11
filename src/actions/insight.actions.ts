"use server"

import { db } from "@/lib/db"
import { requireAuth } from "@/lib/auth"

// ============================================
// Insight Server Actions
// ============================================

/**
 * Get insights for a specific audit.
 */
export async function getAuditInsights(auditId: string) {
  const session = await requireAuth()

  // Verify ownership through the audit → site → org chain
  const audit = await db.audit.findFirst({
    where: {
      id: auditId,
      site: {
        organizationId: session.user.organizationId,
        deletedAt: null,
      },
    },
    select: { id: true },
  })

  if (!audit) throw new Error("Audit not found")

  return db.auditInsight.findMany({
    where: { auditId },
    orderBy: [
      { severity: "asc" }, // critical → warning → opportunity
      { aiVisibilityImpact: "asc" }, // high → medium → low
    ],
  })
}

/**
 * Get all quick wins across recent audits.
 * Used on the dashboard to show actionable items.
 */
export async function getQuickWins(limit = 10) {
  const session = await requireAuth()

  return db.auditInsight.findMany({
    where: {
      isQuickWin: true,
      audit: {
        site: {
          organizationId: session.user.organizationId,
          deletedAt: null,
        },
      },
    },
    include: {
      audit: {
        select: {
          id: true,
          site: {
            select: {
              name: true,
              domain: true,
            },
          },
        },
      },
    },
    orderBy: [
      { aiVisibilityImpact: "asc" },
      { estimatedTimeMinutes: "asc" },
    ],
    take: limit,
  })
}

/**
 * Get org-wide insight statistics for the dashboard.
 */
export async function getInsightStats() {
  const session = await requireAuth()

  const orgFilter = {
    audit: {
      site: {
        organizationId: session.user.organizationId,
        deletedAt: null,
      },
    },
  }

  const [total, critical, quickWins] = await Promise.all([
    db.auditInsight.count({ where: orgFilter }),
    db.auditInsight.count({
      where: { ...orgFilter, severity: "critical" },
    }),
    db.auditInsight.count({
      where: { ...orgFilter, isQuickWin: true },
    }),
  ])

  return { total, critical, quickWins }
}
