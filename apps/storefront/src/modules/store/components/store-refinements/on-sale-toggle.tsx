"use client"

import { useId } from "react"
import { useToggleRefinement } from "react-instantsearch"

import { priceAttribute } from "@lib/search-client"

/**
 * Narrows to products whose calculated price is below their original in the
 * region's currency. Hides itself when nothing is discounted.
 */
const OnSaleToggle = ({ currencyCode }: { currencyCode: string }) => {
  const inputId = useId()
  const { value, refine, canRefine } = useToggleRefinement({
    attribute: priceAttribute("on_sale", currencyCode),
    on: true,
  })

  if (!canRefine) {
    return null
  }

  return (
    <label
      htmlFor={inputId}
      className="flex min-h-[44px] cursor-pointer items-center gap-x-2.5 rounded-md px-2 transition-colors hover:bg-surface"
    >
      <input
        id={inputId}
        name="on-sale-only"
        type="checkbox"
        checked={value.isRefined}
        onChange={() => refine(value)}
        className="h-4 w-4 shrink-0 rounded border-line-strong accent-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        data-testid="on-sale-toggle"
      />
      <span className="flex-1 text-sm font-medium text-ink">On sale only</span>
      {typeof value.count === "number" && (
        <span className="text-xs text-ink-muted tabular-nums">
          ({value.count})
        </span>
      )}
    </label>
  )
}

export default OnSaleToggle
