"use client"

import { getCheckoutStep } from "@lib/util/checkout"
import { HttpTypes } from "@medusajs/types"
import FreeShippingBar from "@modules/cart/components/free-shipping-bar"
import DiscountCode from "@modules/checkout/components/discount-code"
import CartTotals from "@modules/common/components/cart-totals"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { buttonClassName } from "@modules/common/components/ui"

type SummaryProps = {
  cart: HttpTypes.StoreCart
}

const Summary = ({ cart }: SummaryProps) => {
  const step = getCheckoutStep(cart)

  return (
    <div className="flex flex-col gap-5">
      <h2 className="font-display text-xl font-semibold tracking-[-0.01em] text-ink">
        Order summary
      </h2>
      <FreeShippingBar
        subtotal={cart.subtotal ?? 0}
        currencyCode={cart.currency_code}
      />
      <DiscountCode cart={cart} />
      <div className="h-px w-full bg-line" />
      <CartTotals totals={cart} />
      <LocalizedClientLink
        href={"/checkout?step=" + step}
        data-testid="checkout-button"
        className={buttonClassName({
          variant: "accent",
          size: "large",
          className: "w-full",
        })}
      >
        Proceed to checkout
      </LocalizedClientLink>
    </div>
  )
}

export default Summary
