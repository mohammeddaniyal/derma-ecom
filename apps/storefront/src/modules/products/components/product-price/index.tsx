import { clx } from "@modules/common/components/ui"

import { getProductPrice } from "@lib/util/get-product-price"
import {
  formatUnitPrice,
  getProductNetQuantity,
} from "@lib/util/product-details"
import { HttpTypes } from "@medusajs/types"

export default function ProductPrice({
  product,
  variant,
}: {
  product: HttpTypes.StoreProduct
  variant?: HttpTypes.StoreProductVariant
}) {
  const { cheapestPrice, variantPrice } = getProductPrice({
    product,
    variantId: variant?.id,
  })

  const selectedPrice = variant ? variantPrice : cheapestPrice

  if (!selectedPrice) {
    return (
      <div
        className="h-8 w-28 animate-pulse rounded bg-frame motion-reduce:animate-none"
        aria-label="Loading price"
      />
    )
  }

  const netQuantity =
    variant?.title && variant.title.toLowerCase() !== "default variant"
      ? variant.title
      : getProductNetQuantity(product)
  const unitPrice = formatUnitPrice(
    selectedPrice.calculated_price_number,
    netQuantity
  )
  const isSingleVariant = (product.variants?.length ?? 0) === 1

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
        <span
          className={clx(
            "font-display text-2xl font-semibold tracking-[-0.01em] tabular-nums",
            selectedPrice.price_type === "sale"
              ? "text-status-error-fg"
              : "text-ink"
          )}
        >
          {!variant && (
            <span className="mr-1 text-base font-normal text-ink-secondary">
              From
            </span>
          )}
          <span
            data-testid="product-price"
            data-value={selectedPrice.calculated_price_number}
          >
            {selectedPrice.calculated_price}
          </span>
        </span>

        {selectedPrice.price_type === "sale" && (
          <>
            <span
              className="text-sm text-ink-muted line-through tabular-nums"
              data-testid="original-product-price"
              data-value={selectedPrice.original_price_number}
            >
              {selectedPrice.original_price}
            </span>
            <span className="inline-flex items-center rounded-full bg-status-error-bg px-2 py-0.5 text-xs font-medium text-status-error-fg tabular-nums">
              -{selectedPrice.percentage_diff}%
            </span>
          </>
        )}

        {unitPrice && (
          <span
            className="text-xs font-medium text-ink-muted tabular-nums"
            data-testid="product-unit-price"
          >
            ({unitPrice})
          </span>
        )}
      </div>

      {isSingleVariant && netQuantity && (
        <p className="text-xs font-medium text-ink-secondary tabular-nums">
          Pack size: <span className="text-ink">{netQuantity}</span>
        </p>
      )}
    </div>
  )
}
