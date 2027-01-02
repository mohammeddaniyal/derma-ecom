"use client"

import { ArrowRightOnRectangle } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import { clx } from "@modules/common/components/ui"
import { useParams, usePathname } from "next/navigation"

import { signout } from "@lib/data/customer"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

const NAV_ITEMS = [
  { href: "/account", label: "Overview", testId: "overview-link" },
  { href: "/account/profile", label: "Profile", testId: "profile-link" },
  { href: "/account/addresses", label: "Addresses", testId: "addresses-link" },
  { href: "/account/orders", label: "Orders", testId: "orders-link" },
] as const

const AccountNav = ({
  customer,
}: {
  customer: HttpTypes.StoreCustomer | null
}) => {
  const route = usePathname()
  const { countryCode } = useParams() as { countryCode: string }

  const handleLogout = async () => {
    await signout(countryCode)
  }

  const currentSubpath = route?.replace(new RegExp(`^/${countryCode}`), "") ?? ""

  return (
    <nav aria-label="Account sections">
      {/* Mobile / tablet horizontal tab bar (< 1024px) */}
      <div className="lg:hidden" data-testid="mobile-account-nav">
        {customer?.first_name && (
          <p className="mb-3 font-display text-lg font-semibold text-ink">
            Hello, {customer.first_name}
          </p>
        )}
        <div className="-mx-4 flex items-center gap-1.5 overflow-x-auto border-b border-line px-4 pb-3 no-scrollbar sm:mx-0 sm:px-0">
          {NAV_ITEMS.map((item) => {
            const active = currentSubpath === item.href
            return (
              <LocalizedClientLink
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                data-testid={item.testId}
                className={clx(
                  "inline-flex min-h-[44px] shrink-0 items-center rounded-md px-3.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-accent-tint text-accent-ink"
                    : "text-ink-secondary hover:bg-surface hover:text-ink"
                )}
              >
                {item.label}
              </LocalizedClientLink>
            )
          })}
          <button
            type="button"
            onClick={() => void handleLogout()}
            data-testid="logout-button"
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-md px-3.5 text-sm font-medium text-ink-secondary hover:bg-surface hover:text-status-error-fg transition-colors"
          >
            <ArrowRightOnRectangle aria-hidden="true" className="h-4 w-4" />
            <span>Log out</span>
          </button>
        </div>
      </div>

      {/* Desktop vertical sidebar (>= 1024px) */}
      <div className="hidden lg:block" data-testid="account-nav">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.06em] text-ink-muted">
          Account
        </p>
        <ul className="flex flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const active = currentSubpath === item.href
            return (
              <li key={item.href}>
                <LocalizedClientLink
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  data-testid={item.testId}
                  className={clx(
                    "flex min-h-[44px] items-center rounded-md px-3 text-sm font-medium transition-colors",
                    active
                      ? "bg-accent-tint text-accent-ink"
                      : "text-ink-secondary hover:bg-surface hover:text-ink"
                  )}
                >
                  {item.label}
                </LocalizedClientLink>
              </li>
            )
          })}
          <li className="mt-2 border-t border-line pt-2">
            <button
              type="button"
              onClick={() => void handleLogout()}
              data-testid="logout-button"
              className="flex min-h-[44px] w-full items-center gap-2 rounded-md px-3 text-sm font-medium text-ink-secondary hover:bg-surface hover:text-status-error-fg transition-colors"
            >
              <ArrowRightOnRectangle aria-hidden="true" className="h-4 w-4" />
              <span>Log out</span>
            </button>
          </li>
        </ul>
      </div>
    </nav>
  )
}

export default AccountNav
