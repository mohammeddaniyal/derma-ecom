import { Metadata } from "next"
import { notFound } from "next/navigation"

import { listOrders } from "@lib/data/orders"
import OrderOverview from "@modules/account/components/order-overview"
import TransferRequestForm from "@modules/account/components/transfer-request-form"

export const metadata: Metadata = {
  title: "Orders",
  description: "Overview of your previous orders.",
}

export default async function Orders() {
  const orders = await listOrders()

  if (!orders) {
    notFound()
  }

  return (
    <div className="w-full" data-testid="orders-page-wrapper">
      <div className="mb-8 flex flex-col gap-2 border-b border-line pb-5">
        <h1 className="font-display text-2xl font-semibold tracking-[-0.015em] text-ink md:text-[32px]">
          Orders
        </h1>
        <p className="text-sm leading-6 text-ink-secondary sm:text-base">
          View your previous orders and their current status.
        </p>
      </div>
      <OrderOverview orders={orders} />
      <div className="my-8 h-px w-full bg-line" />
      <TransferRequestForm />
    </div>
  )
}
