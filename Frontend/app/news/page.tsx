"use client"

import * as React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Newspaper, ArrowUpRight } from "lucide-react"
import { AuthGate } from "@/components/shared/auth-gate"
import { PageHeader } from "@/components/shared/page-header"
import { EmptyState } from "@/components/shared/empty-state"
import { LoadingState } from "@/components/shared/loading-state"
import { Reveal } from "@/components/shared/reveal"
import { formatCategoryLabel } from "@/lib/categories"
import { config } from "@/lib/config"
import { logger } from "@/lib/logger"

interface NewsArticle {
  title: string
  description: string
  url: string
  source: string
  publishedAt: string
  imageUrl?: string
  category: string
}

const CATEGORIES = [
  { value: "all", label: "All Categories" },
  { value: "markets", label: "Markets" },
  { value: "economy", label: "Economy" },
  { value: "banking", label: "Banking" },
  { value: "crypto", label: "Cryptocurrency" },
  { value: "commodities", label: "Commodities" },
  { value: "monetary-policy", label: "Monetary Policy" },
  { value: "real-estate", label: "Real Estate" },
  { value: "investing", label: "Investing" },
]

function getMockNews(): NewsArticle[] {
  const hoursAgo = (h: number) => new Date(Date.now() - h * 60 * 60 * 1000).toISOString()
  return [
    {
      title: "Federal Reserve Signals Potential Rate Cuts in 2025",
      description:
        "The Federal Reserve has indicated a shift in monetary policy, suggesting potential interest rate cuts in the coming year as inflation shows signs of cooling.",
      url: "https://www.federalreserve.gov/newsevents.htm",
      source: "Financial Times",
      publishedAt: hoursAgo(2),
      category: "monetary-policy",
    },
    {
      title: "Global Stock Markets Rally on Tech Sector Gains",
      description:
        "Major stock indices worldwide posted significant gains today, driven by strong earnings reports from technology giants and positive economic data.",
      url: "https://www.bloomberg.com/markets",
      source: "Bloomberg",
      publishedAt: hoursAgo(5),
      category: "markets",
    },
    {
      title: "Cryptocurrency Market Sees Renewed Investor Interest",
      description:
        "Bitcoin and major altcoins have surged over 15% this week as institutional investors return to the crypto market amid regulatory clarity.",
      url: "https://www.coindesk.com/",
      source: "CoinDesk",
      publishedAt: hoursAgo(8),
      category: "crypto",
    },
    {
      title: "Oil Prices Fluctuate Amid OPEC+ Production Decisions",
      description:
        "Crude oil prices experienced volatility following OPEC+ announcements regarding production quotas for the next quarter.",
      url: "https://www.reuters.com/markets/commodities/",
      source: "Reuters",
      publishedAt: hoursAgo(12),
      category: "commodities",
    },
    {
      title: "Major Banks Report Strong Q4 Earnings",
      description:
        "Leading financial institutions exceeded analyst expectations with robust quarterly earnings, signaling strength in the banking sector.",
      url: "https://www.wsj.com/finance",
      source: "Wall Street Journal",
      publishedAt: hoursAgo(18),
      category: "banking",
    },
    {
      title: "Inflation Data Shows Continued Decline Across Major Economies",
      description:
        "Latest inflation figures from the US, EU, and UK indicate a sustained downward trend, easing concerns about persistent price pressures.",
      url: "https://www.cnbc.com/economy/",
      source: "CNBC",
      publishedAt: hoursAgo(24),
      category: "economy",
    },
    {
      title: "Gold Reaches New Highs Amid Economic Uncertainty",
      description:
        "Gold prices hit record levels as investors seek safe-haven assets in response to geopolitical tensions and economic uncertainty.",
      url: "https://www.marketwatch.com/investing/metal/gold",
      source: "MarketWatch",
      publishedAt: hoursAgo(30),
      category: "commodities",
    },
    {
      title: "Tech IPOs Make Strong Comeback in 2025",
      description:
        "Several technology companies have successfully launched initial public offerings, marking a resurgence in the IPO market after a quiet period.",
      url: "https://techcrunch.com/tag/ipo/",
      source: "TechCrunch",
      publishedAt: hoursAgo(36),
      category: "markets",
    },
    {
      title: "Central Banks Coordinate on Digital Currency Initiatives",
      description:
        "Major central banks are collaborating on frameworks for central bank digital currencies (CBDCs), signaling a shift in monetary infrastructure.",
      url: "https://www.ft.com/central-banks",
      source: "Financial Times",
      publishedAt: hoursAgo(40),
      category: "monetary-policy",
    },
    {
      title: "Emerging Markets Attract Record Foreign Investment",
      description:
        "Developing economies are experiencing unprecedented capital inflows as investors diversify portfolios and seek higher growth opportunities.",
      url: "https://www.economist.com/finance-and-economics",
      source: "The Economist",
      publishedAt: hoursAgo(48),
      category: "economy",
    },
    {
      title: "Real Estate Market Shows Signs of Recovery",
      description:
        "Housing markets in major cities are rebounding with increased sales activity and stabilizing prices after a period of correction.",
      url: "https://www.bloomberg.com/real-estate",
      source: "Bloomberg",
      publishedAt: hoursAgo(52),
      category: "real-estate",
    },
    {
      title: "Sustainable Finance Gains Momentum with ESG Investments",
      description:
        "Environmental, Social, and Governance (ESG) investment funds continue to attract billions in assets as sustainability becomes a priority.",
      url: "https://www.reuters.com/sustainability/",
      source: "Reuters",
      publishedAt: hoursAgo(60),
      category: "investing",
    },
  ]
}

function formatTimeAgo(dateString: string): string {
  const date = new Date(dateString)
  const diffInHours = Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60))
  if (diffInHours < 1) return "Just now"
  if (diffInHours < 24) return `${diffInHours}h ago`
  const diffInDays = Math.floor(diffInHours / 24)
  if (diffInDays === 1) return "Yesterday"
  return `${diffInDays} days ago`
}

export default function NewsPage() {
  const [news, setNews] = React.useState<NewsArticle[]>([])
  const [loading, setLoading] = React.useState(true)
  const [searchTerm, setSearchTerm] = React.useState("")
  const [category, setCategory] = React.useState("all")

  React.useEffect(() => {
    const controller = new AbortController()

    const fetchNews = async () => {
      try {
        setLoading(true)
        const params = new URLSearchParams({ category, search: searchTerm })
        const response = await fetch(`${config.apiUrl}/news?${params.toString()}`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
            "Content-Type": "application/json",
          },
          signal: controller.signal,
        })

        if (response.ok) {
          const data = await response.json()
          setNews(data.articles || [])
        } else {
          setNews(getMockNews())
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          logger.error("Failed to fetch news", error)
          setNews(getMockNews())
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    fetchNews()
    return () => controller.abort()
  }, [category, searchTerm])

  const filteredNews = React.useMemo(() => {
    return news.filter((article) => {
      const q = searchTerm.toLowerCase()
      const matchesSearch =
        q === "" || article.title.toLowerCase().includes(q) || article.description.toLowerCase().includes(q)
      const matchesCategory = category === "all" || article.category === category
      return matchesSearch && matchesCategory
    })
  }, [news, searchTerm, category])

  return (
    <AuthGate
      title="Financial News"
      description="Please log in to access the latest financial news and market updates."
      loadingMessage="Loading the newsroom…"
    >
      <main className="container mx-auto px-4 py-10 sm:px-6 lg:px-8">
        <PageHeader
          icon={Newspaper}
          eyebrow="Newsroom"
          title="Financial News"
          subtitle="The latest market trends and economic developments from around the globe."
        />

        {/* Filters */}
        <Card className="mb-8 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex flex-col gap-4 md:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search news…"
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="w-full md:w-64">
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c.value} value={c.value}>
                        {c.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Grid */}
        {loading ? (
          <LoadingState message="Fetching headlines…" />
        ) : filteredNews.length === 0 ? (
          <EmptyState
            icon={Newspaper}
            title="No articles found"
            description="Nothing matches your search and filter. Try a different term or category."
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredNews.map((article, index) => {
              const hasUrl = Boolean(article.url && article.url !== "#")
              return (
                <Reveal key={`${article.url}-${index}`} delay={Math.min(index, 6) * 0.04}>
                  <Card className="group flex h-full flex-col transition-all duration-300 hover:border-primary/40 hover:shadow-md">
                    <CardHeader>
                      <div className="mb-2 flex items-start justify-between gap-2">
                        <span className="rounded-full bg-primary/10 px-2 py-1 text-xs font-semibold text-primary">
                          {formatCategoryLabel(article.category)}
                        </span>
                        <span className="whitespace-nowrap text-xs text-muted-foreground">
                          {formatTimeAgo(article.publishedAt)}
                        </span>
                      </div>
                      <CardTitle className="line-clamp-2 text-lg transition-colors group-hover:text-primary">
                        {article.title}
                      </CardTitle>
                      <CardDescription className="line-clamp-3 text-sm">{article.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="mt-auto">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                            <Newspaper className="h-4 w-4 text-primary" />
                          </div>
                          <span className="text-sm font-medium text-muted-foreground">{article.source}</span>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="transition-colors group-hover:bg-primary group-hover:text-primary-foreground"
                          onClick={() => {
                            if (hasUrl) window.open(article.url, "_blank", "noopener,noreferrer")
                          }}
                          disabled={!hasUrl}
                        >
                          Read more
                          <ArrowUpRight className="ml-1 h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </Reveal>
              )
            })}
          </div>
        )}
      </main>
    </AuthGate>
  )
}
