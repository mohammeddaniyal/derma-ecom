"use client"

import { Table, clx } from "@modules/common/components/ui"
import { updateLineItem } from "@lib/data/cart"
import { notifyCartUpdated } from "@lib/util/cart-events"
import { HttpTypes } from "@medusajs/types"
import CartItemSelect from "@modules/cart/components/cart-item-select"
import ErrorMessage from "@modules/checkout/components/error-message"
import DeleteButton from "@modules/common/components/delete-button"
import LineItemOptions from "@modules/common/components/line-item-options"
import LineItemPrice from "@modules/common/components/line-item-price"
import LineItemUnitPrice from "@modules/common/components/line-item-unit-price"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Spinner from "@modules/common/icons/spinner"
import Thumbnail from "@modules/products/components/thumbnail"
import { useState } from "react"

type ItemProps = {
  item: HttpTypes.StoreCartLineItem
  type?: "full" | "preview"
  layout?: "table" | "card"
  currencyCode: string
}

const Item = ({
  item,
  type = "full",
  layout = "table",
  currencyCode,
}: ItemProps) => {
  const [updating, setUpdating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const changeQuantity = async (quantity: number) => {
    setError(null)
    setUpdating(true)

    await updateLineItem({
      lineId: item.id,
      quantity,
    })
      .then(() => {
        notifyCartUpdated()
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : String(err))
      })
      .finally(() => {
        setUpdating(false)
      })
  }

  const maxQtyFromInventory =
    item.variant?.manage_inventory &&
    !item.variant?.allow_backorder &&
    typeof item.variant?.inventory_quantity === "number"
      ? Math.max(item.variant.inventory_quantity, item.quantity, 1)
      : 10
  const maxQuantity = Math.min(maxQtyFromInventory, 10)
  const qtySelectId = `cart-qty-${layout}-${item.id}`

  if (layout === "card") {
    return (
      <li className="py-4" data-testid="product-row">
        <div className="flex gap-3.5">
          <LocalizedClientLink
            href={`/products/${item.product_handle}`}
            className="block w-20 shrink-0 rounded-lg"
          >
            <Thumbnail
              thumbnail={item.thumbnail}
              images={item.variant?.product?.images}
              alt={item.product_title ?? ""}
              size="square"
            />
          </LocalizedClientLink>

          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <LocalizedClientLink
                  href={`/products/${item.product_handle}`}
                  className="text-sm font-medium text-ink hover:text-accent transition-colors line-clamp-2"
                  data-testid="product-title"
                >
                  {item.product_title}
                </LocalizedClientLink>
                <LineItemOptions
                  variant={item.variant}
                  data-testid="product-variant"
                />
              </div>
              <div className="shrink-0 text-right tabular-nums">
                <LineItemPrice
                  item={item}
                  style="tight"
                  currencyCode={currencyCode}
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-1.5">
                <CartItemSelect
                  id={qtySelectId}
                  name={`quantity-${item.id}`}
                  value={item.quantity}
                  onChange={(value) =>
                    void changeQuantity(parseInt(value.target.value, 10))
                  }
                  aria-label={`Quantity for ${item.product_title ?? "item"}`}
                  disabled={updating}
                  data-testid="product-select-button"
                >
                  {Array.from(
                    { length: Math.max(maxQuantity, 1) },
                    (_, i) => (
                      <option value={i + 1} key={i + 1}>
                        {i + 1}
                      </option>
                    )
                  )}
                </CartItemSelect>
                <DeleteButton
                  id={item.id}
                  aria-label={`Remove ${item.product_title ?? "item"}`}
                  data-testid="product-delete-button"
                />
                {updating && <Spinner />}
              </div>
              <span className="text-xs text-ink-muted tabular-nums whitespace-nowrap">
                <LineItemUnitPrice
                  item={item}
                  style="tight"
                  currencyCode={currencyCode}
                />{" "}
                each
              </span>
            </div>

            <ErrorMessage error={error} data-testid="product-error-message" />
          </div>
        </div>
      </li>
    )
  }

  return (
    <Table.Row className="w-full border-line" data-testid="product-row">
      <Table.Cell className="!pl-0 py-4 pr-3 w-20 align-top">
        <LocalizedClientLink
          href={`/products/${item.product_handle}`}
          className={clx("block rounded-lg", {
            "w-14 sm:w-16": type === "preview",
            "w-20": type === "full",
          })}
        >
          <Thumbnail
            thumbnail={item.thumbnail}
            images={item.variant?.product?.images}
            alt={item.product_title ?? ""}
            size="square"
          />
        </LocalizedClientLink>
      </Table.Cell>

      <Table.Cell className="py-4 pr-3 text-left align-top">
        <LocalizedClientLink
          href={`/products/${item.product_handle}`}
          className="text-sm font-medium text-ink hover:text-accent transition-colors line-clamp-2"
          data-testid="product-title"
        >
          {item.product_title}
        </LocalizedClientLink>
        <LineItemOptions variant={item.variant} data-testid="product-variant" />
      </Table.Cell>

      {type === "full" && (
        <Table.Cell className="py-4 pr-3 align-top">
          <div className="flex items-center gap-1.5">
            <CartItemSelect
              id={qtySelectId}
              name={`quantity-${item.id}`}
              value={item.quantity}
              onChange={(value) =>
                void changeQuantity(parseInt(value.target.value, 10))
              }
              aria-label={`Quantity for ${item.product_title ?? "item"}`}
              disabled={updating}
              data-testid="product-select-button"
            >
              {Array.from(
                { length: Math.max(maxQuantity, 1) },
                (_, i) => (
                  <option value={i + 1} key={i + 1}>
                    {i + 1}
                  </option>
                )
              )}
            </CartItemSelect>
            <DeleteButton
              id={item.id}
              aria-label={`Remove ${item.product_title ?? "item"}`}
              data-testid="product-delete-button"
            />
            {updating && <Spinner />}
          </div>
          <ErrorMessage error={error} data-testid="product-error-message" />
        </Table.Cell>
      )}

      {type === "full" && (
        <Table.Cell className="py-4 pr-3 align-top tabular-nums whitespace-nowrap">
          <LineItemUnitPrice
            item={item}
            style="tight"
            currencyCode={currencyCode}
          />
        </Table.Cell>
      )}

      <Table.Cell className="!pr-0 py-4 text-right align-top tabular-nums whitespace-nowrap">
        <span
          className={clx("flex flex-col items-end gap-0.5", {
            "justify-center": type === "preview",
          })}
        >
          {type === "preview" && (
            <span className="flex items-center gap-x-1 text-xs text-ink-muted whitespace-nowrap">
              <span>{item.quantity}×</span>
              <LineItemUnitPrice
                item={item}
                style="tight"
                currencyCode={currencyCode}
              />
            </span>
          )}
          <LineItemPrice
            item={item}
            style="tight"
            currencyCode={currencyCode}
          />
        </span>
      </Table.Cell>
    </Table.Row>
  )
}

export default Item
