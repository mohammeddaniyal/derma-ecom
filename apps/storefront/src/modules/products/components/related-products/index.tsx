import { listProducts } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import { HttpTypes } from "@medusajs/types"
import ProductPreview from "../product-preview"

const COMPLEMENTARY_CATEGORY_ORDER: Record<string, string[]> = {
  cleansers: ["serums", "moisturizers", "sun-protection", "lip-care"],
  serums: ["moisturizers", "sun-protection", "cleansers", "lip-care"],
  moisturizers: ["cleansers", "serums", "sun-protection", "lip-care"],
  "sun-protection": ["cleansers", "serums", "moisturizers", "lip-care"],
  "lip-care": ["moisturizers", "cleansers", "sun-protection", "serums"],
}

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
    limit: 12,
    fields:
      "*variants.calculated_price,+variants.inventory_quantity,*categories,*tags",
  }

  if (hasCollection && product.collection_id) {
    queryParams.collection_id = [product.collection_id]
  } else if (tagIds.length) {
    queryParams.tag_id = tagIds
  } else if (categoryIds.length) {
    queryParams.category_id = categoryIds
  }

  const primaryCategoryHandle =
    product.categories?.[0]?.handle?.toLowerCase() ?? ""
  const preferredOrder =
    COMPLEMENTARY_CATEGORY_ORDER[primaryCategoryHandle] ?? []

  const getRank = (candidate: HttpTypes.StoreProduct): number => {
    const candidateHandle =
      candidate.categories?.[0]?.handle?.toLowerCase() ?? ""
    if (!preferredOrder.length) {
      return 0
    }
    const idx = preferredOrder.indexOf(candidateHandle)
    if (idx !== -1) {
      return idx
    }
    return candidateHandle === primaryCategoryHandle
      ? preferredOrder.length + 1
      : preferredOrder.length
  }

  const products = await listProducts({
    queryParams,
    countryCode,
  })
    .then(({ response }) =>
      response.products
        .filter((responseProduct) => responseProduct.id !== product.id)
        .sort((a, b) => getRank(a) - getRank(b))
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
        Complete the routine
      </h2>

      <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-5 md:grid-cols-3 xl:grid-cols-4">
        {products.map((item) => (
          <li key={item.id} className="h-full">
            <ProductPreview region={region} product={item} />
          </li>
        ))}
      </ul>
    </section>
  )
}
