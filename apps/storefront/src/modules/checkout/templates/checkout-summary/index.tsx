"use client"

import { ChevronDownMini } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import clsx from "clsx"
import { useState } from "react"

import { convertToLocale } from "@lib/util/money"
import ItemsPreviewTemplate from "@modules/cart/templates/preview"
import DiscountCode from "@modules/checkout/components/discount-code"
import CartTotals from "@modules/common/components/cart-totals"

const CheckoutSummary = ({ cart }: { cart: HttpTypes.StoreCart }) => {
  const [mobileOpen, setMobileOpen] = useState(false)
  const itemCount =
    cart.items?.reduce((sum, item) => sum + (item.quantity ?? 0), 0) ?? 0
  const formattedTotal = convertToLocale({
    amount: cart.total ?? 0,
    currency_code: cart.currency_code,
  })

  return (
    <aside
      aria-label="Order summary"
      className="rounded-xl border border-line bg-surface lg:sticky lg:top-20"
    >
      {/* Mobile / tablet collapsible toggle (< 1024px) */}
      <button
        type="button"
        onClick={() => setMobileOpen((prev) => !prev)}
        aria-expanded={mobileOpen}
        aria-controls="checkout-order-summary-panel"
        className="flex min-h-[56px] w-full items-center justify-between gap-3 px-4 py-3 text-left lg:hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent"
        data-testid="mobile-summary-toggle"
      >
        <span className="flex items-center gap-2 text-sm font-medium text-accent-ink">
          <span>
            {mobileOpen ? "Hide order summary" : "Show order summary"}
          </span>
          <span className="text-ink-muted tabular-nums">
            ({itemCount} {itemCount === 1 ? "item" : "items"})
          </span>
          <ChevronDownMini
            aria-hidden="true"
            className={clsx(
              "h-4 w-4 transition-transform duration-150 motion-reduce:transition-none",
              mobileOpen && "rotate-180"
            )}
          />
        </span>
        <span className="font-display text-base font-semibold text-ink tabular-nums">
          {formattedTotal}
        </span>
      </button>

      {/* Always visible on lg+ desktop; collapsible on < lg */}
      <div
        id="checkout-order-summary-panel"
        className={clsx(
          "px-4 pb-5 pt-2 sm:px-6 lg:block lg:p-6",
          mobileOpen ? "block border-t border-line lg:border-t-0" : "hidden"
        )}
      >
        <h2 className="hidden font-display text-xl font-semibold tracking-[-0.01em] text-ink lg:mb-5 lg:block">
          Order summary
        </h2>
        <ItemsPreviewTemplate cart={cart} />
        <div className="my-5 h-px w-full bg-line" />
        <DiscountCode cart={cart} />
        <div className="my-5 h-px w-full bg-line" />
        <CartTotals totals={cart} />
      </div>
    </aside>
  )
}

export default CheckoutSummary
