"use client"

import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { buttonClassName } from "@modules/common/components/ui"
import OrderCard from "../order-card"

const OrderOverview = ({ orders }: { orders: HttpTypes.StoreOrder[] }) => {
  if (orders?.length) {
    return (
      <div className="flex w-full flex-col gap-5">
        {orders.map((order) => (
          <OrderCard key={order.id} order={order} />
        ))}
      </div>
    )
  }

  return (
    <div
      className="flex w-full flex-col items-start gap-3 rounded-xl border border-line bg-surface p-6 sm:p-8"
      data-testid="no-orders-container"
    >
      <h2 className="font-display text-lg font-semibold text-ink">
        No orders yet
      </h2>
      <p className="text-sm leading-6 text-ink-secondary">
        When you place an order, it will appear here with its status and summary.
      </p>
      <LocalizedClientLink
        href="/store"
        data-testid="continue-shopping-button"
        className={buttonClassName({
          variant: "accent",
          size: "medium",
          className: "mt-1",
        })}
      >
        Browse products
      </LocalizedClientLink>
    </div>
  )
}

export default OrderOverview
