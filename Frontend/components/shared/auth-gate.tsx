"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { Lock } from "lucide-react"
import { useApp } from "@/lib/contexts/app-context"
import { Button } from "@/components/ui/button"
import { LoadingState } from "./loading-state"

interface AuthGateProps {
  children: ReactNode
  /** Shown in the sign-in prompt, tailored per page. */
  title?: string
  description?: string
  loadingMessage?: string
}

/**
 * Wraps authenticated pages: renders a spinner while auth resolves, a sign-in
 * prompt when logged out, otherwise the page. Replaces the paired
 * `if (isLoading) … / if (!isAuthenticated) …` returns duplicated across
 * analytics, transactions, ai-insights and news.
 */
export function AuthGate({
  children,
  title = "Sign in required",
  description = "Please log in to view this page.",
  loadingMessage = "Loading your data…",
}: AuthGateProps) {
  const { isAuthenticated, isLoading } = useApp()

  if (isLoading) {
    return <LoadingState fullscreen message={loadingMessage} />
  }

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="flex max-w-md flex-col items-center rounded-2xl border bg-card px-8 py-12 text-center">
          <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">{title}</h1>
          <p className="mt-2 text-muted-foreground">{description}</p>
          <div className="mt-6 flex gap-3">
            <Button asChild>
              <Link href="/login">Log in</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/signup">Sign up</Link>
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
