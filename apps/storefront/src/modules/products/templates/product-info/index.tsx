import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

type ProductInfoProps = {
  product: HttpTypes.StoreProduct
}

const ProductInfo = ({ product }: ProductInfoProps) => {
  return (
    <div id="product-info" className="flex flex-col gap-2">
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
    </div>
  )
}

export default ProductInfo
