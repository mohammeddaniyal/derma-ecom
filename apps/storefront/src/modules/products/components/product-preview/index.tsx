import { HttpTypes } from "@medusajs/types"

import { getProductPrice } from "@lib/util/get-product-price"
import { isVariantInStock } from "@lib/util/inventory"
import { getPrimaryConcernLabel } from "@lib/util/label-facets"
import { getProductNetQuantity } from "@lib/util/product-details"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import QuickAddButton from "../quick-add-button"
import Thumbnail from "../thumbnail"
import PreviewPrice from "./price"

export default async function ProductPreview({
  product,
  isFeatured,
  priority = false,
  region: _region,
}: {
  product: HttpTypes.StoreProduct
  isFeatured?: boolean
  priority?: boolean
  region: HttpTypes.StoreRegion
}) {
  const { cheapestPrice } = getProductPrice({
    product,
  })
  const concernLabel = getPrimaryConcernLabel(product.tags)
  const netQuantity = getProductNetQuantity(product)
  const variants = product.variants ?? []
  const singleVariant = variants.length === 1 ? variants[0] : undefined
  const canQuickAdd = Boolean(singleVariant?.id && isVariantInStock(singleVariant))

  return (
    <div
      data-testid="product-wrapper"
      className="flex h-full flex-col gap-3"
    >
      <LocalizedClientLink
        href={`/products/${product.handle}`}
        className="group flex flex-1 flex-col rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
      >
        <Thumbnail
          thumbnail={product.thumbnail}
          images={product.images}
          alt={product.title ?? ""}
          size="full"
          isFeatured={isFeatured}
          priority={priority}
        />
        <div className="mt-3 flex flex-1 flex-col gap-1.5">
          {(concernLabel || netQuantity) && (
            <div className="flex flex-wrap items-center gap-1.5">
              {concernLabel && (
                <span className="inline-flex w-fit items-center rounded-full bg-accent-tint px-2 py-0.5 text-[11px] font-medium leading-4 text-accent-ink">
                  {concernLabel}
                </span>
              )}
              {netQuantity && (
                <span className="text-[11px] font-medium leading-4 text-ink-muted tabular-nums">
                  {netQuantity}
                </span>
              )}
            </div>
          )}
          <p
            className="text-sm font-medium leading-5 text-ink line-clamp-2 transition-colors group-hover:text-accent"
            data-testid="product-title"
          >
            {product.title}
          </p>
          {product.subtitle && (
            <p className="text-xs leading-4 text-ink-secondary line-clamp-1">
              {product.subtitle}
            </p>
          )}
          <div className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-0.5 pt-1">
            {cheapestPrice && <PreviewPrice price={cheapestPrice} />}
          </div>
        </div>
      </LocalizedClientLink>

      {canQuickAdd && singleVariant?.id ? (
        <QuickAddButton
          variantId={singleVariant.id}
          productTitle={product.title ?? "product"}
        />
      ) : singleVariant && !isVariantInStock(singleVariant) ? (
        <span className="inline-flex min-h-[40px] w-full items-center justify-center rounded-md border border-line bg-surface px-3 text-xs font-medium text-ink-muted">
          Out of stock
        </span>
      ) : (
        <LocalizedClientLink
          href={`/products/${product.handle}`}
          className="inline-flex min-h-[40px] w-full items-center justify-center rounded-md border border-line-strong/70 bg-canvas px-3 text-xs font-medium text-ink transition-colors hover:border-accent hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          View options
        </LocalizedClientLink>
      )}
    </div>
  )
}
