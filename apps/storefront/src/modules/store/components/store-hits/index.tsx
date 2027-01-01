"use client"

import { XMarkMini } from "@medusajs/icons"
import type { Hit } from "instantsearch.js"
import {
  useClearRefinements,
  useCurrentRefinements,
  useHits,
  useInstantSearch,
} from "react-instantsearch"

import useSearchSettled from "@lib/hooks/use-search-settled"
import { getPrimaryConcernLabel } from "@lib/util/label-facets"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { buttonClassName } from "@modules/common/components/ui"
import QuickAddButton from "@modules/products/components/quick-add-button"
import Thumbnail from "@modules/products/components/thumbnail"
import SkeletonProductGrid from "@modules/skeletons/templates/skeleton-product-grid"
import SearchPagination from "./pagination"
import HitPrice, { HitPricing } from "./price"

type ProductHit = Hit<
  {
    title: string | null
    subtitle?: string | null
    handle: string | null
    thumbnail: string | null
    net_quantity?: string | null
    default_variant_id?: string | null
    variant_count?: number | null
    labels?: string[] | null
  } & HitPricing
>

type StoreHitsProps = {
  hitsPerPage: number
  currencyCode: string
}

const formatActiveFilterLabel = (attribute: string, rawLabel: string) => {
  if (attribute === "labels") {
    const sep = rawLabel.indexOf(":")
    if (sep > 0 && sep < rawLabel.length - 1) {
      const prefix = rawLabel.slice(0, sep).trim()
      const val = rawLabel
        .slice(sep + 1)
        .replace(/[-_]+/g, " ")
        .trim()
        .replace(/\b\w/g, (c) => c.toUpperCase())
      return `${prefix.charAt(0).toUpperCase()}${prefix.slice(1)}: ${val}`
    }
  }
  return rawLabel
}

const StoreHits = ({ hitsPerPage, currencyCode }: StoreHitsProps) => {
  const { items } = useHits<ProductHit>()
  const { status, error, indexUiState, results, refresh } = useInstantSearch()
  const { items: currentRefinementItems, refine: removeRefinement } =
    useCurrentRefinements()
  const { canRefine: canClearFilters, refine: clearFilters } =
    useClearRefinements({ excludedAttributes: [] })
  const { isSearching, hasNoResultsYet } = useSearchSettled()

  const activeChips = currentRefinementItems.flatMap((group) =>
    group.refinements.map((refinement) => ({
      refinement,
      display: formatActiveFilterLabel(
        refinement.attribute,
        String(refinement.label)
      ),
    }))
  )

  const { page, ...refinements } = indexUiState
  const currentPage = (page ?? 1) - 1
  const settledPage = results?.page ?? currentPage
  const hasQuery = Boolean(refinements.query || Object.keys(refinements).length)
  const isPagingOnly =
    currentPage !== settledPage && (!hasQuery || items.length > 0)

  const showSkeleton = hasNoResultsYet || (isSearching && isPagingOnly)
  const resultCount = results?.nbHits

  if (status === "error") {
    return (
      <div
        role="alert"
        className="flex flex-col items-center gap-3 rounded-lg border border-status-error-border bg-status-error-bg px-6 py-12 text-center"
        data-testid="products-error"
      >
        <p className="font-display text-base font-semibold text-status-error-fg">
          Unable to load products
        </p>
        <p className="max-w-md text-sm text-ink-secondary">
          {error?.message
            ? error.message
            : "Please try again in a moment."}
        </p>
        <button
          type="button"
          onClick={() => refresh()}
          className={buttonClassName({ variant: "secondary", size: "medium" })}
        >
          Try again
        </button>
      </div>
    )
  }

  return (
    <>
      {!showSkeleton && (typeof resultCount === "number" || activeChips.length > 0) && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {typeof resultCount === "number" && (
              <p
                aria-live="polite"
                className="text-xs font-medium text-ink-muted tabular-nums"
                data-testid="store-results-count"
              >
                {resultCount} {resultCount === 1 ? "product" : "products"}
              </p>
            )}
            {activeChips.map(({ refinement, display }) => (
              <button
                key={`${refinement.attribute}:${refinement.operator ?? ""}:${refinement.value}`}
                type="button"
                onClick={() => removeRefinement(refinement)}
                aria-label={`Remove filter ${display}`}
                className="inline-flex min-h-[30px] items-center gap-1 rounded-full border border-accent/30 bg-accent-tint px-2.5 text-xs font-medium text-accent-ink transition-colors hover:border-accent"
                data-testid="active-filter-chip"
              >
                <span>{display}</span>
                <XMarkMini aria-hidden="true" className="h-3.5 w-3.5" />
              </button>
            ))}
          </div>
          {canClearFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex min-h-[32px] items-center text-xs font-medium text-accent hover:text-accent-hover underline-offset-4 hover:underline"
              data-testid="reset-filters-link"
            >
              Reset filters
            </button>
          )}
        </div>
      )}

      {showSkeleton ? (
        <SkeletonProductGrid numberOfProducts={hitsPerPage} />
      ) : !items.length ? (
        <div
          className="flex flex-col items-center gap-4 rounded-lg border border-line bg-surface px-6 py-16 text-center"
          data-testid="no-products"
        >
          <p className="font-display text-base font-semibold text-ink">
            No matching products
          </p>
          <p className="max-w-sm text-sm text-ink-secondary">
            Try adjusting your search or clearing active filters to see more
            items.
          </p>
          {canClearFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className={buttonClassName({
                variant: "accent",
                size: "medium",
              })}
              data-testid="empty-clear-filters"
            >
              Clear search &amp; filters
            </button>
          )}
        </div>
      ) : (
        <ul
          className="grid w-full grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-5 md:grid-cols-3 xl:grid-cols-4"
          data-testid="products-list"
        >
          {items.map((hit, index) => {
            if (!hit.handle) {
              return null
            }
            const concernLabel = getPrimaryConcernLabel(hit.labels)
            const canQuickAdd =
              hit.variant_count === 1 && Boolean(hit.default_variant_id)

            return (
              <li key={hit.objectID} className="h-full">
                <div
                  data-testid="product-wrapper"
                  className="flex h-full flex-col gap-3"
                >
                  <LocalizedClientLink
                    href={`/products/${hit.handle}`}
                    className="group flex flex-1 flex-col rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                  >
                    <Thumbnail
                      thumbnail={hit.thumbnail}
                      alt={hit.title ?? ""}
                      size="full"
                      priority={index < 4}
                    />
                    <div className="mt-3 flex flex-1 flex-col gap-1.5">
                      {(concernLabel || hit.net_quantity) && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          {concernLabel && (
                            <span className="inline-flex w-fit items-center rounded-full bg-accent-tint px-2 py-0.5 text-[11px] font-medium leading-4 text-accent-ink">
                              {concernLabel}
                            </span>
                          )}
                          {hit.net_quantity && (
                            <span className="text-[11px] font-medium leading-4 text-ink-muted tabular-nums">
                              {hit.net_quantity}
                            </span>
                          )}
                        </div>
                      )}
                      <p
                        className="text-sm font-medium leading-5 text-ink line-clamp-2 transition-colors group-hover:text-accent"
                        data-testid="product-title"
                      >
                        {hit.title}
                      </p>
                      {hit.subtitle && (
                        <p className="text-xs leading-4 text-ink-secondary line-clamp-1">
                          {hit.subtitle}
                        </p>
                      )}
                      <div className="mt-auto pt-1">
                        <HitPrice hit={hit} currencyCode={currencyCode} />
                      </div>
                    </div>
                  </LocalizedClientLink>

                  {canQuickAdd && hit.default_variant_id ? (
                    <QuickAddButton
                      variantId={hit.default_variant_id}
                      productTitle={hit.title ?? "product"}
                    />
                  ) : (
                    <LocalizedClientLink
                      href={`/products/${hit.handle}`}
                      className="inline-flex min-h-[40px] w-full items-center justify-center rounded-md border border-line-strong/70 bg-canvas px-3 text-xs font-medium text-ink transition-colors hover:border-accent hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                      View options
                    </LocalizedClientLink>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}
      <SearchPagination />
    </>
  )
}

export default StoreHits
