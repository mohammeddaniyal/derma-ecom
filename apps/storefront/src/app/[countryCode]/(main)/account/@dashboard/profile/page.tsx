import { Metadata } from "next"
import { notFound } from "next/navigation"

import { retrieveCustomer } from "@lib/data/customer"
import { listRegions } from "@lib/data/regions"
import { STORE_NAME } from "@lib/util/site"
import ProfileBillingAddress from "@modules/account/components/profile-billing-address"
import ProfileEmail from "@modules/account/components/profile-email"
import ProfileName from "@modules/account/components/profile-name"
import ProfilePhone from "@modules/account/components/profile-phone"

export const metadata: Metadata = {
  title: "Profile",
  description: `View and edit your ${STORE_NAME} profile.`,
}

export default async function Profile() {
  const customer = await retrieveCustomer()
  const regions = await listRegions()

  if (!customer || !regions) {
    notFound()
  }

  return (
    <div className="w-full" data-testid="profile-page-wrapper">
      <div className="mb-8 flex flex-col gap-2 border-b border-line pb-5">
        <h1 className="font-display text-2xl font-semibold tracking-[-0.015em] text-ink md:text-[32px]">
          Profile
        </h1>
        <p className="text-sm leading-6 text-ink-secondary sm:text-base">
          View and update your name, phone number, and billing address.
        </p>
      </div>
      <div className="flex w-full flex-col gap-8">
        <ProfileName customer={customer} />
        <div className="h-px w-full bg-line" />
        <ProfileEmail customer={customer} />
        <div className="h-px w-full bg-line" />
        <ProfilePhone customer={customer} />
        <div className="h-px w-full bg-line" />
        {/* ProfilePassword intentionally deferred pending D-06 / D-09 */}
        <ProfileBillingAddress customer={customer} regions={regions} />
      </div>
    </div>
  )
}
