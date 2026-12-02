/**
 * Shared number / currency formatting helpers.
 *
 * Replaces the three duplicated `formatCurrency` implementations
 * (use-target-settings, budget-alert-card, target-settings) and the inline
 * `$`+toLocaleString / toFixed formatting scattered across the app pages.
 */

export interface FormatCurrencyOptions {
  /** ISO currency code. Defaults to USD. */
  currency?: string
  /** Use compact notation (e.g. $1.2K, $3.4M). Defaults to false. */
  compact?: boolean
  /** Override fraction digits. Defaults to 2 (0 when compact). */
  fractionDigits?: number
}

/**
 * Format a number as a currency string. Non-finite input falls back to a
 * zero-valued string so the UI never renders "NaN" / "$undefined".
 */
export function formatCurrency(
  amount: number,
  options: FormatCurrencyOptions = {},
): string {
  const { currency = "USD", compact = false, fractionDigits } = options
  const value = Number.isFinite(amount) ? amount : 0
  const digits = fractionDigits ?? (compact ? 0 : 2)

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    notation: compact ? "compact" : "standard",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value)
}

/**
 * Absolute-value currency, used for transaction amounts where the sign is
 * conveyed separately (badge colour / +- prefix) rather than by the number.
 */
export function formatAmount(amount: number | string, currency = "USD"): string {
  return formatCurrency(Math.abs(Number(amount)), { currency })
}

/** Plain grouped number, no currency symbol (e.g. axis ticks when unit is shown elsewhere). */
export function formatNumber(value: number, fractionDigits = 0): string {
  const v = Number.isFinite(value) ? value : 0
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(v)
}

/** Percentage from a 0–100 value (not a 0–1 ratio). */
export function formatPercent(value: number, fractionDigits = 1): string {
  const v = Number.isFinite(value) ? value : 0
  return `${v.toFixed(fractionDigits)}%`
}
