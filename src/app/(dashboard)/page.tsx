import { redirect } from "next/navigation"

// Route group root — redirect to /dashboard
export default function RouteGroupRoot() {
  redirect("/dashboard")
}
