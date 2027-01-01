import { Metadata } from "next"
import { notFound } from "next/navigation"

import { retrieveCustomer } from "@lib/data/customer"
import { getRegion } from "@lib/data/regions"
import AddressBook from "@modules/account/components/address-book"

export const metadata: Metadata = {
  title: "Addresses",
  description: "View and manage your saved shipping addresses.",
}

export default async function Addresses(props: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params
  const customer = await retrieveCustomer()
  const region = await getRegion(countryCode)

  if (!customer || !region) {
    notFound()
  }

  return (
    <div className="w-full" data-testid="addresses-page-wrapper">
      <div className="mb-8 flex flex-col gap-2 border-b border-line pb-5">
        <h1 className="font-display text-2xl font-semibold tracking-[-0.015em] text-ink md:text-[32px]">
          Shipping addresses
        </h1>
        <p className="text-sm leading-6 text-ink-secondary sm:text-base">
          Manage your saved addresses for faster checkout.
        </p>
      </div>
      <AddressBook customer={customer} region={region} />
    </div>
  )
}
