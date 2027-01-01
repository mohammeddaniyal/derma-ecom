"use client"

import {
  FREE_SHIPPING_THRESHOLD_INR,
  getFreeShippingProgress,
} from "@lib/util/commerce-config"
import { convertToLocale } from "@lib/util/money"

type FreeShippingBarProps = {
  subtotal: number
  currencyCode: string
  thresholdInr?: number | null
  className?: string
}

/**
 * Quiet Clinical Everyday free-shipping progress bar.
 * Renders nothing when the configured threshold is `null` or non-positive so
 * no unconfirmed D-05 promise ever appears in the UI.
 */
const FreeShippingBar = ({
  subtotal,
  currencyCode,
  thresholdInr = FREE_SHIPPING_THRESHOLD_INR,
  className,
}: FreeShippingBarProps) => {
  const progress = getFreeShippingProgress(subtotal, thresholdInr)

  if (!progress.enabled) {
    return null
  }

  const remainingFormatted = convertToLocale({
    amount: progress.remainingInr,
    currency_code: currencyCode,
  })

  return (
    <div
      role="status"
      aria-live="polite"
      className={className}
      data-testid="free-shipping-bar"
    >
      <p className="mb-2 text-xs font-medium text-accent-ink">
        {progress.qualified
          ? "Your order qualifies for free shipping."
          : `Add ${remainingFormatted} more for free shipping.`}
      </p>
      <div
        role="progressbar"
        aria-label="Free shipping progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress.percent}
        className="h-1.5 w-full overflow-hidden rounded-full bg-accent-tint"
      >
        <div
          className="h-full rounded-full bg-accent transition-[width] duration-300 ease-out motion-reduce:transition-none"
          style={{ width: `${progress.percent}%` }}
        />
      </div>
    </div>
  )
}

export default FreeShippingBar
