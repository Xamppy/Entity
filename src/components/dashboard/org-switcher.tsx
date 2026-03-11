"use client"

import React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronDown, Check, Sparkles, Crown, Building2, Plus } from "lucide-react"
import { cn } from "@/lib/utils"
import { useOrgStore } from "@/stores/org.store"

// ============================================
// Organization Switcher — Observatory Design
// ============================================
// Premium dropdown with glass morphism and smooth
// animations for switching between organizations.

const planConfig = {
  FREE: {
    label: "Free",
    color: "text-ink-faint",
    bgColor: "bg-canvas-muted",
    borderColor: "border-ink-ghost/20",
    icon: Building2,
  },
  PRO: {
    label: "Pro",
    color: "text-emerald",
    bgColor: "bg-emerald/10",
    borderColor: "border-emerald/20",
    icon: Sparkles,
  },
  ENTERPRISE: {
    label: "Enterprise",
    color: "text-iris",
    bgColor: "bg-iris/10",
    borderColor: "border-iris/20",
    icon: Crown,
  },
}

function OrgAvatar({ 
  name, 
  plan, 
  size = "default" 
}: { 
  name: string
  plan: "FREE" | "PRO" | "ENTERPRISE"
  size?: "default" | "small" | "large"
}) {
  const config = planConfig[plan]
  const sizeClasses = {
    small: "h-7 w-7 text-[10px]",
    default: "h-9 w-9 text-xs",
    large: "h-10 w-10 text-sm",
  }

  return (
    <div className="relative">
      {/* Glow effect for PRO/ENTERPRISE */}
      {plan !== "FREE" && (
        <div className={cn(
          "absolute inset-0 rounded-xl blur-md opacity-40",
          plan === "PRO" ? "bg-emerald" : "bg-iris"
        )} />
      )}
      <div className={cn(
        "relative flex items-center justify-center rounded-xl font-bold transition-all",
        sizeClasses[size],
        config.bgColor,
        config.borderColor,
        "border",
        config.color
      )}>
        {name.charAt(0).toUpperCase()}
      </div>
    </div>
  )
}

function PlanBadge({ plan }: { plan: "FREE" | "PRO" | "ENTERPRISE" }) {
  const config = planConfig[plan]
  const Icon = config.icon

  return (
    <div className={cn(
      "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider",
      config.bgColor,
      config.borderColor,
      config.color,
      "border"
    )}>
      <Icon className="h-2.5 w-2.5" />
      {config.label}
    </div>
  )
}

export function OrgSwitcher({ collapsed }: { collapsed: boolean }) {
  const [open, setOpen] = React.useState(false)
  const { currentOrg, organizations, setCurrentOrg } = useOrgStore()
  const ref = React.useRef<HTMLDivElement>(null)

  // Click outside to close
  React.useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClick)
    return () => document.removeEventListener("mousedown", handleClick)
  }, [])

  // Keyboard navigation
  React.useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && open) {
        setOpen(false)
      }
    }
    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [open])

  // Demo data if no store data
  const orgs = organizations.length > 0
    ? organizations
    : [
        { id: "1", name: "Acme Corp", slug: "acme", plan: "PRO" as const },
        { id: "2", name: "Personal", slug: "personal", plan: "FREE" as const },
        { id: "3", name: "Enterprise Co", slug: "enterprise", plan: "ENTERPRISE" as const },
      ]
  const active = currentOrg ?? orgs[0]!

  if (collapsed) {
    return (
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setOpen(!open)}
        className="relative flex h-10 w-10 items-center justify-center"
      >
        <OrgAvatar name={active.name} plan={active.plan} size="default" />
      </motion.button>
    )
  }

  return (
    <div ref={ref} className="relative">
      <motion.button
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        onClick={() => setOpen(!open)}
        className={cn(
          "flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-all duration-200 group",
          "bg-canvas-muted/50 border border-ink-ghost/20",
          "hover:bg-canvas-muted hover:border-ink-ghost/40",
          open && "bg-canvas-muted border-ink-ghost/40"
        )}
      >
        <OrgAvatar name={active.name} plan={active.plan} size="default" />
        
        <div className="flex-1 min-w-0">
          <p className="truncate text-sm font-medium text-ink">
            {active.name}
          </p>
          <div className="mt-0.5">
            <PlanBadge plan={active.plan} />
          </div>
        </div>
        
        <motion.div
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronDown className="h-4 w-4 text-ink-faint" />
        </motion.div>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="absolute left-0 right-0 top-full z-50 mt-2 rounded-xl border border-ink-ghost/30 bg-canvas-subtle/95 backdrop-blur-xl p-2 shadow-2xl shadow-black/50"
          >
            {/* Header */}
            <div className="px-2 py-1.5 mb-1">
              <p className="text-[10px] font-semibold text-ink-faint uppercase tracking-wider">
                Organizations
              </p>
            </div>

            {/* Organization list */}
            <div className="space-y-0.5">
              {orgs.map((org, index) => {
                const isActive = active.id === org.id
                return (
                  <motion.button
                    key={org.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.03 }}
                    onClick={() => {
                      setCurrentOrg(org)
                      setOpen(false)
                    }}
                    className={cn(
                      "relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-all duration-150 group/item",
                      isActive
                        ? "bg-canvas-muted"
                        : "hover:bg-canvas-muted/70"
                    )}
                  >
                    {/* Active indicator */}
                    {isActive && (
                      <motion.div
                        layoutId="orgActiveIndicator"
                        className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-6 rounded-full bg-emerald shadow-[0_0_8px_rgba(52,211,153,0.6)]"
                      />
                    )}

                    <OrgAvatar name={org.name} plan={org.plan} size="small" />
                    
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-sm font-medium text-ink">
                        {org.name}
                      </p>
                      <p className={cn(
                        "text-[10px] font-medium",
                        planConfig[org.plan].color
                      )}>
                        {planConfig[org.plan].label} Plan
                      </p>
                    </div>
                    
                    {isActive && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald/20"
                      >
                        <Check className="h-3 w-3 text-emerald" />
                      </motion.div>
                    )}
                  </motion.button>
                )
              })}
            </div>

            {/* Divider */}
            <div className="my-2 h-px bg-gradient-to-r from-transparent via-ink-ghost/30 to-transparent" />

            {/* Add organization button */}
            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-all duration-150 hover:bg-canvas-muted/70 group/add"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-dashed border-ink-ghost/30 text-ink-faint group-hover/add:border-iris/30 group-hover/add:text-iris transition-colors">
                <Plus className="h-3.5 w-3.5" />
              </div>
              <span className="text-sm text-ink-muted group-hover/add:text-ink transition-colors">
                Add organization
              </span>
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
