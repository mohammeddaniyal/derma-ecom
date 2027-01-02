"use client"

import { usePagination } from "react-instantsearch"

import { clx } from "@modules/common/components/ui"

const SearchPagination = () => {
  const { pages, currentRefinement, nbPages, refine } = usePagination({
    padding: 2,
  })

  if (nbPages <= 1) {
    return null
  }

  const renderPage = (page: number) => {
    const isCurrent = page === currentRefinement

    return (
      <button
        key={page}
        type="button"
        aria-current={isCurrent ? "page" : undefined}
        aria-label={`Page ${page + 1}`}
        className={clx(
          "inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border text-sm font-medium tabular-nums transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
          isCurrent
            ? "border-accent bg-accent-tint text-accent-ink"
            : "border-transparent text-ink-secondary hover:border-line hover:bg-surface hover:text-ink"
        )}
        disabled={isCurrent}
        onClick={() => refine(page)}
      >
        {page + 1}
      </button>
    )
  }

  const renderEllipsis = (key: string) => (
    <span
      key={key}
      aria-hidden="true"
      className="inline-flex min-h-[44px] min-w-[28px] items-center justify-center text-sm text-ink-muted"
    >
      …
    </span>
  )

  const lastPage = nbPages - 1

  return (
    <nav
      aria-label="Pagination"
      className="mt-12 flex w-full justify-center"
    >
      <div
        className="flex flex-wrap items-center justify-center gap-1.5"
        data-testid="product-pagination"
      >
        {!pages.includes(0) && renderPage(0)}
        {!pages.includes(0) && !pages.includes(1) && renderEllipsis("start")}
        {pages.map(renderPage)}
        {!pages.includes(lastPage) &&
          !pages.includes(lastPage - 1) &&
          renderEllipsis("end")}
        {!pages.includes(lastPage) && renderPage(lastPage)}
      </div>
    </nav>
  )
}

export default SearchPagination
