"use client"

import { ArrowLeftMini } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Help from "@modules/order/components/help"
import Items from "@modules/order/components/items"
import OrderDetails from "@modules/order/components/order-details"
import OrderSummary from "@modules/order/components/order-summary"
import PaymentDetails from "@modules/order/components/payment-details"
import ShippingDetails from "@modules/order/components/shipping-details"
import React from "react"

type OrderDetailsTemplateProps = {
  order: HttpTypes.StoreOrder
}

const OrderDetailsTemplate: React.FC<OrderDetailsTemplateProps> = ({
  order,
}) => {
  return (
    <div className="flex flex-col gap-6" data-testid="order-details-container">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <h1 className="font-display text-2xl font-semibold tracking-[-0.015em] text-ink md:text-[32px]">
          Order details
        </h1>
        <LocalizedClientLink
          href="/account/orders"
          className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-accent hover:text-accent-hover underline-offset-4 hover:underline"
          data-testid="back-to-overview-button"
        >
          <ArrowLeftMini aria-hidden="true" />
          <span>Back to orders</span>
        </LocalizedClientLink>
      </div>

      <OrderDetails order={order} showStatus />
      <Items order={order} />
      <ShippingDetails order={order} />
      <PaymentDetails order={order} />
      <OrderSummary order={order} />
      <Help />
    </div>
  )
}

export default OrderDetailsTemplate
