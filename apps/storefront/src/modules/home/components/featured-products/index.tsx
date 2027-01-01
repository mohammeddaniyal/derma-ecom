import { HttpTypes } from "@medusajs/types"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ProductRail from "@modules/home/components/featured-products/product-rail"
import ProductPreview from "@modules/products/components/product-preview"

export default async function FeaturedProducts({
  collections,
  region,
  fallbackProducts = [],
}: {
  collections: HttpTypes.StoreCollection[]
  region: HttpTypes.StoreRegion
  fallbackProducts?: HttpTypes.StoreProduct[]
}) {
  if (!collections.length) {
    if (!fallbackProducts.length) {
      return null
    }

    return (
      <section
        aria-labelledby="featured-products-heading"
        className="content-container py-12 md:py-16 lg:py-20"
        data-testid="featured-products-fallback"
      >
        <div className="mb-6 flex items-end justify-between gap-4 md:mb-8">
          <h2
            id="featured-products-heading"
            className="font-display text-2xl font-semibold tracking-[-0.01em] text-ink md:text-[28px]"
          >
            Featured products
          </h2>
          <LocalizedClientLink
            href="/store"
            className="inline-flex min-h-[44px] shrink-0 items-center text-sm font-medium text-accent hover:text-accent-hover underline-offset-4 hover:underline"
          >
            View all products
          </LocalizedClientLink>
        </div>
        <ul
          className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-5 md:grid-cols-3 xl:grid-cols-4"
          data-testid="home-products-grid"
        >
          {fallbackProducts.map((product) => (
            <li key={product.id} className="h-full">
              <ProductPreview product={product} region={region} />
            </li>
          ))}
        </ul>
      </section>
    )
  }

  return (
    <div className="flex flex-col">
      {collections.map((collection) => (
        <ProductRail
          key={collection.id}
          collection={collection}
          region={region}
        />
      ))}
    </div>
  )
}
