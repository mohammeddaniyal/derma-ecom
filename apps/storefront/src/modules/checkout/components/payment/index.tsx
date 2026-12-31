"use client"

import { RadioGroup } from "@headlessui/react"
import { CheckCircleSolid, CreditCard } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useCallback, useState } from "react"

import { getPaymentInfo, isStripeLike } from "@lib/constants"
import { initiatePaymentSession } from "@lib/data/cart"
import { resolveCheckoutStep } from "@lib/util/checkout"
import ErrorMessage from "@modules/checkout/components/error-message"
import PaymentContainer, {
  StripePaymentContainer,
} from "@modules/checkout/components/payment-container"
import { Button, clx } from "@modules/common/components/ui"

const Payment = ({
  cart,
  availablePaymentMethods,
}: {
  cart: HttpTypes.StoreCart
  availablePaymentMethods: { id: string }[]
}) => {
  const activeSession = cart.payment_collection?.payment_sessions?.find(
    (paymentSession) => paymentSession.status === "pending"
  )

  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [paymentComplete, setPaymentComplete] = useState(false)
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState(
    activeSession?.provider_id ?? ""
  )

  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  const isOpen =
    resolveCheckoutStep(searchParams.get("step"), cart) === "payment"

  const setPaymentMethod = async (method: string) => {
    setError(null)
    setSelectedPaymentMethod(method)
    if (isStripeLike(method)) {
      await initiatePaymentSession(cart, {
        provider_id: method,
      })
    }
  }

  const paidByGiftcard = Boolean(
    (cart as unknown as Record<string, unknown>)?.gift_cards &&
      ((cart as unknown as Record<string, unknown>)?.gift_cards as unknown[])
        ?.length > 0 &&
      cart?.total === 0
  )

  const paymentReady =
    (Boolean(activeSession) && (cart.shipping_methods?.length ?? 0) !== 0) ||
    paidByGiftcard

  const createQueryString = useCallback(
    (name: string, value: string) => {
      const params = new URLSearchParams(searchParams)
      params.set(name, value)
      return params.toString()
    },
    [searchParams]
  )

  const handleEdit = () => {
    setError(null)
    router.push(pathname + "?" + createQueryString("step", "payment"), {
      scroll: false,
    })
  }

  const handleSubmit = async () => {
    setError(null)
    setIsLoading(true)
    try {
      const shouldInputPaymentDetails =
        isStripeLike(selectedPaymentMethod) && !activeSession

      const checkActiveSession =
        activeSession?.provider_id === selectedPaymentMethod

      if (!checkActiveSession) {
        await initiatePaymentSession(cart, {
          provider_id: selectedPaymentMethod,
        })
      }

      if (!shouldInputPaymentDetails) {
        return router.push(
          pathname + "?" + createQueryString("step", "review"),
          {
            scroll: false,
          }
        )
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <section
      aria-labelledby="checkout-payment-heading"
      className="border-b border-line pb-8"
    >
      <div className="mb-5 flex items-center justify-between gap-4">
        <h2
          id="checkout-payment-heading"
          className={clx(
            "flex items-center gap-2 font-display text-xl font-semibold tracking-[-0.01em]",
            !isOpen && !paymentReady ? "text-ink-muted" : "text-ink"
          )}
        >
          <span>3. Payment</span>
          {!isOpen && paymentReady && (
            <CheckCircleSolid
              aria-hidden="true"
              className="h-5 w-5 text-status-success-fg"
            />
          )}
        </h2>
        {!isOpen && paymentReady && (
          <button
            type="button"
            onClick={handleEdit}
            className="inline-flex min-h-[44px] items-center px-2 text-sm font-medium text-accent hover:text-accent-hover underline-offset-4 hover:underline"
            data-testid="edit-payment-button"
          >
            Edit
          </button>
        )}
      </div>

      <div className={isOpen ? "flex flex-col gap-5" : "hidden"}>
        {!paidByGiftcard && availablePaymentMethods?.length > 0 && (
          <RadioGroup
            value={selectedPaymentMethod}
            onChange={(value: string) => void setPaymentMethod(value)}
            className="flex flex-col gap-2.5"
          >
            {availablePaymentMethods.map((paymentMethod) => (
              <div key={paymentMethod.id}>
                {isStripeLike(paymentMethod.id) ? (
                  <StripePaymentContainer
                    paymentProviderId={paymentMethod.id}
                    selectedPaymentOptionId={selectedPaymentMethod}
                    setError={setError}
                    setPaymentComplete={setPaymentComplete}
                  />
                ) : (
                  <PaymentContainer
                    paymentProviderId={paymentMethod.id}
                    selectedPaymentOptionId={selectedPaymentMethod}
                  />
                )}
              </div>
            ))}
          </RadioGroup>
        )}

        {paidByGiftcard && (
          <div className="text-sm">
            <p className="mb-1 font-medium text-ink">Payment method</p>
            <p
              className="text-ink-secondary"
              data-testid="payment-method-summary"
            >
              Gift card
            </p>
          </div>
        )}

        <ErrorMessage
          error={error}
          data-testid="payment-method-error-message"
        />

        <div>
          <Button
            type="button"
            variant="accent"
            size="large"
            className="w-full sm:w-auto"
            onClick={() => void handleSubmit()}
            isLoading={isLoading}
            disabled={
              (isStripeLike(selectedPaymentMethod) && !paymentComplete) ||
              (!selectedPaymentMethod && !paidByGiftcard)
            }
            data-testid="submit-payment-button"
          >
            {!activeSession && isStripeLike(selectedPaymentMethod)
              ? "Enter payment details"
              : "Continue to review"}
          </Button>
        </div>
      </div>

      <div className={isOpen ? "hidden" : "block"}>
        {paymentReady && activeSession ? (
          <div className="grid grid-cols-1 gap-6 text-sm sm:grid-cols-2">
            <div className="flex flex-col gap-0.5">
              <p className="mb-1 font-medium text-ink">Payment method</p>
              <p
                className="text-ink-secondary"
                data-testid="payment-method-summary"
              >
                {getPaymentInfo(activeSession.provider_id)?.title ||
                  activeSession.provider_id}
              </p>
            </div>
            <div className="flex flex-col gap-1">
              <p className="font-medium text-ink">Payment details</p>
              <div
                className="flex items-center gap-2 text-ink-secondary"
                data-testid="payment-details-summary"
              >
                <span className="inline-flex h-7 w-fit items-center rounded border border-line bg-surface px-2 text-ink">
                  {getPaymentInfo(activeSession.provider_id)?.icon || (
                    <CreditCard aria-hidden="true" />
                  )}
                </span>
                <span>Confirmed on review</span>
              </div>
            </div>
          </div>
        ) : paidByGiftcard ? (
          <div className="text-sm">
            <p className="mb-1 font-medium text-ink">Payment method</p>
            <p
              className="text-ink-secondary"
              data-testid="payment-method-summary"
            >
              Gift card
            </p>
          </div>
        ) : null}
      </div>
    </section>
  )
}

export default Payment
