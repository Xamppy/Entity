import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris/50 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 cursor-pointer active:scale-[0.98]",
  {
    variants: {
      variant: {
        // Default - Clean dark button
        default:
          "bg-ink text-canvas hover:bg-ink/90 shadow-sm hover:shadow-md",
        
        // Primary - Emerald with glow effect
        primary:
          "relative bg-gradient-to-r from-emerald to-emerald/90 text-canvas-DEFAULT font-semibold shadow-lg shadow-emerald/25 hover:shadow-emerald/40 hover:shadow-xl before:absolute before:inset-0 before:rounded-xl before:bg-gradient-to-r before:from-emerald before:to-emerald/80 before:opacity-0 hover:before:opacity-100 before:transition-opacity overflow-hidden",
        
        // Secondary - Iris/purple accent
        secondary:
          "relative bg-gradient-to-r from-iris to-iris/90 text-canvas-DEFAULT font-semibold shadow-lg shadow-iris/25 hover:shadow-iris/40 hover:shadow-xl before:absolute before:inset-0 before:rounded-xl before:bg-gradient-to-r before:from-iris before:to-iris/80 before:opacity-0 hover:before:opacity-100 before:transition-opacity overflow-hidden",
        
        // Destructive - Rose with border
        destructive:
          "bg-rose/10 text-rose border border-rose/30 hover:bg-rose/20 hover:border-rose/50 shadow-sm hover:shadow-rose/10",
        
        // Outline - Ghost border with hover fill
        outline:
          "border border-ink-ghost/40 bg-transparent hover:bg-canvas-muted hover:border-ink-ghost/70 text-ink-muted hover:text-ink backdrop-blur-sm",
        
        // Ghost - Minimal hover effect
        ghost:
          "hover:bg-canvas-muted/80 text-ink-muted hover:text-ink",
        
        // Link - Underline style
        link:
          "text-iris underline-offset-4 hover:underline hover:text-iris/80",
        
        // Glass - Glassmorphism effect
        glass:
          "bg-canvas-subtle/60 backdrop-blur-xl border border-ink-ghost/30 text-ink hover:bg-canvas-muted/60 hover:border-ink-ghost/50 shadow-lg shadow-black/10",
        
        // Gradient Mesh - Animated border
        mesh:
          "relative bg-canvas-subtle text-ink border-0 before:absolute before:inset-0 before:rounded-xl before:p-[1px] before:bg-gradient-to-r before:from-iris before:via-emerald before:to-amber before:bg-[length:200%_100%] before:animate-mesh-shift before:-z-10 hover:bg-canvas-muted",
        
        // Glow - Pulse effect
        glow:
          "relative bg-emerald text-canvas-DEFAULT font-semibold animate-pulse-glow shadow-[0_0_20px_rgba(52,211,153,0.4)] hover:shadow-[0_0_30px_rgba(52,211,153,0.6)]",
        
        // Premium - Gold/amber accent
        premium:
          "relative bg-gradient-to-r from-amber via-amber/90 to-amber text-canvas-DEFAULT font-semibold shadow-lg shadow-amber/25 hover:shadow-amber/40",
        
        // AI - Special variant for AI actions
        ai:
          "relative bg-gradient-to-r from-iris via-rose/80 to-iris text-canvas-DEFAULT font-semibold shadow-lg shadow-iris/30 hover:shadow-iris/50 bg-[length:200%_100%] animate-mesh-shift",
      },
      size: {
        default: "h-10 px-5 py-2",
        xs: "h-7 rounded-lg px-2.5 text-xs",
        sm: "h-8 rounded-lg px-3 text-xs",
        lg: "h-12 rounded-xl px-8 text-base",
        xl: "h-14 rounded-2xl px-10 text-lg font-semibold",
        icon: "h-10 w-10",
        "icon-sm": "h-8 w-8 rounded-lg",
        "icon-xs": "h-6 w-6 rounded-md",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
    loading?: boolean
  }

// Loading spinner component
const LoadingSpinner = () => (
  <svg 
    className="animate-spin h-4 w-4" 
    xmlns="http://www.w3.org/2000/svg" 
    fill="none" 
    viewBox="0 0 24 24"
  >
    <circle 
      className="opacity-25" 
      cx="12" 
      cy="12" 
      r="10" 
      stroke="currentColor" 
      strokeWidth="4"
    />
    <path 
      className="opacity-75" 
      fill="currentColor" 
      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
    />
  </svg>
)

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, loading = false, children, disabled, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        disabled={disabled || loading}
        {...props}
      >
        {loading && <LoadingSpinner />}
        {loading ? <span className="opacity-70">{children}</span> : children}
      </Comp>
    )
  }
)
Button.displayName = "Button"

// Icon Button - specialized for icon-only buttons with tooltip-ready styling
const IconButton = React.forwardRef<
  HTMLButtonElement,
  Omit<ButtonProps, 'size'> & { size?: 'xs' | 'sm' | 'default' }
>(({ className, size = 'default', ...props }, ref) => {
  const sizeMap = {
    xs: 'icon-xs',
    sm: 'icon-sm',
    default: 'icon',
  } as const
  
  return (
    <Button
      ref={ref}
      size={sizeMap[size]}
      className={cn("p-0", className)}
      {...props}
    />
  )
})
IconButton.displayName = "IconButton"

export { Button, IconButton, buttonVariants }
export type { ButtonProps }
