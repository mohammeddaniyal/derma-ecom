"use client"

import { HttpTypes } from "@medusajs/types"
import { useSearchParams } from "next/navigation"

import { BRAND_NAME } from "@lib/util/brand"
import { resolveCheckoutStep } from "@lib/util/checkout"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { clx } from "@modules/common/components/ui"
import PaymentButton from "../payment-button"

const Review = ({ cart }: { cart: HttpTypes.StoreCart }) => {
  const searchParams = useSearchParams()

  const isOpen =
    resolveCheckoutStep(searchParams.get("step"), cart) === "review"

  const paidByGiftcard = Boolean(
    (cart as unknown as Record<string, unknown>)?.gift_cards &&
      ((cart as unknown as Record<string, unknown>)?.gift_cards as unknown[])
        ?.length > 0 &&
      cart?.total === 0
  )

  const previousStepsCompleted =
    Boolean(cart.shipping_address) &&
    (cart.shipping_methods?.length ?? 0) > 0 &&
    (Boolean(cart.payment_collection) || paidByGiftcard)

  return (
    <section aria-labelledby="checkout-review-heading">
      <div className="mb-5 flex items-center justify-between gap-4">
        <h2
          id="checkout-review-heading"
          className={clx(
            "font-display text-xl font-semibold tracking-[-0.01em]",
            isOpen ? "text-ink" : "text-ink-muted"
          )}
        >
          4. Review &amp; place order
        </h2>
      </div>

      {isOpen && previousStepsCompleted && (
        <div className="flex flex-col gap-5">
          <p className="text-sm leading-6 text-ink-secondary">
            By placing this order, you confirm that you have read and accept{" "}
            {BRAND_NAME}&apos;s{" "}
            <LocalizedClientLink
              href="/terms"
              className="font-medium text-accent hover:text-accent-hover underline underline-offset-4"
            >
              Terms of Service
            </LocalizedClientLink>{" "}
            and{" "}
            <LocalizedClientLink
              href="/returns"
              className="font-medium text-accent hover:text-accent-hover underline underline-offset-4"
            >
              Return Policy
            </LocalizedClientLink>
            , and acknowledge the{" "}
            <LocalizedClientLink
              href="/privacy"
              className="font-medium text-accent hover:text-accent-hover underline underline-offset-4"
            >
              Privacy Policy
            </LocalizedClientLink>
            .
          </p>
          <div>
            <PaymentButton cart={cart} data-testid="submit-order-button" />
          </div>
        </div>
      )}
    </section>
  )
}

export default Review
