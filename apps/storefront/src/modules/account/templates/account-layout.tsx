import React from "react"

import { HttpTypes } from "@medusajs/types"
import UnderlineLink from "@modules/common/components/interactive-link"
import AccountNav from "../components/account-nav"

interface AccountLayoutProps {
  customer: HttpTypes.StoreCustomer | null
  children: React.ReactNode
}

const AccountLayout: React.FC<AccountLayoutProps> = ({
  customer,
  children,
}) => {
  return (
    <div className="content-container flex-1 py-8 md:py-12" data-testid="account-page">
      <div className="mx-auto flex max-w-5xl flex-col gap-10">
        {customer ? (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-12">
            <aside aria-label="Account navigation">
              <AccountNav customer={customer} />
            </aside>
            <div className="min-w-0 flex-1">{children}</div>
          </div>
        ) : (
          <div className="w-full">{children}</div>
        )}

        <div className="flex flex-col gap-4 border-t border-line pt-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-1">
            <h2 className="font-display text-lg font-semibold text-ink">
              Need assistance?
            </h2>
            <p className="text-sm text-ink-secondary">
              Visit our contact page for support details.
            </p>
          </div>
          <UnderlineLink href="/contact">Contact support</UnderlineLink>
        </div>
      </div>
    </div>
  )
}

export default AccountLayout
