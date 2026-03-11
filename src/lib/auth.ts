// ============================================
// Auth Configuration
// ============================================
// Placeholder for NextAuth.js / Auth.js setup.
// TODO: Configure providers (credentials, Google, GitHub)
// once auth requirements are finalized.

import { db } from "@/lib/db"

// Temporary session type for development
type Session = {
  user: {
    id: string
    email: string
    name: string | null
    organizationId: string
    role: "OWNER" | "ADMIN" | "MEMBER"
  }
}

/**
 * Get the current session.
 * 
 * Currently returns a mock session for development.
 * Replace with NextAuth.js `auth()` once configured.
 */
export async function auth(): Promise<Session | null> {
  // In development, return a mock session.
  // In production, this will use NextAuth.js.
  if (process.env.NODE_ENV === "development" && !process.env.AUTH_SECRET) {
    return {
      user: {
        id: "dev-user-001",
        email: "dev@entity.app",
        name: "Developer",
        organizationId: "dev-org-001",
        role: "OWNER",
      },
    }
  }

  // TODO: Replace with actual NextAuth.js auth()
  return null
}

/**
 * Require authentication. Throws if no session.
 */
export async function requireAuth(): Promise<Session> {
  const session = await auth()
  if (!session) {
    throw new Error("Unauthorized")
  }
  return session
}
