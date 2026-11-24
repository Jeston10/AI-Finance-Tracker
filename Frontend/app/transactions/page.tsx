"use client"

import React, { useState } from "react"
import { format } from "date-fns"
import {
  Receipt,
  History,
  FileText,
  Calendar as CalendarIcon,
  TrendingUp,
  TrendingDown,
} from "lucide-react"
import { Calendar } from "@/components/ui/calendar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationPrevious,
  PaginationLink,
  PaginationNext,
} from "@/components/ui/pagination"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"
import Autoplay from "embla-carousel-autoplay"
import { AddTransactionForm } from "@/components/add-transaction-form"
import { TargetSettings } from "@/components/target-settings"
import { RecentTransactionCard } from "@/components/recent-transaction-card"
import { BudgetAlertCard } from "@/components/budget-alert-card"
import { useApp } from "@/lib/contexts/app-context"
import { AuthGate } from "@/components/shared/auth-gate"
import { PageHeader } from "@/components/shared/page-header"
import { EmptyState } from "@/components/shared/empty-state"
import { getCategoryIcon, formatCategoryLabel } from "@/lib/categories"
import { formatAmount } from "@/lib/format"

const ITEMS_PER_PAGE = 5

function CategoryIcon({ category, className = "h-5 w-5 text-primary" }: { category?: string | null; className?: string }) {
  const Icon = getCategoryIcon(category)
  return <Icon className={className} />
}

export default function TransactionsPage() {
  const [date, setDate] = useState<Date | undefined>(new Date())
  const [currentPage, setCurrentPage] = useState(1)
  const { transactions } = useApp()

  const plugin = React.useRef(Autoplay({ delay: 3000, stopOnInteraction: false }))

  const filteredTransactions = date
    ? transactions.filter(
        (transaction) => format(new Date(transaction.date), "yyyy-MM-dd") === format(date, "yyyy-MM-dd"),
      )
    : transactions

  const recentTransactionsData = transactions.slice(0, 5).map((transaction) => ({
    id: transaction.id,
    icon: <CategoryIcon category={transaction.category} />,
    name: transaction.description,
    category: formatCategoryLabel(transaction.category),
    amount: Number(transaction.amount),
    date: format(new Date(transaction.date), "yyyy-MM-dd"),
  }))

  const totalPages = Math.ceil(filteredTransactions.length / ITEMS_PER_PAGE)
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
  const currentTransactions = filteredTransactions.slice(startIndex, startIndex + ITEMS_PER_PAGE)

  return (
    <AuthGate title="Your Transactions" description="Please log in to view your transactions." loadingMessage="Loading transactions…">
      <main className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-10 sm:px-6 lg:px-8">
          <PageHeader
            icon={Receipt}
            eyebrow="Transactions"
            title="Transaction Management"
            subtitle="Track, manage, and analyze your financial activity."
          />

          {/* Add + targets */}
          <div className="mb-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
              <AddTransactionForm />
            </div>
            <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
              <TargetSettings />
            </div>
          </div>

          <div className="mb-10">
            <BudgetAlertCard />
          </div>

          {/* Recent */}
          <section className="mb-10">
            <div className="mb-5 flex items-center gap-3">
              <History className="h-5 w-5 text-primary" />
              <h2 className="text-xl font-semibold tracking-tight text-foreground">Recent activity</h2>
            </div>
            <div className="overflow-hidden rounded-xl border bg-card p-6 shadow-sm">
              {recentTransactionsData.length > 0 ? (
                <Carousel plugins={[plugin.current]} className="w-full" opts={{ align: "start", loop: true }}>
                  <CarouselContent className="-ml-4">
                    {recentTransactionsData.map((transaction) => (
                      <CarouselItem key={transaction.id} className="pl-4 md:basis-1/2 lg:basis-1/3">
                        <RecentTransactionCard {...transaction} />
                      </CarouselItem>
                    ))}
                  </CarouselContent>
                  <CarouselPrevious />
                  <CarouselNext />
                </Carousel>
              ) : (
                <p className="py-6 text-center text-sm text-muted-foreground">No recent transactions yet.</p>
              )}
            </div>
          </section>

          {/* Filter + table */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
            <div className="lg:col-span-1">
              <Card className="shadow-sm">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-3">
                    <CalendarIcon className="h-5 w-5 text-primary" />
                    <CardTitle className="text-base">Filter by date</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="flex justify-center">
                  <Calendar mode="single" selected={date} onSelect={setDate} className="rounded-md border" />
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-3">
              <Card className="shadow-sm">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <FileText className="h-5 w-5 text-primary" />
                      <div>
                        <CardTitle className="text-base">Transaction details</CardTitle>
                        <p className="text-sm text-muted-foreground">Your history for the selected day</p>
                      </div>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {filteredTransactions.length} transaction{filteredTransactions.length !== 1 ? "s" : ""}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {currentTransactions.length > 0 ? (
                    <div className="overflow-hidden rounded-lg border">
                      <Table>
                        <TableHeader>
                          <TableRow className="bg-muted/50 hover:bg-muted/50">
                            <TableHead className="font-medium">Date</TableHead>
                            <TableHead className="font-medium">Time</TableHead>
                            <TableHead className="font-medium">Description</TableHead>
                            <TableHead className="font-medium">Category</TableHead>
                            <TableHead className="text-right font-medium">Amount</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {currentTransactions.map((transaction) => {
                            const amount = Number(transaction.amount)
                            const positive = amount >= 0
                            return (
                              <TableRow key={transaction.id} className="transition-colors hover:bg-muted/40">
                                <TableCell className="font-medium">{format(new Date(transaction.date), "MMM d, yyyy")}</TableCell>
                                <TableCell className="text-muted-foreground">{format(new Date(transaction.date), "HH:mm")}</TableCell>
                                <TableCell className="max-w-[220px] truncate" title={transaction.description}>
                                  {transaction.description}
                                </TableCell>
                                <TableCell>
                                  <div className="flex items-center gap-2">
                                    <CategoryIcon category={transaction.category} className="h-4 w-4 text-muted-foreground" />
                                    <span>{formatCategoryLabel(transaction.category)}</span>
                                  </div>
                                </TableCell>
                                <TableCell className="text-right">
                                  <span
                                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-sm font-medium ${
                                      positive ? "bg-primary/10 text-primary" : "bg-destructive/10 text-destructive"
                                    }`}
                                  >
                                    {formatAmount(amount)}
                                    {positive ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
                                  </span>
                                </TableCell>
                              </TableRow>
                            )
                          })}
                        </TableBody>
                      </Table>
                    </div>
                  ) : (
                    <EmptyState
                      icon={FileText}
                      title="No transactions found"
                      description="Nothing recorded for the selected date. Pick another day or add a transaction above."
                    />
                  )}

                  {totalPages > 1 && (
                    <div className="mt-6 flex justify-center">
                      <Pagination>
                        <PaginationContent>
                          <PaginationItem>
                            <PaginationPrevious
                              href="#"
                              onClick={(e) => {
                                e.preventDefault()
                                if (currentPage > 1) setCurrentPage(currentPage - 1)
                              }}
                              className={currentPage === 1 ? "pointer-events-none opacity-50" : "hover:bg-muted"}
                            />
                          </PaginationItem>
                          {[...Array(totalPages)].map((_, index) => (
                            <PaginationItem key={index}>
                              <PaginationLink
                                href="#"
                                onClick={(e) => {
                                  e.preventDefault()
                                  setCurrentPage(index + 1)
                                }}
                                isActive={currentPage === index + 1}
                                className="hover:bg-muted"
                              >
                                {index + 1}
                              </PaginationLink>
                            </PaginationItem>
                          ))}
                          <PaginationItem>
                            <PaginationNext
                              href="#"
                              onClick={(e) => {
                                e.preventDefault()
                                if (currentPage < totalPages) setCurrentPage(currentPage + 1)
                              }}
                              className={currentPage === totalPages ? "pointer-events-none opacity-50" : "hover:bg-muted"}
                            />
                          </PaginationItem>
                        </PaginationContent>
                      </Pagination>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </AuthGate>
  )
}
