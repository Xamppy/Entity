"use client"

import React from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Globe,
  Search,
  Sparkles,
  Save,
  Check,
  Loader2,
  AlertTriangle,
} from "lucide-react"
import { cn } from "@/lib/utils"

// ============================================
// Audit Progress Stepper
// ============================================
// A vertical stepper that animates through each stage
// of an audit run: Crawl → Analyze → AI Insights → Save.
// Designed for the Observatory dark theme.

type StepId = "crawling" | "analyzing" | "generating" | "saving"

type StepStatus = "pending" | "active" | "completed" | "failed"

type AuditStep = {
  id: StepId
  label: string
  description: string
  icon: React.ComponentType<{ className?: string }>
}

const AUDIT_STEPS: AuditStep[] = [
  {
    id: "crawling",
    label: "Crawling",
    description: "Extracting page content, Schema.org, robots.txt, and performance metrics",
    icon: Globe,
  },
  {
    id: "analyzing",
    label: "Analyzing",
    description: "Calculating AI Readiness, LLM Readability, and E-E-A-T signals",
    icon: Search,
  },
  {
    id: "generating",
    label: "AI Insights",
    description: "Generating business insights with Gemini — identifying quick wins and priorities",
    icon: Sparkles,
  },
  {
    id: "saving",
    label: "Saving Results",
    description: "Persisting audit data and notifying your team",
    icon: Save,
  },
]

function getStepStatus(
  stepId: StepId,
  currentStep: StepId,
  failed?: boolean
): StepStatus {
  const stepOrder: StepId[] = ["crawling", "analyzing", "generating", "saving"]
  const currentIndex = stepOrder.indexOf(currentStep)
  const stepIndex = stepOrder.indexOf(stepId)

  if (failed && stepIndex === currentIndex) return "failed"
  if (stepIndex < currentIndex) return "completed"
  if (stepIndex === currentIndex) return "active"
  return "pending"
}

type AuditProgressStepperProps = {
  currentStep: StepId | "completed"
  failed?: boolean
  className?: string
}

export function AuditProgressStepper({
  currentStep,
  failed = false,
  className,
}: AuditProgressStepperProps) {
  const isFullyComplete = currentStep === "completed"

  return (
    <div className={cn("relative", className)}>
      {/* Header */}
      <div className="flex items-center gap-2.5 mb-6">
        <div className="relative flex h-8 w-8 items-center justify-center">
          {!isFullyComplete && !failed && (
            <motion.div
              className="absolute inset-0 rounded-lg bg-iris/20"
              animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0.2, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          )}
          <div
            className={cn(
              "relative flex h-8 w-8 items-center justify-center rounded-lg border",
              isFullyComplete
                ? "bg-emerald-glow border-emerald/20"
                : failed
                  ? "bg-rose-glow border-rose/20"
                  : "bg-iris-glow border-iris/20"
            )}
          >
            {isFullyComplete ? (
              <Check className="h-4 w-4 text-emerald" />
            ) : failed ? (
              <AlertTriangle className="h-4 w-4 text-rose" />
            ) : (
              <Loader2 className="h-4 w-4 text-iris animate-spin" />
            )}
          </div>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-ink">
            {isFullyComplete
              ? "Audit Complete"
              : failed
                ? "Audit Failed"
                : "Audit in Progress"}
          </h3>
          <p className="text-xs text-ink-faint">
            {isFullyComplete
              ? "All steps completed successfully"
              : failed
                ? "An error occurred during processing"
                : "Processing your site — this takes about 30-60 seconds"}
          </p>
        </div>
      </div>

      {/* Steps */}
      <div className="space-y-0">
        {AUDIT_STEPS.map((step, index) => {
          const status = isFullyComplete
            ? "completed"
            : getStepStatus(step.id, currentStep as StepId, failed)
          const isLast = index === AUDIT_STEPS.length - 1
          const StepIcon = step.icon

          return (
            <div key={step.id} className="relative flex gap-4">
              {/* Vertical line connector */}
              {!isLast && (
                <div className="absolute left-[17px] top-[38px] bottom-0 w-px">
                  <motion.div
                    className={cn(
                      "h-full w-full",
                      status === "completed"
                        ? "bg-emerald/40"
                        : "bg-ink-ghost/30"
                    )}
                    initial={false}
                    animate={{
                      opacity: status === "completed" ? 1 : 0.5,
                    }}
                    transition={{ duration: 0.4 }}
                  />
                </div>
              )}

              {/* Step indicator */}
              <div className="relative shrink-0">
                <motion.div
                  className={cn(
                    "flex h-[35px] w-[35px] items-center justify-center rounded-xl border-2 transition-colors duration-300",
                    status === "completed" &&
                      "bg-emerald/10 border-emerald/40",
                    status === "active" &&
                      "bg-iris/10 border-iris/40",
                    status === "failed" &&
                      "bg-rose/10 border-rose/40",
                    status === "pending" &&
                      "bg-canvas-muted border-ink-ghost/30"
                  )}
                  initial={false}
                  animate={{
                    scale: status === "active" ? 1.05 : 1,
                  }}
                  transition={{ duration: 0.3 }}
                >
                  <AnimatePresence mode="wait">
                    {status === "completed" ? (
                      <motion.div
                        key="check"
                        initial={{ scale: 0, rotate: -90 }}
                        animate={{ scale: 1, rotate: 0 }}
                        exit={{ scale: 0 }}
                        transition={{ type: "spring", stiffness: 300, damping: 20 }}
                      >
                        <Check className="h-4 w-4 text-emerald" />
                      </motion.div>
                    ) : status === "active" ? (
                      <motion.div
                        key="loader"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                      >
                        <Loader2 className="h-4 w-4 text-iris animate-spin" />
                      </motion.div>
                    ) : status === "failed" ? (
                      <motion.div
                        key="failed"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                      >
                        <AlertTriangle className="h-3.5 w-3.5 text-rose" />
                      </motion.div>
                    ) : (
                      <StepIcon
                        className={cn(
                          "h-3.5 w-3.5",
                          status === "pending" ? "text-ink-faint" : "text-ink-muted"
                        )}
                      />
                    )}
                  </AnimatePresence>
                </motion.div>

                {/* Active glow ring */}
                {status === "active" && (
                  <motion.div
                    className="absolute -inset-1.5 rounded-2xl border border-iris/20"
                    animate={{ opacity: [0.3, 0.6, 0.3] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                )}
              </div>

              {/* Step content */}
              <div className={cn("pb-6 flex-1 min-w-0", isLast && "pb-0")}>
                <motion.div
                  initial={false}
                  animate={{
                    opacity: status === "pending" ? 0.5 : 1,
                  }}
                  transition={{ duration: 0.3 }}
                >
                  <p
                    className={cn(
                      "text-sm font-medium leading-tight mt-1.5",
                      status === "completed" && "text-emerald",
                      status === "active" && "text-iris",
                      status === "failed" && "text-rose",
                      status === "pending" && "text-ink-faint"
                    )}
                  >
                    {step.label}
                  </p>
                  <p className="text-xs text-ink-faint mt-1 leading-relaxed">
                    {step.description}
                  </p>
                </motion.div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
