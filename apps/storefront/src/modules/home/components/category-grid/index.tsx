import { HttpTypes } from "@medusajs/types"
import Image from "next/image"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import PlaceholderImage from "@modules/common/icons/placeholder-image"

type CategoryGridProps = {
  categories: HttpTypes.StoreProductCategory[]
}

const CategoryGrid = ({ categories }: CategoryGridProps) => {
  const topCategories = categories
    .filter(
      (category) =>
        !category.parent_category_id &&
        category.handle &&
        (category as { is_active?: boolean }).is_active !== false
    )
    .slice(0, 8)

  if (!topCategories.length) {
    return null
  }

  return (
    <section
      id="categories"
      aria-labelledby="categories-heading"
      className="content-container py-12 md:py-16 lg:py-20"
    >
      <div className="mb-6 flex items-end justify-between gap-4 md:mb-8">
        <h2
          id="categories-heading"
          className="font-display text-2xl font-semibold tracking-[-0.01em] text-ink md:text-[28px]"
        >
          Shop by category
        </h2>
        <LocalizedClientLink
          href="/store"
          className="inline-flex min-h-[44px] shrink-0 items-center text-sm font-medium text-accent hover:text-accent-hover underline-offset-4 hover:underline"
        >
          View all
        </LocalizedClientLink>
      </div>

      <ul
        className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 no-scrollbar sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 sm:pb-0 md:grid-cols-3 lg:grid-cols-5"
        data-testid="home-categories-grid"
      >
        {topCategories.map((category) => {
          const previewImage = category.products?.find(
            (product) => product?.thumbnail
          )?.thumbnail

          return (
            <li
              key={category.id}
              className="w-[58vw] max-w-[240px] shrink-0 snap-start sm:w-auto sm:max-w-none"
            >
              <LocalizedClientLink
                href={`/categories/${category.handle}`}
                className="group flex flex-col gap-3 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                data-testid="home-category-card"
              >
                <div className="relative aspect-square w-full overflow-hidden rounded-lg border border-line/70 bg-frame transition-colors duration-150 motion-reduce:transition-none group-hover:border-line-strong">
                  {previewImage ? (
                    <Image
                      src={previewImage}
                      alt=""
                      fill
                      quality={75}
                      sizes="(max-width: 639px) 58vw, (max-width: 767px) 46vw, 23vw"
                      className="object-contain object-center p-4 mix-blend-multiply"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-ink-muted">
                      <PlaceholderImage size={24} />
                    </div>
                  )}
                </div>
                <span className="text-sm font-medium text-ink transition-colors group-hover:text-accent">
                  {category.name}
                </span>
              </LocalizedClientLink>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default CategoryGrid
