import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "border-ink-ghost/30 bg-canvas-muted text-ink-muted",
        success: "border-emerald/20 bg-emerald-glow text-emerald",
        warning: "border-amber/20 bg-amber-glow text-amber",
        danger: "border-rose/20 bg-rose-glow text-rose",
        ai: "border-iris/20 bg-iris-glow text-iris",
        outline: "border-ink-ghost/40 text-ink-muted",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

type BadgeProps = React.HTMLAttributes<HTMLDivElement> &
  VariantProps<typeof badgeVariants>

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
