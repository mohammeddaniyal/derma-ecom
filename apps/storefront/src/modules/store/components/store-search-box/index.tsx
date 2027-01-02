"use client"

import { MagnifyingGlass, XMarkMini } from "@medusajs/icons"
import { useCallback, useEffect, useRef, useState } from "react"
import { useSearchBox } from "react-instantsearch"

const DEBOUNCE_MS = 250

/**
 * Free-text search over the listing, refining the same InstantSearch state the
 * sidebar filters do.
 */
const StoreSearchBox = () => {
  const timer = useRef<number | undefined>(undefined)
  const [draftInput, setDraftInput] = useState<string | null>(null)

  const queryHook = useCallback(
    (nextQuery: string, search: (value: string) => void) => {
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => {
        search(nextQuery)
        setDraftInput(null)
      }, DEBOUNCE_MS)
    },
    []
  )

  const { query, refine } = useSearchBox({ queryHook })
  const inputValue = draftInput ?? query

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const clear = () => {
    window.clearTimeout(timer.current)
    setDraftInput(null)
    refine("")
  }

  return (
    <div className="mb-5 flex min-h-[48px] items-center gap-x-2.5 rounded-md border border-line-strong/60 bg-canvas px-3.5 transition-colors focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/20">
      <MagnifyingGlass
        aria-hidden="true"
        className="h-4 w-4 shrink-0 text-ink-muted"
      />
      <label htmlFor="store-search-input" className="sr-only">
        Search products
      </label>
      <input
        id="store-search-input"
        name="q"
        type="search"
        value={inputValue}
        onChange={(event) => {
          const next = event.target.value
          setDraftInput(next)
          refine(next)
        }}
        placeholder="Search products"
        className="h-11 w-full bg-transparent text-base text-ink outline-none placeholder:text-ink-muted sm:text-sm [&::-webkit-search-cancel-button]:hidden"
        data-testid="store-search-input"
      />
      {inputValue && (
        <button
          type="button"
          onClick={clear}
          aria-label="Clear search"
          className="inline-flex min-h-[44px] min-w-[44px] -mr-2 shrink-0 items-center justify-center rounded-md text-ink-muted hover:bg-surface hover:text-ink transition-colors"
          data-testid="store-search-clear"
        >
          <XMarkMini aria-hidden="true" />
        </button>
      )}
    </div>
  )
}

export default StoreSearchBox
