import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"

type ShippingDetailsProps = {
  order: HttpTypes.StoreOrder
}

const ShippingDetails = ({ order }: ShippingDetailsProps) => {
  const shippingMethod = order.shipping_methods?.[0] as
    | { name?: string; total?: number | null }
    | undefined

  return (
    <section
      aria-labelledby="order-delivery-heading"
      className="border-t border-line pt-6"
    >
      <h2
        id="order-delivery-heading"
        className="mb-4 font-display text-xl font-semibold tracking-[-0.01em] text-ink"
      >
        Delivery
      </h2>
      <div className="grid grid-cols-1 gap-6 text-sm sm:grid-cols-3">
        <div
          className="flex flex-col gap-0.5"
          data-testid="shipping-address-summary"
        >
          <p className="mb-1 font-medium text-ink">Shipping address</p>
          <p className="text-ink-secondary">
            {order.shipping_address?.first_name}{" "}
            {order.shipping_address?.last_name}
          </p>
          <p className="text-ink-secondary">
            {order.shipping_address?.address_1}
            {order.shipping_address?.address_2
              ? `, ${order.shipping_address.address_2}`
              : ""}
          </p>
          <p className="text-ink-secondary">
            {order.shipping_address?.postal_code},{" "}
            {order.shipping_address?.city}
            {order.shipping_address?.province
              ? `, ${order.shipping_address.province}`
              : ""}
          </p>
          <p className="text-ink-secondary">
            {order.shipping_address?.country_code?.toUpperCase()}
          </p>
        </div>

        <div
          className="flex flex-col gap-0.5"
          data-testid="shipping-contact-summary"
        >
          <p className="mb-1 font-medium text-ink">Contact</p>
          {order.shipping_address?.phone && (
            <p className="text-ink-secondary">
              {order.shipping_address.phone}
            </p>
          )}
          <p className="text-ink-secondary break-all">{order.email}</p>
        </div>

        <div
          className="flex flex-col gap-0.5"
          data-testid="shipping-method-summary"
        >
          <p className="mb-1 font-medium text-ink">Method</p>
          {shippingMethod ? (
            <p className="text-ink-secondary tabular-nums">
              {shippingMethod.name || "Standard shipping"} (
              {convertToLocale({
                amount: shippingMethod.total ?? 0,
                currency_code: order.currency_code,
              })}
              )
            </p>
          ) : (
            <p className="text-ink-secondary">—</p>
          )}
        </div>
      </div>
    </section>
  )
}

export default ShippingDetails
