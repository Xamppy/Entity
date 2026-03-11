import { inngest } from "../client"
import { Resend } from "resend"
import WeeklyDigest from "@/emails/weekly-digest"
import { db } from "@/lib/db"

// ============================================
// Weekly Digest Email - Inngest Cron Job
// ============================================
// Sends weekly AI visibility reports every Monday at 9 AM.

const resend = new Resend(process.env.RESEND_API_KEY)

export const emailWeeklyDigest = inngest.createFunction(
  {
    id: "email-weekly-digest",
    retries: 2,
  },
  { cron: "0 9 * * 1" }, // Every Monday at 9:00 AM
  async ({ step }) => {
    // Step 1: Get all active organizations with users
    const organizations = await step.run("get-organizations", async () => {
      return db.organization.findMany({
        include: {
          users: {
            where: { role: { in: ["OWNER", "ADMIN"] } },
            select: { email: true, name: true },
          },
          sites: {
            where: { deletedAt: null },
            include: {
              audits: {
                orderBy: { createdAt: "desc" },
                take: 2, // Latest + previous for comparison
                where: { status: "COMPLETED" },
                include: {
                  insights: {
                    where: { isQuickWin: true },
                    select: { id: true },
                  },
                },
              },
            },
          },
        },
      })
    })

    // Step 2: Send emails per organization
    for (const org of organizations) {
      if (org.sites.length === 0 || org.users.length === 0) continue

      await step.run(`send-digest-${org.id}`, async () => {
        const sites = org.sites.map((site) => {
          const latestAudit = site.audits[0]
          const previousAudit = site.audits[1]

          return {
            name: site.name,
            url: site.url,
            aiReadinessScore: latestAudit?.aiReadinessScore ?? 0,
            previousScore: previousAudit?.aiReadinessScore ?? null,
            quickWinsCount: latestAudit?.insights.length ?? 0,
            topInsight:
              latestAudit
                ? "Ver dashboard para detalles"
                : "Sin auditorias recientes",
          }
        })

        const weekOf = new Date().toLocaleDateString("es-ES", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })

        // Send to each admin/owner
        for (const user of org.users) {
          await resend.emails.send({
            from: process.env.EMAIL_FROM ?? "Entity <noreply@entity.app>",
            to: user.email,
            subject: `AI Visibility Report - Semana del ${weekOf}`,
            react: WeeklyDigest({
              userName: user.name ?? "Usuario",
              sites,
              weekOf,
              dashboardUrl: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard`,
            }),
          })
        }
      })
    }

    return { success: true, orgCount: organizations.length }
  }
)
