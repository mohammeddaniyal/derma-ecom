import React, { Suspense } from "react"
import { notFound } from "next/navigation"

import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import VariantImageGallery from "@modules/products/components/image-gallery/variant-image-gallery"
import ProductActions from "@modules/products/components/product-actions"
import ProductOnboardingCta from "@modules/products/components/product-onboarding-cta"
import ProductTabs from "@modules/products/components/product-tabs"
import RelatedProducts from "@modules/products/components/related-products"
import ProductInfo from "@modules/products/templates/product-info"
import SkeletonRelatedProducts from "@modules/skeletons/templates/skeleton-related-products"

type ProductTemplateProps = {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  countryCode: string
}

const ProductTemplate: React.FC<ProductTemplateProps> = ({
  product,
  region,
  countryCode,
}) => {
  if (!product || !product.id) {
    return notFound()
  }

  const primaryCategory = product.categories?.[0]

  return (
    <>
      <div
        className="content-container py-6 md:py-10"
        data-testid="product-container"
      >
        <nav aria-label="Breadcrumb" className="mb-5 md:mb-7 text-xs text-ink-muted">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <LocalizedClientLink
                href="/store"
                className="hover:text-ink underline-offset-4 hover:underline"
              >
                All products
              </LocalizedClientLink>
            </li>
            {primaryCategory?.handle && primaryCategory.name && (
              <li className="flex items-center gap-1.5">
                <span aria-hidden="true">/</span>
                <LocalizedClientLink
                  href={`/categories/${primaryCategory.handle}`}
                  className="hover:text-ink underline-offset-4 hover:underline"
                >
                  {primaryCategory.name}
                </LocalizedClientLink>
              </li>
            )}
            <li className="flex items-center gap-1.5" aria-current="page">
              <span aria-hidden="true">/</span>
              <span className="text-ink-secondary">{product.title}</span>
            </li>
          </ol>
        </nav>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
          <div className="lg:col-span-7">
            <VariantImageGallery product={product} />
          </div>

          <div className="flex flex-col gap-6 lg:col-span-5 lg:sticky lg:top-20">
            <ProductOnboardingCta />
            <ProductInfo product={product} />
            <ProductActions product={product} region={region} />

            {product.description && (
              <div className="border-t border-line pt-5">
                <p
                  className="text-sm leading-6 text-ink-secondary whitespace-pre-line sm:text-[15px]"
                  data-testid="product-description"
                >
                  {product.description}
                </p>
              </div>
            )}

            <ProductTabs product={product} />
          </div>
        </div>
      </div>

      <Suspense
        fallback={
          <div className="content-container my-12 md:my-20">
            <SkeletonRelatedProducts />
          </div>
        }
      >
        <RelatedProducts product={product} countryCode={countryCode} />
      </Suspense>
    </>
  )
}

export default ProductTemplate
