"use server"

import { z } from "zod"
import { db } from "@/lib/db"
import { requireAuth } from "@/lib/auth"
import { inngest } from "@/inngest/client"
import { revalidatePath } from "next/cache"

// ============================================
// Audit Server Actions
// ============================================

/**
 * Start a new audit for a site.
 * Creates the Audit record and dispatches the Inngest crawl workflow.
 */
export async function startAudit(siteId: string) {
  const session = await requireAuth()

  // Verify site ownership
  const site = await db.site.findFirst({
    where: {
      id: siteId,
      organizationId: session.user.organizationId,
      deletedAt: null,
    },
  })

  if (!site) throw new Error("Site not found")

  // Create the audit record
  const audit = await db.$transaction(async (tx) => {
    const audit = await tx.audit.create({
      data: {
        siteId: site.id,
        status: "PENDING",
        startedAt: new Date(),
      },
    })

    await tx.site.update({
      where: { id: site.id },
      data: { lastAuditAt: new Date() },
    })

    return audit
  })

  // Dispatch to Inngest
  await inngest.send({
    name: "audit/crawl.requested",
    data: {
      auditId: audit.id,
      siteId: site.id,
      url: site.url,
    },
  })

  revalidatePath("/dashboard")
  revalidatePath(`/dashboard/audits/${audit.id}`)
  return audit
}

/**
 * Get a single audit with all related data.
 */
export async function getAudit(auditId: string) {
  const session = await requireAuth()

  const audit = await db.audit.findFirst({
    where: {
      id: auditId,
      site: {
        organizationId: session.user.organizationId,
        deletedAt: null,
      },
    },
    include: {
      site: {
        select: {
          id: true,
          name: true,
          url: true,
          domain: true,
        },
      },
      pageAudits: {
        orderBy: { createdAt: "asc" },
      },
      insights: {
        orderBy: [
          { severity: "asc" }, // critical first
          { aiVisibilityImpact: "asc" }, // high impact first
        ],
      },
    },
  })

  if (!audit) throw new Error("Audit not found")
  return audit
}

/**
 * Get recent audits across all sites for the organization.
 */
export async function getRecentAudits(limit = 10) {
  const session = await requireAuth()

  return db.audit.findMany({
    where: {
      site: {
        organizationId: session.user.organizationId,
        deletedAt: null,
      },
    },
    include: {
      site: {
        select: {
          id: true,
          name: true,
          url: true,
          domain: true,
        },
      },
      insights: {
        select: {
          id: true,
          severity: true,
          isQuickWin: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: limit,
  })
}

/**
 * Get audit history for a specific site.
 */
export async function getAuditHistory(siteId: string, limit = 20) {
  const session = await requireAuth()

  // Verify ownership
  const site = await db.site.findFirst({
    where: {
      id: siteId,
      organizationId: session.user.organizationId,
      deletedAt: null,
    },
  })

  if (!site) throw new Error("Site not found")

  return db.audit.findMany({
    where: { siteId },
    include: {
      insights: {
        select: {
          id: true,
          severity: true,
          isQuickWin: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: limit,
  })
}
