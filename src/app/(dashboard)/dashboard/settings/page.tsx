"use client"

import React from "react"
import { motion } from "framer-motion"
import {
  Settings,
  User,
  Building2,
  Bell,
  CreditCard,
  Globe,
  Key,
  Shield,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"

// ============================================
// Settings Page — /dashboard/settings
// ============================================

const SETTINGS_SECTIONS = [
  {
    id: "profile",
    label: "Profile",
    icon: User,
    description: "Manage your personal information",
  },
  {
    id: "organization",
    label: "Organization",
    icon: Building2,
    description: "Team settings and member management",
  },
  {
    id: "notifications",
    label: "Notifications",
    icon: Bell,
    description: "Email digests and audit alerts",
  },
  {
    id: "billing",
    label: "Billing & Plan",
    icon: CreditCard,
    description: "Manage subscription and payment",
  },
  {
    id: "api",
    label: "API Keys",
    icon: Key,
    description: "Manage API access tokens",
  },
] as const

export default function SettingsPage() {
  const [activeSection, setActiveSection] = React.useState("profile")

  return (
    <div className="noise-overlay min-h-screen">
      <div className="relative z-10 px-4 py-6 sm:px-6 lg:px-10 lg:py-8 max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <h1 className="text-2xl font-display text-ink tracking-tight">
            Settings
          </h1>
          <p className="text-sm text-ink-faint mt-1">
            Manage your account and organization preferences
          </p>
        </motion.div>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar Nav */}
          <motion.nav
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1, duration: 0.4 }}
            className="lg:w-56 shrink-0"
          >
            <div className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0">
              {SETTINGS_SECTIONS.map((section) => (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={cn(
                    "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-all whitespace-nowrap",
                    activeSection === section.id
                      ? "bg-canvas-muted text-ink border border-ink-ghost/30"
                      : "text-ink-muted hover:text-ink hover:bg-canvas-muted/50 border border-transparent"
                  )}
                >
                  <section.icon
                    className={cn(
                      "h-4 w-4 shrink-0",
                      activeSection === section.id
                        ? "text-emerald"
                        : "text-ink-faint"
                    )}
                  />
                  <span>{section.label}</span>
                </button>
              ))}
            </div>
          </motion.nav>

          {/* Content */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.5 }}
            className="flex-1 min-w-0"
          >
            {activeSection === "profile" && <ProfileSection />}
            {activeSection === "organization" && <OrganizationSection />}
            {activeSection === "notifications" && <NotificationsSection />}
            {activeSection === "billing" && <BillingSection />}
            {activeSection === "api" && <ApiSection />}
          </motion.div>
        </div>
      </div>
    </div>
  )
}

// ============================================
// Section Components (placeholder content)
// ============================================

function ProfileSection() {
  return (
    <div className="space-y-6">
      <div className="metric-card space-y-4">
        <h2 className="text-base font-semibold text-ink">Profile Information</h2>
        <Separator />
        <div className="grid gap-4">
          <SettingsField label="Name" value="Developer" />
          <SettingsField label="Email" value="dev@entity.app" />
          <SettingsField label="Role" value="Owner" />
        </div>
        <div className="pt-2">
          <Button variant="primary" size="sm">
            Save Changes
          </Button>
        </div>
      </div>
    </div>
  )
}

function OrganizationSection() {
  return (
    <div className="space-y-6">
      <div className="metric-card space-y-4">
        <h2 className="text-base font-semibold text-ink">Organization</h2>
        <Separator />
        <div className="grid gap-4">
          <SettingsField label="Organization Name" value="My Organization" />
          <SettingsField label="Slug" value="my-org" />
          <SettingsField label="Plan" value="Free" />
          <SettingsField label="Members" value="1" />
        </div>
      </div>
    </div>
  )
}

function NotificationsSection() {
  return (
    <div className="space-y-6">
      <div className="metric-card space-y-4">
        <h2 className="text-base font-semibold text-ink">Notification Preferences</h2>
        <Separator />
        <div className="space-y-4">
          <ToggleField
            label="Audit Complete"
            description="Receive email when an audit finishes"
            defaultChecked
          />
          <ToggleField
            label="Weekly Digest"
            description="Summary of all site scores and insights"
            defaultChecked
          />
          <ToggleField
            label="Critical Alerts"
            description="Immediate notification for critical findings"
            defaultChecked
          />
          <ToggleField
            label="Score Drops"
            description="Alert when a site score drops significantly"
          />
        </div>
      </div>
    </div>
  )
}

function BillingSection() {
  return (
    <div className="space-y-6">
      <div className="metric-card space-y-4">
        <h2 className="text-base font-semibold text-ink">Current Plan</h2>
        <Separator />
        <div className="flex items-center justify-between">
          <div>
            <p className="text-lg font-display text-ink">Free</p>
            <p className="text-sm text-ink-faint mt-1">
              3 sites &middot; 10 audits/month &middot; Basic insights
            </p>
          </div>
          <Button variant="primary" size="sm">
            Upgrade to Pro
          </Button>
        </div>
      </div>

      <div className="metric-card space-y-4">
        <h2 className="text-base font-semibold text-ink">Usage</h2>
        <Separator />
        <div className="grid grid-cols-3 gap-4">
          <div>
            <p className="text-[11px] text-ink-faint uppercase tracking-wider">Sites</p>
            <p className="text-lg font-display text-ink mt-1">3 / 3</p>
          </div>
          <div>
            <p className="text-[11px] text-ink-faint uppercase tracking-wider">Audits</p>
            <p className="text-lg font-display text-ink mt-1">7 / 10</p>
          </div>
          <div>
            <p className="text-[11px] text-ink-faint uppercase tracking-wider">AI Credits</p>
            <p className="text-lg font-display text-ink mt-1">42 / 50</p>
          </div>
        </div>
      </div>
    </div>
  )
}

function ApiSection() {
  return (
    <div className="space-y-6">
      <div className="metric-card space-y-4">
        <h2 className="text-base font-semibold text-ink">API Keys</h2>
        <Separator />
        <p className="text-sm text-ink-muted">
          API access is available on the Pro plan and above. Upgrade to get programmatic access to audits and insights.
        </p>
        <Button variant="ghost" size="sm">
          <Key className="h-3.5 w-3.5" />
          Upgrade to access API
        </Button>
      </div>
    </div>
  )
}

// ============================================
// Helpers
// ============================================

function SettingsField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <label className="text-[11px] text-ink-faint uppercase tracking-wider block mb-1.5">
        {label}
      </label>
      <div className="px-3 py-2 rounded-xl bg-canvas-muted border border-ink-ghost/20 text-sm text-ink">
        {value}
      </div>
    </div>
  )
}

function ToggleField({
  label,
  description,
  defaultChecked = false,
}: {
  label: string
  description: string
  defaultChecked?: boolean
}) {
  const [checked, setChecked] = React.useState(defaultChecked)

  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="text-sm font-medium text-ink">{label}</p>
        <p className="text-xs text-ink-faint">{description}</p>
      </div>
      <button
        role="switch"
        aria-checked={checked}
        onClick={() => setChecked(!checked)}
        className={cn(
          "relative h-6 w-11 rounded-full shrink-0 transition-colors duration-200",
          checked ? "bg-emerald" : "bg-canvas-muted border border-ink-ghost/30"
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-ink shadow transition-transform duration-200",
            checked && "translate-x-5"
          )}
        />
      </button>
    </div>
  )
}
