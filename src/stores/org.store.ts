import { create } from "zustand"

type Organization = {
  id: string
  name: string
  slug: string
  plan: "FREE" | "PRO" | "ENTERPRISE"
}

type OrgState = {
  currentOrg: Organization | null
  organizations: Organization[]
}

type OrgActions = {
  setCurrentOrg: (org: Organization) => void
  setOrganizations: (orgs: Organization[]) => void
}

export const useOrgStore = create<OrgState & OrgActions>()((set) => ({
  currentOrg: null,
  organizations: [],
  setCurrentOrg: (org) => set({ currentOrg: org }),
  setOrganizations: (orgs) => set({ organizations: orgs }),
}))
