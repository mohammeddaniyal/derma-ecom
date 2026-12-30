import { Metadata } from "next"
import { notFound } from "next/navigation"

import { listProducts } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { buttonClassName } from "@modules/common/components/ui"
import ProductPreview from "@modules/products/components/product-preview"
import SearchForm from "@modules/search/components/search-form"

const RESULT_LIMIT = 24

type Props = {
  params: Promise<{ countryCode: string }>
  searchParams: Promise<{ q?: string | string[] }>
}

const getQuery = (q?: string | string[]) =>
  (Array.isArray(q) ? q[0] : q)?.trim().slice(0, 200) ?? ""

export async function generateMetadata(props: Props): Promise<Metadata> {
  const query = getQuery((await props.searchParams).q)
  return {
    title: query ? `Search results for "${query}"` : "Search",
    robots: { index: false, follow: true },
  }
}

export default async function SearchPage(props: Props) {
  const { countryCode } = await props.params
  const query = getQuery((await props.searchParams).q)

  const region = await getRegion(countryCode)
  if (!region) {
    notFound()
  }

  const { response } = query
    ? await listProducts({
        countryCode,
        queryParams: { q: query, limit: RESULT_LIMIT },
      })
    : { response: { products: [], count: 0 } }

  return (
    <div
      className="content-container py-8 md:py-10"
      data-testid="search-container"
    >
      <h1 className="font-display mb-6 text-2xl font-semibold tracking-[-0.01em] text-ink md:text-[32px]">
        {query ? `Search results for "${query}"` : "Search"}
      </h1>
      <SearchForm
        countryCode={countryCode}
        defaultValue={query}
        className="mb-8 max-w-xl"
      />
      {query && (
        <p
          aria-live="polite"
          className="mb-5 text-xs text-ink-muted tabular-nums"
        >
          {response.count} {response.count === 1 ? "product" : "products"} found
        </p>
      )}
      {query && response.products.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-lg border border-line bg-surface px-6 py-16 text-center">
          <p className="font-display text-base font-semibold text-ink">
            No products matched &ldquo;{query}&rdquo;
          </p>
          <p className="max-w-sm text-sm text-ink-secondary">
            Try a different keyword or browse the full catalogue.
          </p>
          <LocalizedClientLink
            href="/store"
            className={buttonClassName({ variant: "accent", size: "medium" })}
          >
            Browse all products
          </LocalizedClientLink>
        </div>
      ) : (
        <ul
          className="grid w-full grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-5 md:grid-cols-3 xl:grid-cols-4"
          data-testid="search-results"
        >
          {response.products.map((product, index) => (
            <li key={product.id}>
              <ProductPreview
                product={product}
                region={region}
                priority={index < 4}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
