import { useMemo } from "react"

import { formatSafeDate } from "@lib/util/date"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { buttonClassName } from "@modules/common/components/ui"
import Thumbnail from "@modules/products/components/thumbnail"

type OrderCardProps = {
  order: HttpTypes.StoreOrder
}

const OrderCard = ({ order }: OrderCardProps) => {
  const numberOfLines = useMemo(
    () => order.items?.reduce((acc, item) => acc + item.quantity, 0) ?? 0,
    [order]
  )
  const numberOfProducts = order.items?.length ?? 0

  return (
    <div
      className="flex flex-col gap-4 rounded-xl border border-line bg-canvas p-5"
      data-testid="order-card"
    >
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-display text-base font-semibold text-ink tabular-nums">
          Order #<span data-testid="order-display-id">{order.display_id}</span>
        </p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-secondary">
          <span data-testid="order-created-at">
            {formatSafeDate(order.created_at) ?? "—"}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-medium text-ink tabular-nums" data-testid="order-amount">
            {convertToLocale({
              amount: order.total,
              currency_code: order.currency_code,
            })}
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            {numberOfLines} {numberOfLines === 1 ? "item" : "items"}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {order.items?.slice(0, 3).map((item) => (
          <div
            key={item.id}
            className="flex flex-col gap-2"
            data-testid="order-item"
          >
            <Thumbnail
              thumbnail={item.thumbnail}
              images={[]}
              alt={item.title ?? ""}
              size="full"
            />
            <div className="flex items-baseline justify-between gap-2 text-xs">
              <span
                className="min-w-0 truncate font-medium text-ink"
                data-testid="item-title"
              >
                {item.title}
              </span>
              <span className="shrink-0 text-ink-muted tabular-nums">
                ×<span data-testid="item-quantity">{item.quantity}</span>
              </span>
            </div>
          </div>
        ))}
        {numberOfProducts > 3 && (
          <div className="flex aspect-square flex-col items-center justify-center rounded-lg border border-line bg-surface text-xs text-ink-secondary tabular-nums">
            <span className="font-semibold text-ink">
              +{numberOfProducts - 3}
            </span>
            <span>more</span>
          </div>
        )}
      </div>

      <div className="flex justify-end">
        <LocalizedClientLink
          href={`/account/orders/details/${order.id}`}
          data-testid="order-details-link"
          className={buttonClassName({ variant: "secondary", size: "medium" })}
        >
          View details
        </LocalizedClientLink>
      </div>
    </div>
  )
}

export default OrderCard
