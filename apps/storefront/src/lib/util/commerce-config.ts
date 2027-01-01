/**
 * Client-safe centralized India/INR commerce configuration (D-02 / D-05 / D-08).
 * Flip these flags here prior to launch once final business decisions are approved.
 * Keep this module free of `server-only` imports so Server and Client Components
 * share one authoritative boundary.
 */

export type TaxDisplayMode = "neutral" | "inclusive" | "exclusive"

/**
 * Provisional D-05 threshold in whole INR rupees.
 * Keep `null` until free-shipping eligibility is confirmed so no unapproved
 * threshold is displayed in the storefront. Example when approved: `999`.
 */
export const FREE_SHIPPING_THRESHOLD_INR: number | null = null

/**
 * Provisional D-08 tax wording mode.
 * Switch between `"neutral"`, `"inclusive"`, and `"exclusive"` once tax policy
 * is confirmed.
 */
export const TAX_DISPLAY_MODE: TaxDisplayMode = "neutral"

/** Provisional D-02 Cash on Delivery flag (disabled until approved). */
export const COD_ENABLED = false

/** Placeholder display boundary for future prepaid PSP (e.g. Razorpay / Cashfree). */
export const PREPAID_PROVIDER_LABEL = "Online Payment (Pending Setup)"

export type FreeShippingProgress = {
  enabled: boolean
  remainingInr: number
  percent: number
  qualified: boolean
}

/**
 * Computes free-shipping bar state from the cart subtotal and configured INR threshold.
 * Returns `enabled: false` whenever `thresholdInr` is `null` or non-positive.
 */
export function getFreeShippingProgress(
  subtotalInr: number,
  thresholdInr: number | null
): FreeShippingProgress {
  if (
    typeof thresholdInr !== "number" ||
    !Number.isFinite(thresholdInr) ||
    thresholdInr <= 0
  ) {
    return {
      enabled: false,
      remainingInr: 0,
      percent: 0,
      qualified: false,
    }
  }

  const safeSubtotal =
    typeof subtotalInr === "number" && Number.isFinite(subtotalInr)
      ? Math.max(0, subtotalInr)
      : 0

  const remainingInr = Math.max(0, thresholdInr - safeSubtotal)
  const percent = Math.min(100, Math.round((safeSubtotal / thresholdInr) * 100))

  return {
    enabled: true,
    remainingInr,
    percent,
    qualified: remainingInr === 0,
  }
}

/**
 * Maps the configured D-08 tax display mode to storefront summary wording.
 */
export function getTaxSummaryLabel(mode: TaxDisplayMode): string {
  switch (mode) {
    case "inclusive":
      return "Inclusive of all taxes"
    case "exclusive":
      return "Taxes calculated at checkout"
    case "neutral":
    default:
      return "Tax"
  }
}

/**
 * Provider-independent display label boundary so future PSP integrations
 * (Razorpay, Cashfree, COD) remain decoupled from checkout and order UI.
 */
export function resolvePaymentProviderLabel(
  providerId?: string,
  knownTitle?: string
): string {
  if (knownTitle) {
    return knownTitle
  }

  if (!providerId) {
    return PREPAID_PROVIDER_LABEL
  }

  const normalized = providerId.toLowerCase()
  if (
    normalized.startsWith("pp_razorpay") ||
    normalized.startsWith("pp_cashfree")
  ) {
    return PREPAID_PROVIDER_LABEL
  }

  if (normalized.includes("cod")) {
    return COD_ENABLED ? "Cash on Delivery" : "Cash on Delivery (Unavailable)"
  }

  return providerId
}
