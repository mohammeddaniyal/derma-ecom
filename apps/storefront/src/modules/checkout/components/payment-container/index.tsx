import { Radio as RadioGroupOption } from "@headlessui/react"
import { clx } from "@modules/common/components/ui"
import { PaymentElement } from "@stripe/react-stripe-js"
import React, { useContext } from "react"

import {
  getPaymentDisplayLabel,
  getPaymentInfo,
  isManual,
} from "@lib/constants"
import { getPaymentErrorMessage } from "@lib/util/payment-error"
import Radio from "@modules/common/components/radio"
import SkeletonCardDetails from "@modules/skeletons/components/skeleton-card-details"
import PaymentTest from "../payment-test"
import { StripeContext } from "../payment-wrapper/stripe-wrapper"

type PaymentContainerProps = {
  paymentProviderId: string
  selectedPaymentOptionId: string | null
  disabled?: boolean
  children?: React.ReactNode
}

const PaymentContainer: React.FC<PaymentContainerProps> = ({
  paymentProviderId,
  selectedPaymentOptionId,
  disabled = false,
  children,
}) => {
  const isDevelopment = process.env.NODE_ENV === "development"
  const paymentInfo = getPaymentInfo(paymentProviderId)
  const isSelected = selectedPaymentOptionId === paymentProviderId

  return (
    <RadioGroupOption
      key={paymentProviderId}
      value={paymentProviderId}
      disabled={disabled}
      className={clx(
        "flex min-h-[56px] cursor-pointer flex-col gap-2 rounded-lg border px-4 py-3 text-sm transition-colors",
        isSelected
          ? "border-accent bg-accent-tint/50"
          : "border-line bg-canvas hover:border-line-strong",
        disabled && "cursor-not-allowed opacity-50"
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <Radio checked={isSelected} />
          <span className="font-medium text-ink">
            {getPaymentDisplayLabel(paymentProviderId)}
          </span>
          {isManual(paymentProviderId) && isDevelopment && (
            <PaymentTest className="hidden sm:inline-flex" />
          )}
        </div>
        <span className="shrink-0 text-ink-secondary">{paymentInfo?.icon}</span>
      </div>
      {isManual(paymentProviderId) && isDevelopment && (
        <PaymentTest className="sm:hidden text-[10px] w-fit" />
      )}
      {children}
    </RadioGroupOption>
  )
}

export default PaymentContainer

export const StripePaymentContainer = ({
  paymentProviderId,
  selectedPaymentOptionId,
  disabled = false,
  setError,
  setPaymentComplete,
}: Omit<PaymentContainerProps, "children"> & {
  setError: (error: string | null) => void
  setPaymentComplete: (complete: boolean) => void
}) => {
  const stripeReady = useContext(StripeContext)

  return (
    <PaymentContainer
      paymentProviderId={paymentProviderId}
      selectedPaymentOptionId={selectedPaymentOptionId}
      disabled={disabled}
    >
      {selectedPaymentOptionId === paymentProviderId &&
        (stripeReady ? (
          <div className="my-4">
            <p className="mb-2 text-sm font-medium text-ink">
              Enter your payment details:
            </p>
            <PaymentElement
              options={{ layout: "accordion" }}
              onChange={(e) => {
                setError(null)
                setPaymentComplete(e.complete)
              }}
              onLoadError={(e) => {
                setPaymentComplete(false)
                setError(
                  getPaymentErrorMessage(e.error) ??
                    "Could not load the payment methods."
                )
              }}
            />
          </div>
        ) : (
          <SkeletonCardDetails />
        ))}
    </PaymentContainer>
  )
}
