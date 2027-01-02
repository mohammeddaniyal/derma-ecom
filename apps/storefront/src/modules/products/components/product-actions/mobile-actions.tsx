"use client"

import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react"
import { ChevronDown, XMark } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import clsx from "clsx"
import React, { useMemo } from "react"

import useToggleState from "@lib/hooks/use-toggle-state"
import { getProductPrice } from "@lib/util/get-product-price"
import { isSimpleProduct } from "@lib/util/product"
import { buttonClassName } from "@modules/common/components/ui"
import OptionSelect from "./option-select"

type MobileActionsProps = {
  product: HttpTypes.StoreProduct
  variant?: HttpTypes.StoreProductVariant
  options: Record<string, string | undefined>
  updateOptions: (optionId: string, value: string) => void
  isValueAvailable: (optionId: string, value: string) => boolean
  inStock: boolean
  isValidVariant: boolean
  quantity: number
  handleAddToCart: () => void
  isAdding: boolean
  show: boolean
  optionsDisabled: boolean
}

const MobileActions: React.FC<MobileActionsProps> = ({
  product,
  variant,
  options,
  updateOptions,
  isValueAvailable,
  inStock,
  isValidVariant,
  quantity,
  handleAddToCart,
  isAdding,
  show,
  optionsDisabled,
}) => {
  const { state, open, close } = useToggleState()

  const price = getProductPrice({
    product,
    variantId: variant?.id,
  })

  const selectedPrice = useMemo(() => {
    if (!price) {
      return null
    }
    return price.variantPrice || price.cheapestPrice || null
  }, [price])

  const isSimple = isSimpleProduct(product)
  const canPurchase = Boolean(variant && isValidVariant && inStock && !isAdding)
  const selectedLabel =
    variant && isValidVariant
      ? Object.values(options).filter(Boolean).join(" / ")
      : "Select options"

  const ctaLabel = !variant
    ? "Select variant"
    : !isValidVariant
    ? "Unavailable"
    : !inStock
    ? "Out of stock"
    : isAdding
    ? "Adding..."
    : quantity > 1
    ? `Add ${quantity} to bag`
    : "Add to bag"

  return (
    <>
      <div
        aria-hidden={!show}
        inert={!show || undefined}
        className={clsx(
          "fixed inset-x-0 bottom-0 z-50 border-t border-line bg-canvas shadow-[0_-4px_16px_rgba(20,20,19,0.08)] transition-all duration-200 motion-reduce:transition-none lg:hidden",
          show
            ? "visible translate-y-0 opacity-100"
            : "invisible translate-y-full opacity-0 pointer-events-none"
        )}
        data-testid="mobile-actions"
      >
        <div className="content-container flex flex-col gap-2.5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
          <div className="flex items-center justify-between gap-3">
            <span
              className="min-w-0 truncate text-sm font-medium text-ink"
              data-testid="mobile-title"
            >
              {product.title}
            </span>
            {selectedPrice && (
              <div className="flex shrink-0 items-baseline gap-1.5 tabular-nums">
                {selectedPrice.price_type === "sale" && (
                  <span className="text-xs text-ink-muted line-through">
                    {selectedPrice.original_price}
                  </span>
                )}
                <span
                  className={clsx(
                    "font-display text-sm font-semibold",
                    selectedPrice.price_type === "sale"
                      ? "text-status-error-fg"
                      : "text-ink"
                  )}
                >
                  {selectedPrice.calculated_price}
                </span>
              </div>
            )}
          </div>

          <div
            className={clsx(
              "grid gap-2.5",
              isSimple ? "grid-cols-1" : "grid-cols-2"
            )}
          >
            {!isSimple && (
              <button
                type="button"
                onClick={open}
                className={buttonClassName({
                  variant: "secondary",
                  size: "medium",
                  className: "w-full justify-between px-3",
                })}
                data-testid="mobile-actions-button"
              >
                <span className="truncate">{selectedLabel}</span>
                <ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0" />
              </button>
            )}
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={!canPurchase}
              aria-busy={isAdding || undefined}
              className={buttonClassName({
                variant: "accent",
                size: "medium",
                className: "w-full",
              })}
              data-testid="mobile-cart-button"
            >
              {ctaLabel}
            </button>
          </div>
        </div>
      </div>

      <Dialog open={state} onClose={close} className="relative z-[75]">
        <div
          className="fixed inset-0 bg-ink/45 backdrop-blur-[1px]"
          aria-hidden="true"
        />
        <div className="fixed inset-0 flex items-end justify-center overflow-hidden">
          <DialogPanel
            className="flex max-h-[80dvh] w-full flex-col rounded-t-2xl border-t border-line bg-canvas shadow-xl"
            data-testid="mobile-actions-modal"
          >
            <div className="flex items-center justify-between border-b border-line px-4 py-2">
              <DialogTitle className="font-display text-base font-semibold text-ink">
                Select options
              </DialogTitle>
              <button
                type="button"
                onClick={close}
                aria-label="Close options"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md text-ink-secondary hover:bg-surface hover:text-ink transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                data-testid="close-modal-button"
              >
                <XMark aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-4 py-5">
              {(product.variants?.length ?? 0) > 1 && (
                <div className="flex flex-col gap-5">
                  {(product.options || []).map((option) => (
                    <OptionSelect
                      key={option.id}
                      option={option}
                      current={options[option.id]}
                      updateOption={updateOptions}
                      isValueAvailable={(val) =>
                        isValueAvailable(option.id, val)
                      }
                      title={option.title ?? ""}
                      name={`mobile-options[${option.id}]`}
                      disabled={optionsDisabled}
                    />
                  ))}
                </div>
              )}
            </div>
            <div className="border-t border-line px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
              <button
                type="button"
                onClick={close}
                className={buttonClassName({
                  variant: "accent",
                  size: "medium",
                  className: "w-full",
                })}
              >
                Done
              </button>
            </div>
          </DialogPanel>
        </div>
      </Dialog>
    </>
  )
}

export default MobileActions
