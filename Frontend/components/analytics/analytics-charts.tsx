"use client"

import {
  Line,
  LineChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import { Activity, PieChart as PieChartIcon } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { TopExpenseCategoriesChart } from "@/components/top-expense-categories-chart"
import { CategoryInsights } from "@/components/category-insights"
import { CHART_COLORS, chartColor, formatCategoryLabel } from "@/lib/categories"
import { formatCurrency } from "@/lib/format"

export interface MonthDatum {
  month: string
  expenses: number
  income: number
}

export interface CategoryDatum {
  name: string
  value: number
  percentage: number
  previousValue: number
  trend: "up" | "down" | "stable"
  // recharts' data prop requires an index signature; all fields are string|number.
  [key: string]: string | number
}

interface AnalyticsChartsProps {
  monthly: MonthDatum[]
  categories: CategoryDatum[]
}

const EXPENSE_COLOR = "#B4472F" // muted brick — semantic "out"
const INCOME_COLOR = "#10936A" // emerald — semantic "in"

function ChartCard({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: typeof Activity
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <CardTitle className="text-lg font-semibold text-foreground">{title}</CardTitle>
            <CardDescription className="text-muted-foreground">{description}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}

export function AnalyticsCharts({ monthly, categories }: AnalyticsChartsProps) {
  return (
    <>
      <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ChartCard
          icon={Activity}
          title="Monthly Spending & Income"
          description="Your financial flow across recent months"
        >
          <ChartContainer
            config={{
              expenses: { label: "Expenses", color: EXPENSE_COLOR },
              income: { label: "Income", color: INCOME_COLOR },
            }}
            className="h-[340px]"
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthly} margin={{ top: 16, right: 24, left: 8, bottom: 12 }}>
                <CartesianGrid vertical={false} stroke="var(--border)" strokeOpacity={0.6} />
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                  dy={8}
                />
                <YAxis
                  domain={[0, "dataMax + 500"]}
                  tickLine={false}
                  axisLine={false}
                  width={52}
                  tickFormatter={(value) => formatCurrency(value, { compact: true })}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Legend wrapperStyle={{ fontSize: "13px", paddingTop: "8px" }} />
                <Line
                  type="monotone"
                  dataKey="expenses"
                  stroke={EXPENSE_COLOR}
                  strokeWidth={2.5}
                  name="Expenses"
                  dot={false}
                  activeDot={{ r: 5 }}
                  connectNulls={false}
                />
                <Line
                  type="monotone"
                  dataKey="income"
                  stroke={INCOME_COLOR}
                  strokeWidth={2.5}
                  name="Income"
                  dot={false}
                  activeDot={{ r: 5 }}
                  connectNulls={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        </ChartCard>

        <ChartCard
          icon={PieChartIcon}
          title="Spending by Category"
          description="How your expenses are distributed"
        >
          <ChartContainer config={{}} className="h-[340px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categories}
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={104}
                  paddingAngle={2}
                  dataKey="value"
                  nameKey="name"
                  labelLine={false}
                  label={(props: any) => `${formatCategoryLabel(props.name)} ${(props.percent * 100).toFixed(0)}%`}
                >
                  {categories.map((entry, index) => (
                    <Cell key={entry.name} fill={chartColor(index)} stroke="var(--card)" strokeWidth={2} />
                  ))}
                </Pie>
                <ChartTooltip content={<ChartTooltipContent />} />
              </PieChart>
            </ResponsiveContainer>
          </ChartContainer>
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
          <TopExpenseCategoriesChart data={categories} />
        </div>
        <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
          <CategoryInsights data={categories} colors={[...CHART_COLORS]} />
        </div>
      </div>
    </>
  )
}
