"use client"

import { addToCart } from "@lib/data/cart"
import { notifyCartUpdated } from "@lib/util/cart-events"
import { clx } from "@modules/common/components/ui"
import { useParams } from "next/navigation"
import { useEffect, useRef, useState } from "react"

type QuickAddButtonProps = {
  variantId: string
  productTitle: string
  disabled?: boolean
  className?: string
}

/**
 * Single-click card quick-add button reusing `addToCart()` with double-click
 * guard, accessible labels, and live header `Bag (N)` synchronization.
 * Always render as a sibling of `<LocalizedClientLink>` (never nested inside `<a>`).
 */
const QuickAddButton = ({
  variantId,
  productTitle,
  disabled = false,
  className,
}: QuickAddButtonProps) => {
  const params = useParams<{ countryCode?: string }>()
  const countryCode = (params?.countryCode ?? "in").toLowerCase()
  const [isAdding, setIsAdding] = useState(false)
  const [status, setStatus] = useState<"idle" | "added" | "error">("idle")
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const addingRef = useRef(false)
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current)
      }
    }
  }, [])

  const handleClick = async () => {
    if (disabled || !variantId || addingRef.current) {
      return
    }

    addingRef.current = true
    setIsAdding(true)
    setStatus("idle")
    setErrorMessage(null)

    try {
      await addToCart({
        variantId,
        quantity: 1,
        countryCode,
      })
      notifyCartUpdated()
      setStatus("added")
      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current)
      }
      resetTimerRef.current = setTimeout(() => setStatus("idle"), 2000)
    } catch (error) {
      setStatus("error")
      setErrorMessage(
        error instanceof Error && error.message
          ? error.message
          : "Could not add item."
      )
    } finally {
      addingRef.current = false
      setIsAdding(false)
    }
  }

  return (
    <div className={clx("flex flex-col gap-1", className)}>
      <button
        type="button"
        onClick={() => void handleClick()}
        disabled={disabled || isAdding}
        aria-label={`Add ${productTitle} to bag`}
        className={clx(
          "inline-flex min-h-[40px] w-full items-center justify-center rounded-md border px-3 text-xs font-medium transition-colors duration-150 motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50",
          status === "added"
            ? "border-status-success-border bg-status-success-bg text-status-success-fg"
            : "border-line-strong/80 bg-canvas text-ink hover:border-accent hover:bg-accent hover:text-white"
        )}
        data-testid="quick-add-button"
      >
        {isAdding ? "Adding..." : status === "added" ? "Added to bag" : "Add to bag"}
      </button>
      {status === "error" && errorMessage && (
        <p role="alert" className="text-[11px] leading-4 text-status-error-fg">
          {errorMessage}
        </p>
      )}
    </div>
  )
}

export default QuickAddButton
