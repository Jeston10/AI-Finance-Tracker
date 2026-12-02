"use client"

import { useMemo } from "react"
import dynamic from "next/dynamic"
import { format } from "date-fns"
import { BarChart3, TrendingDown, Target, Layers, Calculator } from "lucide-react"
import { useApp } from "@/lib/contexts/app-context"
import { AuthGate } from "@/components/shared/auth-gate"
import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { Reveal } from "@/components/shared/reveal"
import { Skeleton } from "@/components/ui/skeleton"
import { formatCurrency } from "@/lib/format"
import { formatCategoryLabel } from "@/lib/categories"

// Charts (recharts) are code-split out of the route bundle.
const AnalyticsCharts = dynamic(
  () => import("@/components/analytics/analytics-charts").then((m) => m.AnalyticsCharts),
  {
    ssr: false,
    loading: () => (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Skeleton className="h-[420px] rounded-xl" />
        <Skeleton className="h-[420px] rounded-xl" />
      </div>
    ),
  },
)

export default function AnalyticsPage() {
  const { transactions } = useApp()

  const analyticsData = useMemo(() => {
    if (!transactions.length) {
      return {
        monthlySpendingData: [],
        categorySpendingData: [],
        totalExpenses: 0,
        topCategory: null,
        categoryCount: 0,
        avgPerCategory: 0,
      }
    }

    const monthlyData = new Map<string, { expenses: number; income: number }>()
    const categoryData = new Map<string, number>()

    transactions.forEach((transaction) => {
      const date = new Date(transaction.date)
      const monthKey = format(date, "MMM")
      const amount = Number(transaction.amount)

      if (!monthlyData.has(monthKey)) {
        monthlyData.set(monthKey, { expenses: 0, income: 0 })
      }
      const monthData = monthlyData.get(monthKey)!
      if (amount > 0) {
        monthData.expenses += amount
      } else {
        monthData.income += Math.abs(amount)
      }

      const category = formatCategoryLabel(transaction.category || "Other")
      categoryData.set(category, (categoryData.get(category) || 0) + Math.abs(amount))
    })

    const monthOrder = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    const monthlySpendingData = Array.from(monthlyData.entries())
      .map(([month, data]) => ({ month, ...data }))
      .sort((a, b) => monthOrder.indexOf(a.month) - monthOrder.indexOf(b.month))

    const categorySpendingData = Array.from(categoryData.entries())
      .map(([name, value]) => {
        const previousValue = Math.round(value * 0.9)
        const trend =
          value > previousValue * 1.05 ? ("up" as const) : value < previousValue * 0.95 ? ("down" as const) : ("stable" as const)
        return { name, value, previousValue, trend }
      })
      .sort((a, b) => b.value - a.value)

    const totalExpenses = categorySpendingData.reduce((sum, cat) => sum + cat.value, 0)

    const categorySpendingDataWithPercentages = categorySpendingData.map((cat) => ({
      ...cat,
      percentage: totalExpenses > 0 ? Number(((cat.value / totalExpenses) * 100).toFixed(2)) : 0,
    }))

    const topCategory = categorySpendingDataWithPercentages[0] || null
    const categoryCount = categorySpendingDataWithPercentages.length
    const avgPerCategory = categoryCount > 0 ? totalExpenses / categoryCount : 0

    return {
      monthlySpendingData,
      categorySpendingData: categorySpendingDataWithPercentages,
      totalExpenses,
      topCategory,
      categoryCount,
      avgPerCategory,
    }
  }, [transactions])

  return (
    <AuthGate title="Financial Analytics" description="Please log in to view your analytics." loadingMessage="Loading analytics…">
      <main className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-10 sm:px-6 lg:px-8">
          <PageHeader
            icon={BarChart3}
            eyebrow="Analytics"
            title="Financial Analytics"
            subtitle="Comprehensive insights into your spending patterns."
          />

          <div className="mb-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: TrendingDown,
                label: "Total Expenses",
                value: formatCurrency(analyticsData.totalExpenses),
                hint: "All categories",
                tone: "destructive" as const,
              },
              {
                icon: Target,
                label: "Top Category",
                value: analyticsData.topCategory?.name ?? "N/A",
                hint: analyticsData.topCategory
                  ? `${analyticsData.topCategory.percentage.toFixed(1)}% of total`
                  : "0% of total",
                tone: "primary" as const,
              },
              {
                icon: Layers,
                label: "Categories",
                value: analyticsData.categoryCount,
                hint: "Categories tracked",
                tone: "default" as const,
              },
              {
                icon: Calculator,
                label: "Avg / Category",
                value: formatCurrency(analyticsData.avgPerCategory),
                hint: "Monthly average",
                tone: "primary" as const,
              },
            ].map((card, i) => (
              <Reveal key={card.label} delay={i * 0.05}>
                <StatCard {...card} />
              </Reveal>
            ))}
          </div>

          <AnalyticsCharts monthly={analyticsData.monthlySpendingData} categories={analyticsData.categorySpendingData} />
        </div>
      </main>
    </AuthGate>
  )
}
