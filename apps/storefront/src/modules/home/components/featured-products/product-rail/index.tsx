import { listProducts } from "@lib/data/products"
import { HttpTypes } from "@medusajs/types"

import InteractiveLink from "@modules/common/components/interactive-link"
import ProductPreview from "@modules/products/components/product-preview"

export default async function ProductRail({
  collection,
  region,
}: {
  collection: HttpTypes.StoreCollection
  region: HttpTypes.StoreRegion
}) {
  const {
    response: { products: pricedProducts },
  } = await listProducts({
    regionId: region.id,
    queryParams: {
      collection_id: collection.id,
      fields: "*variants.calculated_price,+variants.inventory_quantity,*tags",
    },
  })

  const visibleProducts = (pricedProducts ?? []).filter(
    (product) =>
      (product as { status?: string }).status === undefined ||
      (product as { status?: string }).status === "published"
  )

  if (!visibleProducts.length) {
    return null
  }

  const headingId = `collection-heading-${collection.id}`

  return (
    <section
      aria-labelledby={headingId}
      className="content-container py-12 md:py-16 lg:py-20"
    >
      <div className="mb-6 flex items-end justify-between gap-4 md:mb-8">
        <h2
          id={headingId}
          className="font-display text-2xl font-semibold tracking-[-0.01em] text-ink md:text-[28px]"
        >
          {collection.title}
        </h2>
        <InteractiveLink href={`/collections/${collection.handle}`}>
          View all
        </InteractiveLink>
      </div>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-5 md:grid-cols-3 xl:grid-cols-4">
        {visibleProducts.map((product) => (
          <li key={product.id} className="h-full">
            <ProductPreview product={product} region={region} />
          </li>
        ))}
      </ul>
    </section>
  )
}
