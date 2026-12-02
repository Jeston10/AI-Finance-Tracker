import type { ReactNode } from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import "./globals.css"
import { cn } from "@/lib/utils"
import { AppProvider } from "@/lib/contexts/app-context"
import { AppShell } from "@/components/app-shell"
import { ScrollProgress } from "@/components/shared/scroll-progress"
import { Toaster } from "sonner"

export const metadata: Metadata = {
  title: "Finance Tracker — AI-powered personal finance",
  description:
    "Track spending, forecast budgets, and unlock AI insights into your money with a fast, focused finance workspace.",
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={cn("min-h-screen bg-background font-sans antialiased", GeistSans.variable, GeistMono.variable)}
    >
      <body>
        <ScrollProgress />
        <AppProvider>
          <AppShell>{children}</AppShell>
          <Toaster />
        </AppProvider>
      </body>
    </html>
  )
}
