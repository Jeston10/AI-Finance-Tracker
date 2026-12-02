import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

type StatTone = "default" | "primary" | "destructive"

interface StatCardProps {
  icon?: LucideIcon
  label: string
  value: ReactNode
  /** Small footnote under the value (e.g. "All categories"). */
  hint?: string
  tone?: StatTone
  className?: string
}

const toneChip: Record<StatTone, string> = {
  default: "bg-muted text-muted-foreground",
  primary: "bg-primary/10 text-primary",
  destructive: "bg-destructive/10 text-destructive",
}

/**
 * Shared metric tile. Replaces the bespoke summary-card implementations in
 * analytics, ai-insights and about. A flat surface (no card-inside-card).
 */
export function StatCard({ icon: Icon, label, value, hint, tone = "default", className }: StatCardProps) {
  return (
    <div
      className={cn(
        "group rounded-xl border bg-card p-5 transition-colors hover:border-primary/30",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
        {Icon ? (
          <span className={cn("flex h-9 w-9 items-center justify-center rounded-lg", toneChip[tone])}>
            <Icon className="h-4 w-4" />
          </span>
        ) : null}
      </div>
      <p className="mt-3 text-2xl font-bold tracking-tight text-foreground">{value}</p>
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  )
}
