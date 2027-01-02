import { extractProductDetails } from "@lib/util/product-details"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

type ProductInfoProps = {
  product: HttpTypes.StoreProduct
}

const ProductInfo = ({ product }: ProductInfoProps) => {
  const details = extractProductDetails(product)
  const visibleConcerns = details.skinConcerns.slice(0, 2)
  const visibleSkinTypes = details.skinTypes.slice(0, 2)

  return (
    <div id="product-info" className="flex flex-col gap-2.5">
      {product.collection?.handle && product.collection.title && (
        <LocalizedClientLink
          href={`/collections/${product.collection.handle}`}
          className="w-fit text-xs font-semibold uppercase tracking-[0.08em] text-accent-ink hover:text-accent underline-offset-4 hover:underline"
        >
          {product.collection.title}
        </LocalizedClientLink>
      )}
      <h1
        className="font-display text-2xl font-semibold leading-[1.2] tracking-[-0.015em] text-ink sm:text-[32px]"
        data-testid="product-title"
      >
        {product.title}
      </h1>
      {product.subtitle && (
        <p className="text-sm leading-6 text-ink-secondary sm:text-[15px]">
          {product.subtitle}
        </p>
      )}
      {(visibleConcerns.length > 0 || visibleSkinTypes.length > 0) && (
        <ul
          className="flex flex-wrap gap-1.5 pt-1"
          aria-label="Key skin profile"
        >
          {visibleConcerns.map((concern) => (
            <li
              key={`concern-${concern}`}
              className="inline-flex items-center rounded-full bg-accent-tint px-2.5 py-0.5 text-xs font-medium text-accent-ink"
            >
              {concern}
            </li>
          ))}
          {visibleSkinTypes.map((skinType) => (
            <li
              key={`skin-type-${skinType}`}
              className="inline-flex items-center rounded-full border border-line bg-surface px-2.5 py-0.5 text-xs font-medium text-ink-secondary"
            >
              {skinType}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default ProductInfo
