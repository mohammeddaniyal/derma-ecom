import { TAX_DISPLAY_MODE, getTaxSummaryLabel } from "@lib/util/commerce-config"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"

type OrderSummaryProps = {
  order: HttpTypes.StoreOrder
}

const OrderSummary = ({ order }: OrderSummaryProps) => {
  const formatAmount = (amount?: number | null) =>
    convertToLocale({
      amount: amount ?? 0,
      currency_code: order.currency_code,
    })

  return (
    <section aria-labelledby="order-summary-heading" className="border-t border-line pt-6">
      <h2
        id="order-summary-heading"
        className="mb-4 font-display text-xl font-semibold tracking-[-0.01em] text-ink"
      >
        Order summary
      </h2>
      <div className="flex flex-col gap-2 text-sm text-ink-secondary">
        <div className="flex items-center justify-between gap-4">
          <span>Subtotal</span>
          <span className="text-ink tabular-nums">
            {formatAmount(order.subtotal)}
          </span>
        </div>
        {(order.discount_total ?? 0) > 0 && (
          <div className="flex items-center justify-between gap-4">
            <span>Discount</span>
            <span className="font-medium text-status-success-fg tabular-nums">
              - {formatAmount(order.discount_total)}
            </span>
          </div>
        )}
        {(order.gift_card_total ?? 0) > 0 && (
          <div className="flex items-center justify-between gap-4">
            <span>Gift card</span>
            <span className="font-medium text-status-success-fg tabular-nums">
              - {formatAmount(order.gift_card_total)}
            </span>
          </div>
        )}
        <div className="flex items-center justify-between gap-4">
          <span>Shipping</span>
          <span className="text-ink tabular-nums">
            {formatAmount(order.shipping_total)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span>{getTaxSummaryLabel(TAX_DISPLAY_MODE)}</span>
          <span className="text-ink tabular-nums">
            {formatAmount(order.tax_total)}
          </span>
        </div>
      </div>

      <div className="my-4 h-px w-full bg-line" />

      <div className="flex items-center justify-between gap-4 text-ink">
        <span className="font-display text-base font-semibold">Total</span>
        <span className="font-display text-xl font-semibold tracking-[-0.01em] tabular-nums">
          {formatAmount(order.total)}
        </span>
      </div>
    </section>
  )
}

export default OrderSummary
