/**
 * Shared transaction-category helpers: the icon map, the brand chart-colour
 * ramp, and label formatting. Consolidates the per-page duplicates
 * (transactions `getCategoryIcon`, analytics/ai-insights inline palettes, and
 * the repeated capitalisation logic).
 */

import {
  Coffee,
  ShoppingCart,
  Car,
  DollarSign,
  Film,
  Home,
  HeartPulse,
  Plane,
  Receipt,
  CircleAlert,
  type LucideIcon,
} from "lucide-react"

/**
 * Brand chart ramp (emerald → gold → deep-emerald → sage → forest → old-gold).
 * The single source of truth for categorical chart colours and category dots.
 */
export const CHART_COLORS = [
  "#10936A",
  "#E0B457",
  "#2E7D5B",
  "#7FB89E",
  "#1F5F47",
  "#C9A227",
] as const

/** Pick a stable ramp colour for an index (wraps around). */
export function chartColor(index: number): string {
  return CHART_COLORS[index % CHART_COLORS.length]
}

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  food: Coffee,
  groceries: Coffee,
  dining: Coffee,
  restaurant: Coffee,
  shopping: ShoppingCart,
  transport: Car,
  transportation: Car,
  travel: Plane,
  income: DollarSign,
  salary: DollarSign,
  entertainment: Film,
  health: HeartPulse,
  healthcare: HeartPulse,
  housing: Home,
  rent: Home,
  bills: Receipt,
  utilities: Receipt,
}

/** Map a (case-insensitive) category name to a lucide icon, with a safe fallback. */
export function getCategoryIcon(category?: string | null): LucideIcon {
  if (!category) return CircleAlert
  return CATEGORY_ICONS[category.toLowerCase()] ?? CircleAlert
}

/**
 * Title-case a category label, tolerating `-` / `_` / space separators.
 * Replaces the duplicated `.split(' ').map(...)` logic across pages.
 */
export function formatCategoryLabel(category?: string | null): string {
  if (!category) return "Other"
  return category
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ")
}
