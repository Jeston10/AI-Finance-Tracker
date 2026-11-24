"use client"

import type { ReactNode } from "react"
import { useApp } from "@/lib/contexts/app-context"
import { HoverSidebar } from "@/components/hover-sidebar"
import { SiteFooter } from "@/components/site-footer"

/**
 * Client shell extracted from the root layout so `app/layout.tsx` can stay a
 * Server Component (enables metadata + route `loading.tsx` streaming). Shows
 * the sidebar and footer only once the user is authenticated.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useApp()

  return (
    <div className="relative flex min-h-screen flex-col">
      {isAuthenticated ? <HoverSidebar /> : null}
      <div className="flex-1">{children}</div>
      {isAuthenticated ? <SiteFooter /> : null}
    </div>
  )
}
