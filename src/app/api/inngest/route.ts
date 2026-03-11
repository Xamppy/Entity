import { serve } from "inngest/next"
import { inngest } from "@/inngest/client"
import { inngestFunctions } from "@/inngest"

// ============================================
// Inngest Webhook Handler
// ============================================
// Next.js App Router route handler for Inngest.
// Inngest dev server calls this endpoint to discover
// and invoke registered functions.

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: inngestFunctions,
})
