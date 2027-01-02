"use client"

import { Funnel } from "@medusajs/icons"
import { useId, useState, useSyncExternalStore } from "react"
import {
  Configure,
  InstantSearch,
  useClearRefinements,
  useCurrentRefinements,
  useInstantSearch,
  useSortBy,
} from "react-instantsearch"

import { PRODUCT_INDEX_NAME, searchClient } from "@lib/search-client"
import { buttonClassName } from "@modules/common/components/ui"
import MobileFilterDrawer from "@modules/store/components/mobile-filter-drawer"
import StoreHits from "@modules/store/components/store-hits"
import StoreRefinements from "@modules/store/components/store-refinements"
import { getSortOptions } from "@modules/store/components/store-refinements/attributes"
import StoreSearchBox from "@modules/store/components/store-search-box"

const PRODUCT_LIMIT = 12
const DESKTOP_MEDIA_QUERY = "(min-width: 1024px)"

const subscribeDesktop = (callback: () => void) => {
  const mq = window.matchMedia(DESKTOP_MEDIA_QUERY)
  mq.addEventListener("change", callback)
  return () => mq.removeEventListener("change", callback)
}

const getDesktopSnapshot = () => window.matchMedia(DESKTOP_MEDIA_QUERY).matches
const getDesktopServerSnapshot = () => null

const MobileFilterBar = ({
  currencyCode,
  onOpenDrawer,
}: {
  currencyCode: string
  onOpenDrawer: () => void
}) => {
  const sortSelectId = useId()
  const sortItems = getSortOptions(currencyCode)
  const { currentRefinement, refine: refineSort } = useSortBy({
    items: sortItems,
  })
  const { items } = useCurrentRefinements()
  const activeCount = items.reduce(
    (sum, item) => sum + item.refinements.length,
    0
  )

  return (
    <div className="mb-4 flex items-center gap-3 lg:hidden">
      <button
        type="button"
        onClick={onOpenDrawer}
        className={buttonClassName({
          variant: "secondary",
          size: "medium",
          className: "shrink-0",
        })}
        data-testid="mobile-filter-button"
      >
        <Funnel aria-hidden="true" className="h-4 w-4" />
        <span>Filters</span>
        {activeCount > 0 && (
          <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-accent px-1.5 text-[11px] font-semibold text-white tabular-nums">
            {activeCount}
          </span>
        )}
      </button>

      <div className="relative flex-1 min-w-0">
        <label htmlFor={sortSelectId} className="sr-only">
          Sort products
        </label>
        <select
          id={sortSelectId}
          name="sortBy"
          value={currentRefinement}
          onChange={(event) => refineSort(event.target.value)}
          className="h-11 w-full rounded-md border border-line-strong/70 bg-canvas px-3 text-base text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:text-sm"
          data-testid="mobile-sort-select"
        >
          {sortItems.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}

const StoreMobileDrawer = ({
  currencyCode,
  isOpen,
  onClose,
}: {
  currencyCode: string
  isOpen: boolean
  onClose: () => void
}) => {
  const { results } = useInstantSearch()
  const { canRefine: canClearAll, refine: clearAll } = useClearRefinements()

  return (
    <MobileFilterDrawer
      isOpen={isOpen}
      onClose={onClose}
      resultCount={results?.nbHits}
      onClearAll={clearAll}
      canClearAll={canClearAll}
    >
      <StoreRefinements currencyCode={currencyCode} showSort={false} />
    </MobileFilterDrawer>
  )
}

const StoreTemplate = ({ currencyCode }: { currencyCode: string }) => {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const isDesktop = useSyncExternalStore(
    subscribeDesktop,
    getDesktopSnapshot,
    getDesktopServerSnapshot
  )

  return (
    <div
      className="content-container py-8 md:py-10"
      data-testid="category-container"
    >
      <div className="mb-6 md:mb-8">
        <h1
          className="font-display text-2xl font-semibold tracking-[-0.01em] text-ink md:text-[32px]"
          data-testid="store-page-title"
        >
          All products
        </h1>
      </div>

      <InstantSearch
        indexName={PRODUCT_INDEX_NAME}
        searchClient={searchClient}
        routing
        future={{ preserveSharedStateOnUnmount: true }}
      >
        <Configure hitsPerPage={PRODUCT_LIMIT} />

        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:gap-10">
          {/* Single active refinements tree: desktop sticky rail OR mobile drawer (RSK-01). */}
          <aside
            aria-label="Product filters"
            className="hidden lg:sticky lg:top-20 lg:block lg:w-[240px] lg:shrink-0"
          >
            {isDesktop === true && (
              <StoreRefinements currencyCode={currencyCode} showSort />
            )}
          </aside>

          <div className="w-full min-w-0 flex-1">
            {isDesktop === false && (
              <>
                <MobileFilterBar
                  currencyCode={currencyCode}
                  onOpenDrawer={() => setDrawerOpen(true)}
                />
                <StoreMobileDrawer
                  currencyCode={currencyCode}
                  isOpen={drawerOpen}
                  onClose={() => setDrawerOpen(false)}
                />
              </>
            )}

            <StoreSearchBox />
            <StoreHits
              hitsPerPage={PRODUCT_LIMIT}
              currencyCode={currencyCode}
            />
          </div>
        </div>
      </InstantSearch>
    </div>
  )
}

export default StoreTemplate
