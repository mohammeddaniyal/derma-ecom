import { HttpTypes } from "@medusajs/types"

import { getProductPrice } from "@lib/util/get-product-price"
import { getPrimaryConcernLabel } from "@lib/util/label-facets"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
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

  return (
    <LocalizedClientLink
      href={`/products/${product.handle}`}
      className="group block h-full rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
    >
      <div data-testid="product-wrapper" className="flex h-full flex-col">
        <Thumbnail
          thumbnail={product.thumbnail}
          images={product.images}
          alt={product.title ?? ""}
          size="full"
          isFeatured={isFeatured}
          priority={priority}
        />
        <div className="mt-3 flex flex-1 flex-col gap-1.5">
          {concernLabel && (
            <span className="inline-flex w-fit items-center rounded-full bg-accent-tint px-2 py-0.5 text-[11px] font-medium leading-4 text-accent-ink">
              {concernLabel}
            </span>
          )}
          <p
            className="text-sm font-medium leading-5 text-ink line-clamp-2 transition-colors group-hover:text-accent"
            data-testid="product-title"
          >
            {product.title}
          </p>
          <div className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-0.5 pt-0.5">
            {cheapestPrice && <PreviewPrice price={cheapestPrice} />}
          </div>
        </div>
      </div>
    </LocalizedClientLink>
  )
}
