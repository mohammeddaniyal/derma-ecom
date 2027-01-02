import { ChevronRightMini } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"

import { formatSafeDate } from "@lib/util/date"
import { convertToLocale } from "@lib/util/money"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

type OverviewProps = {
  customer: HttpTypes.StoreCustomer | null
  orders: HttpTypes.StoreOrder[] | null
}

const Overview = ({ customer, orders }: OverviewProps) => {
  const completion = getProfileCompletion(customer)
  const addressCount = customer?.addresses?.length || 0

  return (
    <div className="flex flex-col gap-8" data-testid="overview-page-wrapper">
      <div className="flex flex-col gap-1 border-b border-line pb-5 sm:flex-row sm:items-baseline sm:justify-between">
        <h1
          className="font-display text-2xl font-semibold tracking-[-0.015em] text-ink md:text-[32px]"
          data-testid="welcome-message"
          data-value={customer?.first_name}
        >
          Hello{customer?.first_name ? `, ${customer.first_name}` : ""}
        </h1>
        <p className="text-sm text-ink-secondary">
          Signed in as{" "}
          <span
            className="font-medium text-ink break-all"
            data-testid="customer-email"
            data-value={customer?.email}
          >
            {customer?.email}
          </span>
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-line bg-surface p-5">
          <h2 className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-muted">
            Profile
          </h2>
          <div className="mt-2 flex items-baseline gap-2">
            <span
              className="font-display text-3xl font-semibold text-ink tabular-nums"
              data-testid="customer-profile-completion"
              data-value={completion}
            >
              {completion}%
            </span>
            <span className="text-xs uppercase tracking-[0.06em] text-ink-muted">
              Completed
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-line bg-surface p-5">
          <h2 className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-muted">
            Addresses
          </h2>
          <div className="mt-2 flex items-baseline gap-2">
            <span
              className="font-display text-3xl font-semibold text-ink tabular-nums"
              data-testid="addresses-count"
              data-value={addressCount}
            >
              {addressCount}
            </span>
            <span className="text-xs uppercase tracking-[0.06em] text-ink-muted">
              Saved
            </span>
          </div>
        </div>
      </div>

      <section aria-labelledby="recent-orders-heading" className="flex flex-col gap-4">
        <h2
          id="recent-orders-heading"
          className="font-display text-xl font-semibold tracking-[-0.01em] text-ink"
        >
          Recent orders
        </h2>
        {orders && orders.length > 0 ? (
          <ul className="flex flex-col gap-3" data-testid="orders-wrapper">
            {orders.slice(0, 5).map((order) => (
              <li
                key={order.id}
                data-testid="order-wrapper"
                data-value={order.id}
              >
                <LocalizedClientLink
                  href={`/account/orders/details/${order.id}`}
                  className="group flex items-center justify-between gap-4 rounded-xl border border-line bg-canvas p-4 transition-colors hover:border-line-strong hover:bg-surface"
                  data-testid="open-order-button"
                >
                  <div className="grid flex-1 grid-cols-1 gap-3 text-sm sm:grid-cols-3">
                    <div>
                      <p className="text-xs text-ink-muted">Date placed</p>
                      <p className="font-medium text-ink" data-testid="order-created-date">
                        {formatSafeDate(order.created_at) ?? "—"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-ink-muted">Order number</p>
                      <p
                        className="font-medium text-ink tabular-nums"
                        data-testid="order-id"
                        data-value={order.display_id}
                      >
                        #{order.display_id}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-ink-muted">Total</p>
                      <p
                        className="font-medium text-ink tabular-nums"
                        data-testid="order-amount"
                      >
                        {convertToLocale({
                          amount: order.total,
                          currency_code: order.currency_code,
                        })}
                      </p>
                    </div>
                  </div>
                  <ChevronRightMini
                    aria-hidden="true"
                    className="h-5 w-5 shrink-0 text-ink-muted transition-colors group-hover:text-ink"
                  />
                </LocalizedClientLink>
              </li>
            ))}
          </ul>
        ) : (
          <p
            className="rounded-xl border border-line bg-surface p-6 text-sm text-ink-secondary"
            data-testid="no-orders-message"
          >
            No recent orders yet.
          </p>
        )}
      </section>
    </div>
  )
}

const getProfileCompletion = (customer: HttpTypes.StoreCustomer | null) => {
  if (!customer) {
    return 0
  }

  let count = 0
  if (customer.email) count++
  if (customer.first_name && customer.last_name) count++
  if (customer.phone) count++
  if (customer.addresses?.some((addr) => addr.is_default_billing)) count++

  return (count / 4) * 100
}

export default Overview
