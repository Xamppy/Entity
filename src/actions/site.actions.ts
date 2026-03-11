"use server"

import { z } from "zod"
import { db } from "@/lib/db"
import { requireAuth } from "@/lib/auth"
import { revalidatePath } from "next/cache"

// ============================================
// Site Server Actions
// ============================================

const createSiteSchema = z.object({
  url: z.string().url("Invalid URL"),
  name: z.string().min(1, "Name is required").max(100),
})

export async function createSite(input: z.infer<typeof createSiteSchema>) {
  const session = await requireAuth()
  const validated = createSiteSchema.parse(input)

  const domain = new URL(validated.url).hostname

  const site = await db.site.create({
    data: {
      url: validated.url,
      name: validated.name,
      domain,
      organizationId: session.user.organizationId,
    },
  })

  revalidatePath("/dashboard/sites")
  revalidatePath("/dashboard")
  return site
}

export async function getSites() {
  const session = await requireAuth()

  return db.site.findMany({
    where: {
      organizationId: session.user.organizationId,
      deletedAt: null,
    },
    include: {
      audits: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: {
          id: true,
          status: true,
          aiReadinessScore: true,
          completedAt: true,
        },
      },
    },
    orderBy: { updatedAt: "desc" },
  })
}

export async function getSite(siteId: string) {
  const session = await requireAuth()

  const site = await db.site.findFirst({
    where: {
      id: siteId,
      organizationId: session.user.organizationId,
      deletedAt: null,
    },
    include: {
      audits: {
        orderBy: { createdAt: "desc" },
        take: 10,
        include: {
          insights: {
            select: {
              id: true,
              severity: true,
              isQuickWin: true,
            },
          },
        },
      },
    },
  })

  if (!site) throw new Error("Site not found")
  return site
}

const updateSiteSchema = z.object({
  siteId: z.string(),
  name: z.string().min(1).max(100).optional(),
  url: z.string().url().optional(),
})

export async function updateSite(input: z.infer<typeof updateSiteSchema>) {
  const session = await requireAuth()
  const validated = updateSiteSchema.parse(input)

  const site = await db.site.findFirst({
    where: {
      id: validated.siteId,
      organizationId: session.user.organizationId,
      deletedAt: null,
    },
  })

  if (!site) throw new Error("Site not found")

  const updated = await db.site.update({
    where: { id: validated.siteId },
    data: {
      ...(validated.name && { name: validated.name }),
      ...(validated.url && {
        url: validated.url,
        domain: new URL(validated.url).hostname,
      }),
    },
  })

  revalidatePath("/dashboard/sites")
  revalidatePath("/dashboard")
  return updated
}

export async function deleteSite(siteId: string) {
  const session = await requireAuth()

  const site = await db.site.findFirst({
    where: {
      id: siteId,
      organizationId: session.user.organizationId,
      deletedAt: null,
    },
  })

  if (!site) throw new Error("Site not found")

  // Soft delete
  await db.site.update({
    where: { id: siteId },
    data: { deletedAt: new Date() },
  })

  revalidatePath("/dashboard/sites")
  revalidatePath("/dashboard")
}
