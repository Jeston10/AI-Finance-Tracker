import { cn } from "@/lib/utils"

interface LoadingStateProps {
  message?: string
  fullscreen?: boolean
  className?: string
}

/** Single source of truth for the app's loading spinner (was copied 6+ times). */
export function LoadingState({ message = "Loading…", fullscreen = false, className }: LoadingStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-4 py-16",
        fullscreen && "min-h-[60vh]",
        className,
      )}
      role="status"
      aria-live="polite"
    >
      <div className="h-9 w-9 animate-spin rounded-full border-2 border-muted border-t-primary" />
      {message ? <p className="text-sm text-muted-foreground">{message}</p> : null}
    </div>
  )
}
