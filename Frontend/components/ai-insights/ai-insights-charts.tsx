"use client"

import { Line, LineChart, XAxis, YAxis, CartesianGrid, ResponsiveContainer, BarChart, Bar, Legend } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { motion } from "framer-motion"
import { Activity, BarChart3 } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { formatCurrency } from "@/lib/format"

interface AiInsightsChartsProps {
  forecastData: any[]
  budgetData: any[]
}

export function AiInsightsCharts({ forecastData, budgetData }: AiInsightsChartsProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Enhanced Spending Forecast Line Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Card className="shadow-sm">
          <CardHeader className="pb-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-primary rounded-xl">
                <Activity className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <CardTitle className="text-xl text-foreground">
                  Future Spending Forecast
                </CardTitle>
                <CardDescription className="text-muted-foreground">
                  Projected vs. Actual spending for the next 6 months
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>

            <ChartContainer
              config={{
                actualSpending: {
                  label: "Actual Spending (Historical)",
                  color: "#10936A", // Emerald for actual data
                },
                projectedSpending: {
                  label: "Projected Spending (Future Months)",
                  color: "#7FB89E", // Muted sage for projections
                },
              }}
              className="h-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={forecastData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis
                    domain={[0, 'dataMax + 500']}
                    tickFormatter={(value) => formatCurrency(value, { compact: true })}
                    tick={{ fontSize: 12 }}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="actualSpending"
                    stroke="#10936A"
                    strokeWidth={3}
                    name="Actual Spending (Historical)"
                    dot={{ fill: "#10936A", strokeWidth: 2, r: 5 }}
                    connectNulls={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="projectedSpending"
                    stroke="#7FB89E"
                    strokeWidth={3}
                    strokeDasharray="5 5"
                    name="Projected Spending (Future)"
                    dot={{ fill: "#7FB89E", strokeWidth: 2, r: 5 }}
                    connectNulls={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      </motion.div>

      {/* Enhanced Budget Allocation Bar Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <Card className="shadow-sm">
          <CardHeader className="pb-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-primary rounded-xl">
                <BarChart3 className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <CardTitle className="text-xl text-foreground">
                  Budget Allocation vs. Suggestion
                </CardTitle>
                <CardDescription className="text-muted-foreground">
                  Compare your current budget with AI-driven suggestions
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                allocated: {
                  label: "Your Allocated Budget",
                  color: "#2E7D5B", // Deep emerald for current allocation
                },
                suggested: {
                  label: "AI Suggested Budget",
                  color: "#E0B457", // Gold accent for AI suggestion
                },
              }}
              className="h-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={budgetData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="category"
                    tick={{ fontSize: 12 }}
                    angle={-45}
                    textAnchor="end"
                    height={80}
                  />
                  <YAxis
                    tickFormatter={(value) => formatCurrency(value, { compact: true })}
                    tick={{ fontSize: 12 }}
                  />
                  <ChartTooltip
                    content={<ChartTooltipContent />}
                    formatter={(value, name) => [`$${value.toLocaleString()}`, name]}
                  />
                  <Legend />
                  <Bar
                    dataKey="allocated"
                    fill="#2E7D5B"
                    name="Your Allocated Budget"
                    radius={[2, 2, 0, 0]}
                  />
                  <Bar
                    dataKey="suggested"
                    fill="#E0B457"
                    name="AI Suggested Budget"
                    radius={[2, 2, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}
