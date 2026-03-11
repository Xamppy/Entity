"use client"

import React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import {
  LayoutDashboard,
  Globe,
  Sparkles,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  Zap,
  BarChart3,
  Bell,
  Command,
  Search,
  ChevronRight,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useUIStore } from "@/stores/ui.store"
import { OrgSwitcher } from "@/components/dashboard/org-switcher"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

// ============================================
// Sidebar Navigation — Observatory Design
// ============================================

type NavItem = {
  label: string
  href: string
  icon: typeof LayoutDashboard
  badge: string | null
  badgeType?: "count" | "highlight"
  gradient: string
}

const NAV_ITEMS: NavItem[] = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    badge: null,
    gradient: "from-emerald/20 to-emerald/5",
  },
  {
    label: "Sites",
    href: "/dashboard/sites",
    icon: Globe,
    badge: "3",
    gradient: "from-iris/20 to-iris/5",
  },
  {
    label: "Audits",
    href: "/dashboard/audits",
    icon: BarChart3,
    badge: "12",
    gradient: "from-amber/20 to-amber/5",
  },
  {
    label: "Insights",
    href: "/dashboard/insights",
    icon: Sparkles,
    badge: "New",
    badgeType: "highlight",
    gradient: "from-rose/20 to-rose/5",
  },
]

const BOTTOM_ITEMS = [
  {
    label: "Settings",
    href: "/dashboard/settings",
    icon: Settings,
  },
] as const

// Keyboard shortcut component
function KeyboardShortcut({ keys }: { keys: string }) {
  return (
    <kbd className="hidden sm:inline-flex h-5 items-center gap-0.5 rounded border border-ink-ghost/40 bg-canvas-muted px-1.5 font-mono text-[10px] font-medium text-ink-faint">
      {keys}
    </kbd>
  )
}

// Notification badge
function NavBadge({ 
  children, 
  type = "count" 
}: { 
  children: React.ReactNode
  type?: "count" | "highlight" 
}) {
  if (type === "highlight") {
    return (
      <span className="relative flex items-center justify-center">
        <span className="absolute inset-0 animate-pulse rounded-full bg-iris/30" />
        <span className="relative rounded-full bg-iris px-1.5 py-0.5 text-[10px] font-semibold text-canvas">
          {children}
        </span>
      </span>
    )
  }
  
  return (
    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-canvas-raised px-1.5 text-[10px] font-medium text-ink-muted tabular-nums">
      {children}
    </span>
  )
}

export function Sidebar() {
  const pathname = usePathname()
  const { sidebarCollapsed, toggleSidebar } = useUIStore()

  return (
    <TooltipProvider delayDuration={100}>
      <motion.aside
        initial={false}
        animate={{ width: sidebarCollapsed ? 72 : 280 }}
        transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
        className="hidden lg:flex flex-col h-screen sticky top-0 border-r border-ink-ghost/15 bg-gradient-to-b from-canvas-subtle via-canvas-subtle to-canvas"
      >
        {/* Logo + Collapse toggle */}
        <div className={cn(
          "flex items-center h-16 shrink-0 border-b border-ink-ghost/15",
          sidebarCollapsed ? "justify-center px-2" : "justify-between px-5"
        )}>
          {!sidebarCollapsed && (
            <Link href="/dashboard" className="flex items-center gap-3 group">
              <motion.div 
                whileHover={{ scale: 1.05, rotate: 5 }}
                whileTap={{ scale: 0.95 }}
                className="relative flex h-9 w-9 items-center justify-center"
              >
                {/* Outer glow ring */}
                <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-emerald via-emerald/50 to-iris/50 opacity-75 blur-sm group-hover:opacity-100 transition-opacity" />
                {/* Inner container */}
                <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-canvas border border-emerald/30 shadow-lg shadow-emerald/10">
                  <Zap className="h-4.5 w-4.5 text-emerald" />
                </div>
              </motion.div>
              <div className="flex flex-col">
                <span className="font-display text-xl text-ink tracking-tight leading-none">
                  Entity
                </span>
                <span className="text-[10px] text-iris font-medium tracking-widest uppercase">
                  Observatory
                </span>
              </div>
            </Link>
          )}
          {sidebarCollapsed && (
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={toggleSidebar}
              className="relative flex h-9 w-9 items-center justify-center cursor-pointer group"
            >
              <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-emerald to-iris opacity-50 blur-sm group-hover:opacity-80 transition-opacity" />
              <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-canvas border border-emerald/30 group-hover:border-emerald/50 transition-colors">
                <Zap className="h-4 w-4 text-emerald" />
              </div>
            </motion.button>
          )}
          {!sidebarCollapsed && (
            <button
              onClick={toggleSidebar}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-faint hover:text-ink hover:bg-canvas-muted/80 transition-all duration-200 hover:shadow-sm"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Expand button when collapsed - prominent position */}
        {sidebarCollapsed && (
          <div className="px-2 pt-3">
            <Tooltip>
              <TooltipTrigger asChild>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={toggleSidebar}
                  className="flex w-full items-center justify-center rounded-xl py-2 text-ink-faint hover:text-emerald hover:bg-canvas-muted border border-transparent hover:border-emerald/20 transition-all duration-200"
                >
                  <PanelLeftOpen className="h-4 w-4" />
                </motion.button>
              </TooltipTrigger>
              <TooltipContent side="right">Expand sidebar</TooltipContent>
            </Tooltip>
          </div>
        )}

        {/* Quick Actions Bar */}
        {!sidebarCollapsed && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="px-4 pt-4 pb-2"
          >
            <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl bg-canvas-muted/50 border border-ink-ghost/20 text-sm text-ink-faint hover:text-ink hover:bg-canvas-muted hover:border-ink-ghost/40 transition-all duration-200 group">
              <Search className="h-4 w-4 text-ink-faint group-hover:text-iris transition-colors" />
              <span className="flex-1 text-left">Quick search...</span>
              <div className="flex items-center gap-1">
                <KeyboardShortcut keys="⌘K" />
              </div>
            </button>
          </motion.div>
        )}

        {/* Org switcher */}
        <div className={cn("shrink-0", sidebarCollapsed ? "p-2 pt-4" : "px-4 py-2")}>
          <OrgSwitcher collapsed={sidebarCollapsed} />
        </div>

        <Separator className="opacity-50" />

        {/* Navigation */}
        <ScrollArea className="flex-1 py-3">
          <nav className={cn("space-y-1", sidebarCollapsed ? "px-2" : "px-3")}>
            {NAV_ITEMS.map((item, index) => {
              const isActive =
                pathname === item.href ||
                (item.href !== "/dashboard" && pathname.startsWith(item.href))

              const linkContent = (
                <Link
                  href={item.href}
                  className={cn(
                    "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
                    isActive
                      ? "text-ink"
                      : "text-ink-muted hover:text-ink",
                    sidebarCollapsed && "justify-center px-0"
                  )}
                >
                  {/* Active/Hover background with gradient */}
                  <motion.div
                    initial={false}
                    animate={{
                      opacity: isActive ? 1 : 0,
                      scale: isActive ? 1 : 0.95,
                    }}
                    className={cn(
                      "absolute inset-0 rounded-xl bg-gradient-to-r",
                      item.gradient,
                      "border border-ink-ghost/30"
                    )}
                  />
                  
                  {/* Hover background */}
                  <div className="absolute inset-0 rounded-xl bg-canvas-muted/50 opacity-0 group-hover:opacity-100 transition-opacity duration-200" 
                    style={{ display: isActive ? 'none' : 'block' }}
                  />
                  
                  {/* Icon with glow effect */}
                  <div className="relative z-10">
                    <motion.div
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                      className="relative"
                    >
                      {isActive && (
                        <div className="absolute inset-0 rounded-lg bg-emerald/30 blur-md" />
                      )}
                      <item.icon
                        className={cn(
                          "relative h-[18px] w-[18px] shrink-0 transition-all duration-200",
                          isActive 
                            ? "text-emerald drop-shadow-[0_0_8px_rgba(52,211,153,0.5)]" 
                            : "text-ink-faint group-hover:text-ink-muted"
                        )}
                      />
                    </motion.div>
                  </div>
                  
                  {/* Label */}
                  {!sidebarCollapsed && (
                    <span className="relative z-10 flex-1">{item.label}</span>
                  )}
                  
                  {/* Badge */}
                  {!sidebarCollapsed && item.badge && (
                    <div className="relative z-10">
                      <NavBadge type={item.badgeType || "count"}>
                        {item.badge}
                      </NavBadge>
                    </div>
                  )}
                  
                  {/* Active indicator line */}
                  {isActive && !sidebarCollapsed && (
                    <motion.div 
                      layoutId="activeIndicator"
                      className="absolute right-2 top-1/2 -translate-y-1/2 h-6 w-1 rounded-full bg-emerald shadow-[0_0_12px_rgba(52,211,153,0.6)]"
                    />
                  )}
                  
                  {/* Collapsed active indicator */}
                  {isActive && sidebarCollapsed && (
                    <motion.div 
                      layoutId="activeIndicatorCollapsed"
                      className="absolute -right-0.5 top-1/2 -translate-y-1/2 h-8 w-0.5 rounded-full bg-emerald shadow-[0_0_8px_rgba(52,211,153,0.6)]"
                    />
                  )}
                </Link>
              )

              if (sidebarCollapsed) {
                return (
                  <Tooltip key={item.href}>
                    <TooltipTrigger asChild>
                      <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                      >
                        {linkContent}
                      </motion.div>
                    </TooltipTrigger>
                    <TooltipContent side="right" className="flex items-center gap-2">
                      {item.label}
                      {item.badge && (
                        <span className="text-xs text-iris">({item.badge})</span>
                      )}
                    </TooltipContent>
                  </Tooltip>
                )
              }

              return (
                <motion.div
                  key={item.href}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  {linkContent}
                </motion.div>
              )
            })}
          </nav>
        </ScrollArea>

        {/* Notifications indicator */}
        {!sidebarCollapsed && (
          <div className="px-3 pb-2">
            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl bg-gradient-to-r from-iris/10 to-rose/10 border border-iris/20 text-sm font-medium text-ink-muted hover:text-ink transition-all duration-200 group"
            >
              <div className="relative">
                <Bell className="h-4 w-4 text-iris" />
                <span className="absolute -top-1 -right-1 flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-rose" />
                </span>
              </div>
              <span className="flex-1 text-left">2 new notifications</span>
              <ChevronRight className="h-4 w-4 text-ink-faint group-hover:text-ink-muted group-hover:translate-x-0.5 transition-all" />
            </motion.button>
          </div>
        )}

        <Separator className="opacity-50" />

        {/* Bottom nav */}
        <div className={cn("shrink-0 py-3", sidebarCollapsed ? "px-2" : "px-3")}>
          {BOTTOM_ITEMS.map((item) => {
            const isActive = pathname.startsWith(item.href)

            const linkContent = (
              <Link
                href={item.href}
                className={cn(
                  "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
                  isActive
                    ? "bg-canvas-muted text-ink"
                    : "text-ink-faint hover:text-ink-muted hover:bg-canvas-muted/50",
                  sidebarCollapsed && "justify-center px-0"
                )}
              >
                <motion.div whileHover={{ rotate: 90 }} transition={{ duration: 0.3 }}>
                  <item.icon className="h-[18px] w-[18px] shrink-0" />
                </motion.div>
                {!sidebarCollapsed && <span>{item.label}</span>}
              </Link>
            )

            if (sidebarCollapsed) {
              return (
                <Tooltip key={item.href}>
                  <TooltipTrigger asChild>{linkContent}</TooltipTrigger>
                  <TooltipContent side="right">{item.label}</TooltipContent>
                </Tooltip>
              )
            }

            return <React.Fragment key={item.href}>{linkContent}</React.Fragment>
          })}
        </div>

        {/* Footer branding */}
        {!sidebarCollapsed && (
          <div className="px-4 pb-4">
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-canvas-muted/30 border border-ink-ghost/10">
              <div className="flex h-6 w-6 items-center justify-center rounded-md bg-gradient-to-br from-iris/20 to-emerald/20">
                <Command className="h-3 w-3 text-iris" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[10px] font-medium text-ink-faint truncate">
                  Entity Observatory
                </div>
                <div className="text-[9px] text-ink-ghost">
                  v2.0.0 • Pro Plan
                </div>
              </div>
            </div>
          </div>
        )}
      </motion.aside>
    </TooltipProvider>
  )
}

// ============================================
// Mobile Header (slide-out menu)
// ============================================

export function MobileHeader() {
  const { sidebarMobileOpen, setSidebarMobileOpen } = useUIStore()
  const pathname = usePathname()

  // Close on route change
  React.useEffect(() => {
    setSidebarMobileOpen(false)
  }, [pathname, setSidebarMobileOpen])

  return (
    <>
      {/* Top bar */}
      <div className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-ink-ghost/15 bg-canvas/80 px-4 backdrop-blur-xl lg:hidden">
        <div className="flex items-center gap-3">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setSidebarMobileOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-canvas-subtle border border-ink-ghost/20 text-ink-muted hover:bg-canvas-muted hover:text-ink transition-all duration-200"
          >
            <Menu className="h-5 w-5" />
          </motion.button>
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="relative flex h-8 w-8 items-center justify-center">
              <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-emerald to-iris opacity-50 blur-sm" />
              <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-canvas border border-emerald/30">
                <Zap className="h-4 w-4 text-emerald" />
              </div>
            </div>
            <span className="font-display text-lg text-ink">Entity</span>
          </Link>
        </div>
        
        {/* Mobile notification bell */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-canvas-subtle border border-ink-ghost/20 text-ink-muted hover:bg-canvas-muted transition-all"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-rose" />
          </span>
        </motion.button>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {sidebarMobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarMobileOpen(false)}
              className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md lg:hidden"
            />
            <motion.div
              initial={{ x: "-100%", opacity: 0.5 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: "-100%", opacity: 0 }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="fixed inset-y-0 left-0 z-50 w-80 border-r border-ink-ghost/15 bg-gradient-to-b from-canvas-subtle to-canvas lg:hidden shadow-2xl shadow-black/50"
            >
              {/* Header */}
              <div className="flex h-14 items-center justify-between px-5 border-b border-ink-ghost/15">
                <Link href="/dashboard" className="flex items-center gap-2">
                  <div className="relative flex h-8 w-8 items-center justify-center">
                    <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-emerald to-iris opacity-50 blur-sm" />
                    <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-canvas border border-emerald/30">
                      <Zap className="h-4 w-4 text-emerald" />
                    </div>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-display text-lg text-ink leading-none">Entity</span>
                    <span className="text-[9px] text-iris font-medium tracking-wider uppercase">Observatory</span>
                  </div>
                </Link>
                <motion.button
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setSidebarMobileOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-faint hover:text-ink hover:bg-canvas-muted transition-all duration-200"
                >
                  <X className="h-4 w-4" />
                </motion.button>
              </div>

              {/* Search */}
              <div className="p-4">
                <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl bg-canvas-muted/50 border border-ink-ghost/20 text-sm text-ink-faint">
                  <Search className="h-4 w-4" />
                  <span className="flex-1 text-left">Quick search...</span>
                </button>
              </div>

              {/* Org Switcher */}
              <div className="px-4 pb-4">
                <OrgSwitcher collapsed={false} />
              </div>

              <Separator className="opacity-50" />

              {/* Navigation */}
              <nav className="space-y-1 p-3">
                {NAV_ITEMS.map((item, index) => {
                  const isActive =
                    pathname === item.href ||
                    (item.href !== "/dashboard" && pathname.startsWith(item.href))
                  return (
                    <motion.div
                      key={item.href}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Link
                        href={item.href}
                        className={cn(
                          "relative flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all",
                          isActive
                            ? "text-ink"
                            : "text-ink-muted hover:text-ink"
                        )}
                      >
                        {/* Background */}
                        {isActive && (
                          <motion.div
                            layoutId="mobileActiveNav"
                            className={cn(
                              "absolute inset-0 rounded-xl bg-gradient-to-r border border-ink-ghost/30",
                              item.gradient
                            )}
                          />
                        )}
                        
                        {/* Icon */}
                        <div className="relative z-10">
                          <item.icon
                            className={cn(
                              "h-5 w-5",
                              isActive 
                                ? "text-emerald drop-shadow-[0_0_8px_rgba(52,211,153,0.5)]" 
                                : "text-ink-faint"
                            )}
                          />
                        </div>
                        
                        {/* Label */}
                        <span className="relative z-10 flex-1">{item.label}</span>
                        
                        {/* Badge */}
                        {item.badge && (
                          <div className="relative z-10">
                            <NavBadge type={item.badgeType || "count"}>
                              {item.badge}
                            </NavBadge>
                          </div>
                        )}
                        
                        {/* Active indicator */}
                        {isActive && (
                          <div className="absolute right-2 top-1/2 -translate-y-1/2 h-6 w-1 rounded-full bg-emerald shadow-[0_0_12px_rgba(52,211,153,0.6)]" />
                        )}
                      </Link>
                    </motion.div>
                  )
                })}
              </nav>

              <Separator className="opacity-50 mx-3" />

              {/* Bottom nav - Settings */}
              <div className="p-3">
                {BOTTOM_ITEMS.map((item) => {
                  const isActive = pathname.startsWith(item.href)
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all",
                        isActive
                          ? "bg-canvas-muted text-ink"
                          : "text-ink-faint hover:text-ink-muted hover:bg-canvas-muted/50"
                      )}
                    >
                      <item.icon className="h-5 w-5" />
                      <span>{item.label}</span>
                    </Link>
                  )
                })}
              </div>

              {/* Footer */}
              <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-ink-ghost/15">
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-canvas-muted/30">
                  <div className="flex h-6 w-6 items-center justify-center rounded-md bg-gradient-to-br from-iris/20 to-emerald/20">
                    <Command className="h-3 w-3 text-iris" />
                  </div>
                  <div className="flex-1">
                    <div className="text-[10px] font-medium text-ink-faint">Entity Observatory</div>
                    <div className="text-[9px] text-ink-ghost">v2.0.0 • Pro Plan</div>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
