"use client"

import { MagnifyingGlass } from "@medusajs/icons"
import Link from "next/link"
import { useParams } from "next/navigation"
import { useCallback, useEffect, useRef, useState } from "react"
import {
  Configure,
  InstantSearch,
  useHits,
  useInstantSearch,
  useSearchBox,
} from "react-instantsearch"

import useSearchSettled from "@lib/hooks/use-search-settled"
import useToggleState from "@lib/hooks/use-toggle-state"
import { PRODUCT_INDEX_NAME, searchClient } from "@lib/search-client"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Text } from "@modules/common/components/ui"
import SearchDrawer from "./drawer"
import SearchHit, { ProductHit } from "./hit"

const HITS_PER_PAGE = 8
const DEBOUNCE_MS = 250

const SearchPanel = ({
  currencyCode,
  onNavigate,
}: {
  currencyCode: string
  onNavigate: () => void
}) => {
  const timer = useRef<number | undefined>(undefined)

  const queryHook = useCallback(
    (nextQuery: string, search: (value: string) => void) => {
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => search(nextQuery), DEBOUNCE_MS)
    },
    []
  )

  const { query, refine } = useSearchBox({ queryHook })
  const { items } = useHits<ProductHit>()
  const { status, error } = useInstantSearch()
  const { isSettled } = useSearchSettled()

  const [inputValue, setInputValue] = useState(query)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const hasInput = Boolean(inputValue.trim())
  const isPending = inputValue.trim() !== query.trim()
  const hasResults = Boolean(query.trim()) && items.length > 0

  return (
    <>
      <div className="flex items-center gap-x-3 border-b border-line px-4">
        <MagnifyingGlass className="shrink-0 text-ink-muted" aria-hidden="true" />
        <label htmlFor="global-search-input" className="sr-only">
          Search products
        </label>
        <input
          id="global-search-input"
          name="q"
          type="search"
          value={inputValue}
          onChange={(event) => {
            setInputValue(event.target.value)
            refine(event.target.value)
          }}
          placeholder="Search products"
          autoComplete="off"
          spellCheck={false}
          autoFocus
          className="w-full min-h-[48px] bg-transparent py-3 text-base md:text-sm text-ink outline-none placeholder:text-ink-muted"
          data-testid="search-input"
        />
      </div>

      <div className="flex-1 overflow-y-auto" aria-live="polite">
        {!hasInput ? (
          <Text
            className="px-4 py-8 text-center text-sm text-ink-muted"
            data-testid="search-empty"
          >
            Start typing to search products.
          </Text>
        ) : status === "error" ? (
          <div
            role="alert"
            className="m-4 rounded-md border border-status-error-border bg-status-error-bg px-4 py-3 text-sm text-status-error-fg"
            data-testid="search-error"
          >
            Couldn&apos;t load search results
            {error?.message ? `: ${error.message}` : "."}
          </div>
        ) : !isSettled ? (
          <Text
            className="px-4 py-8 text-center text-sm text-ink-muted"
            data-testid="search-loading"
          >
            Searching&hellip;
          </Text>
        ) : hasResults ? (
          <>
            <ul className="divide-y divide-line/60 py-1" data-testid="search-results">
              {items.map((hit) => (
                <SearchHit
                  key={hit.objectID}
                  hit={hit}
                  currencyCode={currencyCode}
                  onNavigate={onNavigate}
                />
              ))}
            </ul>
            <div className="border-t border-line p-4">
              <LocalizedClientLink
                href={`/search?q=${encodeURIComponent(query.trim())}`}
                onClick={onNavigate}
                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md border border-line-strong text-sm font-medium text-ink hover:bg-surface transition-colors"
              >
                View all results for &quot;{query.trim()}&quot;
              </LocalizedClientLink>
            </div>
          </>
        ) : isPending || !query.trim() ? (
          <Text
            className="px-4 py-8 text-center text-sm text-ink-muted"
            data-testid="search-loading"
          >
            Searching&hellip;
          </Text>
        ) : (
          <Text
            className="px-4 py-8 text-center text-sm text-ink-secondary"
            data-testid="search-no-results"
          >
            No products found for &quot;{query}&quot;.
          </Text>
        )}
      </div>
    </>
  )
}

const Search = ({ currencyCode = "inr" }: { currencyCode?: string }) => {
  const { state: isOpen, open, close } = useToggleState()
  const { countryCode } = useParams<{ countryCode: string }>()

  return (
    <>
      {/* Real link so search works without JavaScript; JS upgrades it to the drawer. */}
      <Link
        href={`/${countryCode}/search`}
        onClick={(event) => {
          event.preventDefault()
          open()
        }}
        aria-label="Search products"
        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md text-ink-secondary hover:bg-surface hover:text-ink transition-colors"
        data-testid="nav-search-button"
      >
        <MagnifyingGlass aria-hidden="true" />
      </Link>

      <SearchDrawer isOpen={isOpen} close={close}>
        <InstantSearch
          indexName={PRODUCT_INDEX_NAME}
          searchClient={searchClient}
          future={{ preserveSharedStateOnUnmount: true }}
        >
          <Configure hitsPerPage={HITS_PER_PAGE} />
          <SearchPanel currencyCode={currencyCode} onNavigate={close} />
        </InstantSearch>
      </SearchDrawer>
    </>
  )
}

export default Search
