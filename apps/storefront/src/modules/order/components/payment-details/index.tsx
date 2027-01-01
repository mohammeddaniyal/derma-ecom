import { getPaymentInfo, isStripeLike } from "@lib/constants"
import { formatSafeDateTime } from "@lib/util/date"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"

type PaymentDetailsProps = {
  order: HttpTypes.StoreOrder
}

const PaymentDetails = ({ order }: PaymentDetailsProps) => {
  const payment = order.payment_collections?.[0]?.payments?.[0]
  const paidAt = formatSafeDateTime(payment?.created_at)

  return (
    <section aria-labelledby="order-payment-heading" className="border-t border-line pt-6">
      <h2
        id="order-payment-heading"
        className="mb-4 font-display text-xl font-semibold tracking-[-0.01em] text-ink"
      >
        Payment
      </h2>
      {payment ? (
        <div className="grid grid-cols-1 gap-6 text-sm sm:grid-cols-3">
          <div className="flex flex-col gap-0.5">
            <p className="mb-1 font-medium text-ink">Payment method</p>
            <p className="text-ink-secondary" data-testid="payment-method">
              {getPaymentInfo(payment.provider_id)?.title ||
                payment.provider_id}
            </p>
          </div>
          <div className="flex flex-col gap-1 sm:col-span-2">
            <p className="font-medium text-ink">Payment details</p>
            <div className="flex flex-wrap items-center gap-2.5 text-ink-secondary">
              <span className="inline-flex h-7 w-fit items-center rounded border border-line bg-surface px-2 text-ink">
                {getPaymentInfo(payment.provider_id)?.icon}
              </span>
              <span className="tabular-nums" data-testid="payment-amount">
                {isStripeLike(payment.provider_id) && payment.data?.card_last4
                  ? `**** **** **** ${String(payment.data.card_last4)}`
                  : `${convertToLocale({
                      amount: payment.amount,
                      currency_code: order.currency_code,
                    })}${paidAt ? ` recorded on ${paidAt}` : " recorded"}`}
              </span>
            </div>
          </div>
        </div>
      ) : (
        <p className="text-sm text-ink-secondary">
          No payment record is available yet.
        </p>
      )}
    </section>
  )
}

export default PaymentDetails
