import repeat from "@lib/util/repeat"
import { HttpTypes } from "@medusajs/types"

import Item from "@modules/cart/components/item"
import SkeletonLineItem from "@modules/skeletons/components/skeleton-line-item"
import { Table } from "@modules/common/components/ui"

type ItemsTemplateProps = {
  cart?: HttpTypes.StoreCart
}

const ItemsTemplate = ({ cart }: ItemsTemplateProps) => {
  const items = cart?.items
  const itemCount =
    items?.reduce((sum, item) => sum + (item.quantity ?? 0), 0) ?? 0
  const sortedItems = items
    ? [...items].sort((a, b) =>
        (a.created_at ?? "") > (b.created_at ?? "") ? -1 : 1
      )
    : null

  return (
    <div>
      <div className="mb-4 flex items-baseline justify-between gap-4 border-b border-line pb-4 md:mb-5">
        <h1 className="font-display text-2xl font-semibold tracking-[-0.015em] text-ink md:text-[32px]">
          Shopping bag
        </h1>
        {items && (
          <span className="text-sm text-ink-muted tabular-nums">
            {itemCount} {itemCount === 1 ? "item" : "items"}
          </span>
        )}
      </div>

      {/* Mobile card list (< 768px) so prices never clip horizontally */}
      <ul className="divide-y divide-line md:hidden">
        {sortedItems
          ? sortedItems.map((item) => (
              <Item
                key={item.id}
                item={item}
                layout="card"
                currencyCode={cart?.currency_code ?? "inr"}
              />
            ))
          : repeat(3).map((i) => (
              <li key={i} className="py-4">
                <div className="h-20 w-full animate-pulse rounded-lg bg-frame" />
              </li>
            ))}
      </ul>

      {/* Desktop table (>= 768px) */}
      <div className="hidden md:block">
        <Table>
          <Table.Header className="border-t-0">
            <Table.Row className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-muted">
              <Table.HeaderCell className="!pl-0">Item</Table.HeaderCell>
              <Table.HeaderCell>Details</Table.HeaderCell>
              <Table.HeaderCell>Qty</Table.HeaderCell>
              <Table.HeaderCell>Price</Table.HeaderCell>
              <Table.HeaderCell className="!pr-0 text-right">
                Total
              </Table.HeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {sortedItems
              ? sortedItems.map((item) => (
                  <Item
                    key={item.id}
                    item={item}
                    currencyCode={cart?.currency_code ?? "inr"}
                  />
                ))
              : repeat(3).map((i) => <SkeletonLineItem key={i} />)}
          </Table.Body>
        </Table>
      </div>
    </div>
  )
}

export default ItemsTemplate
