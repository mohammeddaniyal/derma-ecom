"use client"

import {
  Dialog,
  DialogPanel,
  DialogTitle,
} from "@headlessui/react"
import { XMark } from "@medusajs/icons"
import clsx from "clsx"
import React from "react"

import { buttonClassName } from "@modules/common/components/ui"

type MobileFilterDrawerProps = {
  isOpen: boolean
  onClose: () => void
  title?: string
  resultCount?: number
  onClearAll?: () => void
  canClearAll?: boolean
  children: React.ReactNode
}

/**
 * Portaled mobile/tablet bottom-sheet filter drawer (< 1024px).
 * Uses `unmount={false}` so InstantSearch filter hooks stay mounted across
 * open/close cycles and active filter state is always preserved.
 */
const MobileFilterDrawer = ({
  isOpen,
  onClose,
  title = "Filters",
  resultCount,
  onClearAll,
  canClearAll = false,
  children,
}: MobileFilterDrawerProps) => {
  const showResultsLabel =
    typeof resultCount === "number"
      ? `Show ${resultCount} ${resultCount === 1 ? "result" : "results"}`
      : "Show results"

  return (
    <Dialog
      open={isOpen}
      unmount={false}
      onClose={onClose}
      className={clsx(
        "relative z-[75]",
        !isOpen && "pointer-events-none invisible"
      )}
    >
      <div
        className={clsx(
          "fixed inset-0 bg-ink/45 backdrop-blur-[1px] transition-opacity duration-200 motion-reduce:transition-none",
          isOpen ? "opacity-100" : "opacity-0"
        )}
        aria-hidden="true"
      />

      <div className="fixed inset-0 flex items-end justify-center overflow-hidden">
        <DialogPanel
          className={clsx(
            "flex max-h-[85dvh] w-full flex-col rounded-t-2xl border-t border-line bg-canvas shadow-xl transition-transform duration-200 motion-reduce:transition-none",
            isOpen ? "translate-y-0" : "translate-y-full"
          )}
          data-testid="mobile-filter-drawer"
        >
          <div className="flex items-center justify-between border-b border-line px-4 py-2">
            <DialogTitle className="font-display text-base font-semibold text-ink">
              {title}
            </DialogTitle>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close filters"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md text-ink-secondary hover:bg-surface hover:text-ink transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              data-testid="close-filter-drawer"
            >
              <XMark aria-hidden="true" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-4">{children}</div>

          <div className="flex items-center gap-3 border-t border-line bg-canvas px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
            {onClearAll && (
              <button
                type="button"
                onClick={onClearAll}
                disabled={!canClearAll}
                className={buttonClassName({
                  variant: "secondary",
                  size: "medium",
                  className: "flex-1",
                })}
                data-testid="mobile-clear-filters"
              >
                Clear all
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className={buttonClassName({
                variant: "accent",
                size: "medium",
                className: "flex-1",
              })}
              data-testid="mobile-show-results"
            >
              {showResultsLabel}
            </button>
          </div>
        </DialogPanel>
      </div>
    </Dialog>
  )
}

export default MobileFilterDrawer
