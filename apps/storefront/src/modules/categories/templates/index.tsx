import { notFound } from "next/navigation"
import { Suspense } from "react"

import { OptionValueIds } from "@lib/util/product-option-filters"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import SkeletonProductGrid from "@modules/skeletons/templates/skeleton-product-grid"
import RefinementList from "@modules/store/components/refinement-list"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import PaginatedProducts from "@modules/store/templates/paginated-products"

export default function CategoryTemplate({
  category,
  sortBy,
  page,
  countryCode,
  optionValueIds,
}: {
  category: HttpTypes.StoreProductCategory
  sortBy?: SortOptions
  page?: string
  countryCode: string
  optionValueIds?: OptionValueIds
}) {
  const pageNumber = page ? parseInt(page) : 1
  const sort = sortBy || "created_at"

  if (!category || !countryCode) notFound()

  const parents = [] as HttpTypes.StoreProductCategory[]

  const getParents = (cat: HttpTypes.StoreProductCategory) => {
    if (cat.parent_category) {
      parents.unshift(cat.parent_category)
      getParents(cat.parent_category)
    }
  }

  getParents(category)

  return (
    <div
      className="content-container py-8 md:py-10"
      data-testid="category-container"
    >
      <div className="mb-6 md:mb-8 flex flex-col gap-3">
        <nav aria-label="Breadcrumb" className="text-xs text-ink-muted">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <LocalizedClientLink
                href="/store"
                className="hover:text-ink underline-offset-4 hover:underline"
              >
                All products
              </LocalizedClientLink>
            </li>
            {parents.map((parent) => (
              <li key={parent.id} className="flex items-center gap-1.5">
                <span aria-hidden="true">/</span>
                <LocalizedClientLink
                  className="hover:text-ink underline-offset-4 hover:underline"
                  href={`/categories/${parent.handle}`}
                  data-testid="sort-by-link"
                >
                  {parent.name}
                </LocalizedClientLink>
              </li>
            ))}
            <li className="flex items-center gap-1.5" aria-current="page">
              <span aria-hidden="true">/</span>
              <span className="text-ink-secondary">{category.name}</span>
            </li>
          </ol>
        </nav>

        <h1
          className="font-display text-2xl font-semibold tracking-[-0.01em] text-ink md:text-[32px]"
          data-testid="category-page-title"
        >
          {category.name}
        </h1>

        {category.description && (
          <p className="max-w-2xl text-sm leading-6 text-ink-secondary md:text-base">
            {category.description}
          </p>
        )}

        {category.category_children && category.category_children.length > 0 && (
          <ul className="flex flex-wrap gap-2 pt-1">
            {category.category_children.map((c) => (
              <li key={c.id}>
                <LocalizedClientLink
                  href={`/categories/${c.handle}`}
                  className="inline-flex min-h-[40px] items-center rounded-full border border-line bg-surface px-4 text-xs font-medium text-ink transition-colors hover:border-accent hover:bg-accent-tint hover:text-accent-ink"
                >
                  {c.name}
                </LocalizedClientLink>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:gap-10">
        <RefinementList
          sortBy={sort}
          data-testid="sort-by-container"
          hideOptionsPicker
        />
        <div className="w-full min-w-0 flex-1">
          <Suspense
            fallback={
              <SkeletonProductGrid
                numberOfProducts={category.products?.length ?? 8}
              />
            }
          >
            <PaginatedProducts
              sortBy={sort}
              page={pageNumber}
              categoryId={category.id}
              countryCode={countryCode}
              optionValueIds={optionValueIds}
            />
          </Suspense>
        </div>
      </div>
    </div>
  )
}
