import { formatSafeDate } from "@lib/util/date"
import { HttpTypes } from "@medusajs/types"

type OrderDetailsProps = {
  order: HttpTypes.StoreOrder
  showStatus?: boolean
}

const OrderDetails = ({ order, showStatus }: OrderDetailsProps) => {
  const formatStatus = (str?: string | null) => {
    if (!str) {
      return "Pending"
    }
    const formatted = str.split("_").join(" ")
    return formatted.slice(0, 1).toUpperCase() + formatted.slice(1)
  }

  const orderDate = formatSafeDate(order.created_at)

  return (
    <div className="flex flex-col gap-2 text-sm text-ink-secondary">
      <p>
        We have recorded your order details for{" "}
        <span
          className="font-semibold text-ink break-all"
          data-testid="order-email"
        >
          {order.email}
        </span>
        .
      </p>
      {orderDate && (
        <p>
          Order date:{" "}
          <span className="text-ink" data-testid="order-date">
            {orderDate}
          </span>
        </p>
      )}
      <p className="font-medium text-accent-ink">
        Order number:{" "}
        <span className="tabular-nums" data-testid="order-id">
          #{order.display_id}
        </span>
      </p>

      {showStatus && (
        <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
          <p>
            Order status:{" "}
            <span
              className="font-medium text-ink"
              data-testid="order-status"
            >
              {formatStatus(order.fulfillment_status)}
            </span>
          </p>
          <p>
            Payment status:{" "}
            <span
              className="font-medium text-ink"
              data-testid="order-payment-status"
            >
              {formatStatus(order.payment_status)}
            </span>
          </p>
        </div>
      )}
    </div>
  )
}

export default OrderDetails
