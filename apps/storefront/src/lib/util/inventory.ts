import { HttpTypes } from "@medusajs/types"

export const MAX_ORDER_LINE_QUANTITY = 10

export const isVariantInStock = (
  variant: HttpTypes.StoreProductVariant | undefined
) =>
  !!variant &&
  (!variant.manage_inventory ||
    !!variant.allow_backorder ||
    (variant.inventory_quantity ?? 0) > 0)

/**
 * Returns the maximum quantity allowed for a cart line based on inventory.
 * Unmanaged or backorder-enabled variants are capped at MAX_ORDER_LINE_QUANTITY.
 */
export const getMaxOrderQuantity = (
  variant: HttpTypes.StoreProductVariant | undefined,
  cap = MAX_ORDER_LINE_QUANTITY
): number => {
  if (!variant || !isVariantInStock(variant)) {
    return 0
  }

  if (!variant.manage_inventory || variant.allow_backorder) {
    return cap
  }

  return Math.min(cap, Math.max(0, variant.inventory_quantity ?? 0))
}

export const clampQuantity = (value: number, maxQuantity: number): number => {
  if (maxQuantity <= 0) {
    return 1
  }
  if (!Number.isFinite(value)) {
    return 1
  }
  return Math.min(maxQuantity, Math.max(1, Math.trunc(value)))
}
