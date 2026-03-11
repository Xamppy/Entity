import { getSites } from "@/actions/site.actions"
import { safeAction } from "@/lib/utils"
import { SitesView } from "@/components/dashboard/sites-view"

// ============================================
// Sites Page — /dashboard/sites (Server Component)
// ============================================

const DEMO_SITES = [
  {
    id: "site-001",
    name: "Tienda Example",
    domain: "tienda.example.com",
    url: "https://tienda.example.com",
    aiReadinessScore: 62 as number | null,
    lastAuditAt: "2026-03-10T14:30:00Z" as string | null,
    auditCount: 12,
    status: "active" as "active" | "new",
  },
  {
    id: "site-002",
    name: "Blog Corporativo",
    domain: "blog.example.com",
    url: "https://blog.example.com",
    aiReadinessScore: 45 as number | null,
    lastAuditAt: "2026-03-09T10:00:00Z" as string | null,
    auditCount: 8,
    status: "active" as "active" | "new",
  },
  {
    id: "site-003",
    name: "Landing Page",
    domain: "landing.example.com",
    url: "https://landing.example.com",
    aiReadinessScore: null as number | null,
    lastAuditAt: null as string | null,
    auditCount: 0,
    status: "new" as "active" | "new",
  },
]

export default async function SitesPage() {
  const sites = await safeAction(() => getSites(), [])

  if (sites.length === 0) {
    return <SitesView sites={DEMO_SITES} />
  }

  const mappedSites = sites.map((site) => {
    const latestAudit = site.audits[0]
    return {
      id: site.id,
      name: site.name,
      domain: site.domain,
      url: site.url,
      aiReadinessScore: latestAudit?.aiReadinessScore ?? null,
      lastAuditAt: site.lastAuditAt?.toISOString() ?? null,
      auditCount: site.audits.length,
      status: (latestAudit ? "active" : "new") as "active" | "new",
    }
  })

  return <SitesView sites={mappedSites} />
}
