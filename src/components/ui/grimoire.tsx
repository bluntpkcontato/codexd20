import * as React from "react"
import { cn } from "@/lib/utils"
import { Loader2, AlertCircle, CheckCircle2, AlertTriangle, Info } from "lucide-react"

// ==========================================
// 1. GrimoireCard
// ==========================================
export interface GrimoireCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "elevated" | "interactive" | "illustrated" | "parchment"
  hasImage?: boolean
}

export const GrimoireCard = React.forwardRef<HTMLDivElement, GrimoireCardProps>(
  ({ className, variant = "default", ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "relative rounded-xl border transition-all duration-200 focus-within:ring-2 focus-within:ring-primary/50 outline-none",
          // default: sólido escuro
          variant === "default" && "bg-surface border-border text-foreground shadow-sm",
          // elevated: maior destaque
          variant === "elevated" && "bg-surface-elevated border-border-strong text-foreground shadow-md",
          // interactive: hover, focus e clique
          variant === "interactive" && 
            "bg-surface border-border text-foreground hover:bg-surface-interactive hover:border-primary/40 active:translate-y-px cursor-pointer shadow-sm focus:outline-none focus:ring-2 focus:ring-primary/50",
          // illustrated: suporte a imagem de fundo / destaque visual
          variant === "illustrated" && "bg-gradient-to-br from-surface to-background border-border shadow-md overflow-hidden",
          // parchment: narrativo (pergaminho)
          variant === "parchment" && "bg-[#f4efe1] border-[#c9a84c]/30 text-[#2b2214] font-serif shadow-sm",
          className
        )}
        {...props}
      />
    )
  }
)
GrimoireCard.displayName = "GrimoireCard"


// ==========================================
// 2. GrimoireButton
// ==========================================
export interface GrimoireButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "destructive"
  size?: "sm" | "md" | "lg"
  isLoading?: boolean
}

export const GrimoireButton = React.forwardRef<HTMLButtonElement, GrimoireButtonProps>(
  ({ className, variant = "primary", size = "md", isLoading, disabled, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(
          "inline-flex items-center justify-center font-heading tracking-wide rounded-lg font-bold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer",
          // Sizes
          size === "sm" && "text-xs px-3 py-1.5 h-8 gap-1.5",
          size === "md" && "text-sm px-5 py-2.5 h-10 gap-2",
          size === "lg" && "text-base px-7 py-3 h-12 gap-2.5",
          // Variants
          variant === "primary" && "bg-gradient-to-r from-[#9c8033] via-[#c9a84c] to-[#e8c86a] text-background hover:brightness-110 active:translate-y-px shadow-[0_4px_15px_rgba(201,168,76,0.2)]",
          variant === "secondary" && "bg-surface-elevated border border-border text-foreground hover:bg-surface-interactive active:translate-y-px",
          variant === "outline" && "bg-transparent border border-primary/40 text-primary hover:bg-primary/5 active:translate-y-px",
          variant === "ghost" && "bg-transparent text-foreground hover:bg-surface-interactive",
          variant === "destructive" && "bg-danger/10 border border-danger/30 text-danger hover:bg-danger/20",
          className
        )}
        {...props}
      >
        {isLoading && <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
        {children}
      </button>
    )
  }
)
GrimoireButton.displayName = "GrimoireButton"


// ==========================================
// 3. GrimoireSection
// ==========================================
export interface GrimoireSectionProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string
  subtitle?: string
  headerAction?: React.ReactNode
}

export const GrimoireSection = React.forwardRef<HTMLDivElement, GrimoireSectionProps>(
  ({ className, title, subtitle, headerAction, children, ...props }, ref) => {
    return (
      <section ref={ref} className={cn("space-y-4", className)} {...props}>
        {(title || subtitle || headerAction) && (
          <div className="flex items-center justify-between flex-wrap gap-4 pb-2 border-b border-border/60">
            <div className="space-y-1">
              {title && <h2 className="text-xl font-heading font-bold text-primary uppercase tracking-wider">{title}</h2>}
              {subtitle && <p className="text-xs text-text-secondary font-serif leading-relaxed">{subtitle}</p>}
            </div>
            {headerAction && <div className="shrink-0">{headerAction}</div>}
          </div>
        )}
        <div className="pt-2">{children}</div>
      </section>
    )
  }
)
GrimoireSection.displayName = "GrimoireSection"


// ==========================================
// 4. ParchmentPanel
// ==========================================
export interface ParchmentPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string
  quote?: string
}

export const ParchmentPanel = React.forwardRef<HTMLDivElement, ParchmentPanelProps>(
  ({ className, title, quote, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "bg-[#f4efe1] border border-[#c9a84c]/20 rounded-xl p-5 md:p-6 text-[#2b2214] font-serif shadow-[inset_0_0_40px_rgba(43,34,20,0.06),var(--shadow-sm)] space-y-4",
          className
        )}
        {...props}
      >
        {title && (
          <h3 className="font-heading font-black text-lg text-[#2b2214] uppercase tracking-wide border-b border-[#2b2214]/10 pb-2">
            {title}
          </h3>
        )}
        {quote && (
          <div className="pl-4 border-l-2 border-[#c9a84c] italic text-sm text-[#443827]/95 leading-relaxed py-1">
            &ldquo;{quote}&rdquo;
          </div>
        )}
        <div className="text-sm leading-relaxed space-y-3">{children}</div>
      </div>
    )
  }
)
ParchmentPanel.displayName = "ParchmentPanel"


// ==========================================
// 5. ActionBadge
// ==========================================
export interface ActionBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "gold" | "emerald" | "danger" | "purple"
  size?: "sm" | "md"
}

export const ActionBadge = React.forwardRef<HTMLSpanElement, ActionBadgeProps>(
  ({ className, variant = "default", size = "sm", children, ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={cn(
          "inline-flex items-center gap-1.5 rounded border font-sans font-bold tracking-wide select-none shrink-0",
          size === "sm" && "text-[10px] px-2 py-0.5",
          size === "md" && "text-xs px-3 py-1",
          // Variants
          variant === "default" && "bg-background-subtle border-border text-foreground",
          variant === "gold" && "bg-primary/10 border-primary/30 text-primary",
          variant === "emerald" && "bg-accent-subtle border-accent/30 text-accent",
          variant === "purple" && "bg-[#1a1025]/50 border-purple-500/20 text-purple-300",
          variant === "danger" && "bg-danger/10 border-danger/20 text-danger",
          className
        )}
        {...props}
      >
        {children}
      </span>
    )
  }
)
ActionBadge.displayName = "ActionBadge"


// ==========================================
// 6. EmptyState
// ==========================================
export interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string
  description?: string
  icon?: React.ReactNode
  action?: React.ReactNode
}

export const EmptyState = React.forwardRef<HTMLDivElement, EmptyStateProps>(
  ({ className, title, description, icon, action, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "border border-dashed border-border bg-surface/30 rounded-2xl p-8 md:p-12 text-center flex flex-col items-center justify-center space-y-4 max-w-lg mx-auto",
          className
        )}
        {...props}
      >
        {icon && (
          <div className="w-14 h-14 rounded-full bg-background-subtle border border-border flex items-center justify-center text-text-secondary/70">
            {icon}
          </div>
        )}
        <div className="space-y-1">
          <h3 className="font-heading text-lg font-bold text-foreground uppercase tracking-wide">{title}</h3>
          {description && <p className="text-xs text-text-secondary font-serif leading-relaxed">{description}</p>}
        </div>
        {action && <div className="pt-2">{action}</div>}
      </div>
    )
  }
)
EmptyState.displayName = "EmptyState"


// ==========================================
// 7. LoadingSkeleton
// ==========================================
export interface LoadingSkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "card" | "line" | "circle"
  count?: number
}

export const LoadingSkeleton = React.forwardRef<HTMLDivElement, LoadingSkeletonProps>(
  ({ className, variant = "card", count = 1, ...props }, ref) => {
    const items = Array.from({ length: count })
    return (
      <div ref={ref} className={cn("space-y-3 w-full", className)} {...props}>
        {items.map((_, idx) => (
          <div
            key={idx}
            className={cn(
              "skeleton",
              variant === "card" && "h-32 rounded-xl border border-border/20",
              variant === "line" && "h-4 w-full rounded",
              variant === "circle" && "h-12 w-12 rounded-full"
            )}
          />
        ))}
      </div>
    )
  }
)
LoadingSkeleton.displayName = "LoadingSkeleton"


// ==========================================
// 8. StatusMessage
// ==========================================
export interface StatusMessageProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "success" | "error" | "warning" | "info"
  message: string
}

export const StatusMessage = React.forwardRef<HTMLDivElement, StatusMessageProps>(
  ({ className, variant = "info", message, ...props }, ref) => {
    return (
      <div
        ref={ref}
        role="alert"
        aria-live="polite"
        className={cn(
          "flex items-start gap-3 p-4 rounded-lg border text-sm leading-relaxed",
          variant === "info" && "bg-background-subtle border-border text-foreground",
          variant === "success" && "bg-accent-subtle border-accent/25 text-[#a7e8d5]",
          variant === "warning" && "bg-[#f59e0b]/5 border-[#f59e0b]/20 text-[#f59e0b]",
          variant === "error" && "bg-danger/5 border-danger/20 text-danger",
          className
        )}
        {...props}
      >
        <span className="mt-0.5 shrink-0">
          {variant === "info" && <Info className="w-4 h-4 text-primary" />}
          {variant === "success" && <CheckCircle2 className="w-4 h-4 text-accent" />}
          {variant === "warning" && <AlertTriangle className="w-4 h-4 text-[#f59e0b]" />}
          {variant === "error" && <AlertCircle className="w-4 h-4 text-danger" />}
        </span>
        <span className="font-sans font-medium">{message}</span>
      </div>
    )
  }
)
StatusMessage.displayName = "StatusMessage"
