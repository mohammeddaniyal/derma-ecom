import { cookies as nextCookies } from "next/headers"

import { HttpTypes } from "@medusajs/types"
import CartTotals from "@modules/common/components/cart-totals"
import Help from "@modules/order/components/help"
import Items from "@modules/order/components/items"
import OnboardingCta from "@modules/order/components/onboarding-cta"
import OrderDetails from "@modules/order/components/order-details"
import PaymentDetails from "@modules/order/components/payment-details"
import ShippingDetails from "@modules/order/components/shipping-details"

type OrderCompletedTemplateProps = {
  order: HttpTypes.StoreOrder
}

export default async function OrderCompletedTemplate({
  order,
}: OrderCompletedTemplateProps) {
  const cookies = await nextCookies()
  const isOnboarding = cookies.get("_medusa_onboarding")?.value === "true"

  return (
    <div className="content-container py-8 md:py-12">
      <div
        className="mx-auto flex max-w-3xl flex-col gap-6 rounded-xl border border-line bg-canvas p-6 sm:p-8"
        data-testid="order-complete-container"
      >
        {isOnboarding && <OnboardingCta orderId={order.id} />}

        <div className="flex flex-col gap-2 border-b border-line pb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-status-success-fg">
            Order confirmed
          </p>
          <h1 className="font-display text-2xl font-semibold leading-[1.2] tracking-[-0.015em] text-ink md:text-[32px]">
            Thank you. Your order has been placed.
          </h1>
          <div className="mt-2">
            <OrderDetails order={order} />
          </div>
        </div>

        <section aria-labelledby="order-summary-heading" className="flex flex-col gap-4">
          <h2
            id="order-summary-heading"
            className="font-display text-xl font-semibold tracking-[-0.01em] text-ink"
          >
            Order summary
          </h2>
          <Items order={order} />
          <CartTotals totals={order} />
        </section>

        <ShippingDetails order={order} />
        <PaymentDetails order={order} />
        <Help />
      </div>
    </div>
  )
}
