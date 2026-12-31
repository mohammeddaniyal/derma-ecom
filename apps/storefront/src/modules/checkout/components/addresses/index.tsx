"use client"

import { CheckCircleSolid } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useActionState } from "react"

import { setAddresses } from "@lib/data/cart"
import useToggleState from "@lib/hooks/use-toggle-state"
import { resolveCheckoutStep } from "@lib/util/checkout"
import compareAddresses from "@lib/util/compare-addresses"
import Spinner from "@modules/common/icons/spinner"
import BillingAddress from "../billing_address"
import ErrorMessage from "../error-message"
import ShippingAddress from "../shipping-address"
import { SubmitButton } from "../submit-button"

const Addresses = ({
  cart,
  customer,
}: {
  cart: HttpTypes.StoreCart | null
  customer: HttpTypes.StoreCustomer | null
}) => {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  const isOpen =
    resolveCheckoutStep(searchParams.get("step"), cart) === "address"

  const { state: sameAsBilling, toggle: toggleSameAsBilling } = useToggleState(
    cart?.shipping_address && cart?.billing_address
      ? compareAddresses(cart.shipping_address, cart.billing_address)
      : true
  )

  const handleEdit = () => {
    router.push(pathname + "?step=address", { scroll: false })
  }

  const [message, formAction] = useActionState(setAddresses, null)

  return (
    <section
      aria-labelledby="checkout-address-heading"
      className="border-b border-line pb-8"
    >
      <div className="mb-5 flex items-center justify-between gap-4">
        <h2
          id="checkout-address-heading"
          className="flex items-center gap-2 font-display text-xl font-semibold tracking-[-0.01em] text-ink"
        >
          <span>1. Shipping address</span>
          {!isOpen && cart?.shipping_address && (
            <CheckCircleSolid
              aria-hidden="true"
              className="h-5 w-5 text-status-success-fg"
            />
          )}
        </h2>
        {!isOpen && cart?.shipping_address && (
          <button
            type="button"
            onClick={handleEdit}
            className="inline-flex min-h-[44px] items-center px-2 text-sm font-medium text-accent hover:text-accent-hover underline-offset-4 hover:underline"
            data-testid="edit-address-button"
          >
            Edit
          </button>
        )}
      </div>

      {isOpen ? (
        <form action={formAction}>
          <ShippingAddress
            key={`${cart?.id ?? "none"}:${cart?.shipping_address?.address_1 ?? ""}:${cart?.shipping_address?.address_2 ?? ""}:${cart?.email ?? ""}:${customer?.email ?? ""}`}
            customer={customer}
            checked={sameAsBilling}
            onChange={toggleSameAsBilling}
            cart={cart}
          />

          {!sameAsBilling && (
            <div className="mt-8 border-t border-line pt-6">
              <h3 className="mb-5 font-display text-lg font-semibold text-ink">
                Billing address
              </h3>
              <BillingAddress cart={cart} />
            </div>
          )}

          <SubmitButton
            size="large"
            variant="accent"
            className="mt-6 w-full sm:w-auto"
            data-testid="submit-address-button"
          >
            Continue to delivery
          </SubmitButton>
          <ErrorMessage error={message} data-testid="address-error-message" />
        </form>
      ) : cart?.shipping_address ? (
        <div className="grid grid-cols-1 gap-6 text-sm sm:grid-cols-3">
          <div className="flex flex-col gap-0.5" data-testid="shipping-address-summary">
            <p className="mb-1 font-medium text-ink">Shipping address</p>
            <p className="text-ink-secondary">
              {cart.shipping_address.first_name}{" "}
              {cart.shipping_address.last_name}
            </p>
            <p className="text-ink-secondary">
              {cart.shipping_address.address_1}
              {cart.shipping_address.address_2
                ? `, ${cart.shipping_address.address_2}`
                : ""}
            </p>
            <p className="text-ink-secondary">
              {cart.shipping_address.postal_code}, {cart.shipping_address.city}
              {cart.shipping_address.province
                ? `, ${cart.shipping_address.province}`
                : ""}
            </p>
            <p className="text-ink-secondary">
              {cart.shipping_address.country_code?.toUpperCase()}
            </p>
          </div>

          <div className="flex flex-col gap-0.5" data-testid="shipping-contact-summary">
            <p className="mb-1 font-medium text-ink">Contact</p>
            {cart.shipping_address.phone && (
              <p className="text-ink-secondary">
                {cart.shipping_address.phone}
              </p>
            )}
            <p className="text-ink-secondary break-all">{cart.email}</p>
          </div>

          <div className="flex flex-col gap-0.5" data-testid="billing-address-summary">
            <p className="mb-1 font-medium text-ink">Billing address</p>
            {sameAsBilling ? (
              <p className="text-ink-secondary">Same as shipping address.</p>
            ) : (
              <>
                <p className="text-ink-secondary">
                  {cart.billing_address?.first_name}{" "}
                  {cart.billing_address?.last_name}
                </p>
                <p className="text-ink-secondary">
                  {cart.billing_address?.address_1}
                  {cart.billing_address?.address_2
                    ? `, ${cart.billing_address.address_2}`
                    : ""}
                </p>
                <p className="text-ink-secondary">
                  {cart.billing_address?.postal_code},{" "}
                  {cart.billing_address?.city}
                </p>
                <p className="text-ink-secondary">
                  {cart.billing_address?.country_code?.toUpperCase()}
                </p>
              </>
            )}
          </div>
        </div>
      ) : (
        <Spinner />
      )}
    </section>
  )
}

export default Addresses
