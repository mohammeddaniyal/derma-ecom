import { listProducts } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import { HttpTypes } from "@medusajs/types"
import ProductPreview from "../product-preview"

type RelatedProductsProps = {
  product: HttpTypes.StoreProduct
  countryCode: string
}

export default async function RelatedProducts({
  product,
  countryCode,
}: RelatedProductsProps) {
  const hasCollection = Boolean(product.collection_id)
  const tagIds = (product.tags ?? [])
    .map((t) => t.id)
    .filter((id): id is string => Boolean(id))
  const categoryIds = (product.categories ?? [])
    .map((c) => c.id)
    .filter((id): id is string => Boolean(id))

  // Only show related products when backed by a real collection, tag, or category link.
  if (!hasCollection && !tagIds.length && !categoryIds.length) {
    return null
  }

  const region = await getRegion(countryCode)
  if (!region) {
    return null
  }

  const queryParams: HttpTypes.StoreProductListParams = {
    region_id: region.id,
    is_giftcard: false,
    limit: 5,
  }

  if (hasCollection && product.collection_id) {
    queryParams.collection_id = [product.collection_id]
  } else if (tagIds.length) {
    queryParams.tag_id = tagIds
  } else if (categoryIds.length) {
    queryParams.category_id = categoryIds
  }

  const products = await listProducts({
    queryParams,
    countryCode,
  })
    .then(({ response }) =>
      response.products
        .filter((responseProduct) => responseProduct.id !== product.id)
        .slice(0, 4)
    )
    .catch(() => [])

  if (!products.length) {
    return null
  }

  return (
    <section
      aria-labelledby="related-products-heading"
      className="content-container my-14 md:my-20"
      data-testid="related-products-container"
    >
      <h2
        id="related-products-heading"
        className="mb-6 font-display text-2xl font-semibold tracking-[-0.01em] text-ink md:mb-8 md:text-[28px]"
      >
        Related products
      </h2>

      <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-5 md:grid-cols-3 xl:grid-cols-4">
        {products.map((item) => (
          <li key={item.id}>
            <ProductPreview region={region} product={item} />
          </li>
        ))}
      </ul>
    </section>
  )
}
