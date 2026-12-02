import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface PageHeaderProps {
  icon?: LucideIcon
  title: string
  subtitle?: string
  /** Editorial eyebrow label shown above the title. */
  eyebrow?: string
  align?: "left" | "center"
  actions?: ReactNode
  className?: string
}

/**
 * Shared page header. Replaces the icon-tile + title + subtitle block that was
 * duplicated across analytics, transactions, ai-insights and news.
 */
export function PageHeader({
  icon: Icon,
  title,
  subtitle,
  eyebrow,
  align = "left",
  actions,
  className,
}: PageHeaderProps) {
  const centered = align === "center"

  return (
    <div
      className={cn(
        "mb-10 flex gap-4",
        centered ? "flex-col items-center text-center" : "items-start justify-between",
        className,
      )}
    >
      <div className={cn("flex gap-4", centered ? "flex-col items-center" : "items-center")}>
        {Icon ? (
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <Icon className="h-6 w-6" strokeWidth={2} />
          </div>
        ) : null}
        <div>
          {eyebrow ? (
            <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-primary">{eyebrow}</p>
          ) : null}
          <h1 className="text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {title}
          </h1>
          {subtitle ? (
            <p className={cn("mt-2 max-w-2xl text-muted-foreground", centered && "mx-auto")}>{subtitle}</p>
          ) : null}
        </div>
      </div>
      {actions && !centered ? <div className="flex items-center gap-2">{actions}</div> : null}
    </div>
  )
}
