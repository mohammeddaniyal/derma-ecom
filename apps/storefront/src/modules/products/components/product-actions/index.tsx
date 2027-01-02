"use client"

import { MinusMini, PlusMini } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import { isEqual } from "lodash"
import { useParams, usePathname, useRouter } from "next/navigation"
import {
  FormEvent,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react"

import { addToCart } from "@lib/data/cart"
import { notifyCartUpdated } from "@lib/util/cart-events"
import {
  clampQuantity,
  getMaxOrderQuantity,
  isVariantInStock,
} from "@lib/util/inventory"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Button } from "@modules/common/components/ui"
import OptionSelect from "@modules/products/components/product-actions/option-select"
import ProductPrice from "../product-price"
import MobileActions from "./mobile-actions"

type ProductActionsProps = {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  disabled?: boolean
}

const subscribeSearch = (onStoreChange: () => void) => {
  window.addEventListener("popstate", onStoreChange)
  return () => window.removeEventListener("popstate", onStoreChange)
}

const getSearchSnapshot = () => window.location.search
const getServerSearchSnapshot = () => ""

const optionsAsKeymap = (
  variantOptions: HttpTypes.StoreProductVariant["options"]
) => {
  return variantOptions?.reduce((acc: Record<string, string>, varopt) => {
    if (varopt.option_id) acc[varopt.option_id] = varopt.value
    return acc
  }, {})
}

const getDefaultVariant = (product: HttpTypes.StoreProduct) =>
  product.variants?.find(isVariantInStock) ?? product.variants?.[0]

export default function ProductActions({
  product,
  disabled,
}: ProductActionsProps) {
  const router = useRouter()
  const pathname = usePathname()
  const quantityInputId = useId()
  const countryCode = useParams().countryCode as string

  const search = useSyncExternalStore(
    subscribeSearch,
    getSearchSnapshot,
    getServerSearchSnapshot
  )

  const [userOptions, setUserOptions] = useState<Record<
    string,
    string | undefined
  > | null>(null)
  const [rawQuantity, setRawQuantity] = useState(1)
  const [isAdding, setIsAdding] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [addedFeedback, setAddedFeedback] = useState<string | null>(null)
  const addingRef = useRef(false)

  const options = useMemo(() => {
    if (userOptions) {
      return userOptions
    }
    const urlVariantId = new URLSearchParams(search).get("v_id")
    const urlVariant = urlVariantId
      ? product.variants?.find((v) => v.id === urlVariantId)
      : undefined
    return (
      optionsAsKeymap(
        (urlVariant ?? getDefaultVariant(product))?.options ?? null
      ) ?? {}
    )
  }, [userOptions, search, product])

  const selectedVariant = useMemo(() => {
    if (!product.variants?.length) {
      return undefined
    }

    return product.variants.find((v) => {
      const variantOptions = optionsAsKeymap(v.options)
      return isEqual(variantOptions, options)
    })
  }, [product.variants, options])

  const isValidVariant = Boolean(selectedVariant)

  const inStock = useMemo(
    () => isVariantInStock(selectedVariant),
    [selectedVariant]
  )

  const maxQuantity = useMemo(
    () => getMaxOrderQuantity(selectedVariant),
    [selectedVariant]
  )

  const quantity = clampQuantity(rawQuantity, maxQuantity)

  const isValueAvailable = useCallback(
    (optionId: string, value: string) => {
      if (!product.variants?.length) {
        return false
      }
      return product.variants.some((variant) => {
        const variantOptions = optionsAsKeymap(variant.options) ?? {}
        if (variantOptions[optionId] !== value) {
          return false
        }
        const otherMatch = Object.entries(options).every(
          ([key, currentVal]) =>
            key === optionId ||
            !currentVal ||
            variantOptions[key] === currentVal
        )
        return otherMatch && isVariantInStock(variant)
      })
    },
    [product.variants, options]
  )

  const setOptionValue = (optionId: string, value: string) => {
    const nextOptions = {
      ...options,
      [optionId]: value,
    }
    setUserOptions(nextOptions)
    setErrorMessage(null)
    setAddedFeedback(null)

    const nextVariant = product.variants?.find((v) =>
      isEqual(optionsAsKeymap(v.options), nextOptions)
    )
    const nextMax = getMaxOrderQuantity(nextVariant)
    if (nextMax > 0 && rawQuantity > nextMax) {
      setRawQuantity(nextMax)
    }

    const params = new URLSearchParams(window.location.search)
    if (nextVariant?.id) {
      params.set("v_id", nextVariant.id)
    } else {
      params.delete("v_id")
    }
    const queryString = params.toString()
    router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
      scroll: false,
    })
  }

  const actionsRef = useRef<HTMLDivElement>(null)
  const [showMobileBar, setShowMobileBar] = useState(false)

  useEffect(() => {
    const element = actionsRef.current
    if (!element || typeof IntersectionObserver === "undefined") {
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        // Show sticky CTA only after the shopper scrolls past the inline form.
        setShowMobileBar(
          !entry.isIntersecting && entry.boundingClientRect.bottom < 0
        )
      },
      { threshold: 0 }
    )

    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const canPurchase =
    Boolean(selectedVariant?.id) &&
    isValidVariant &&
    inStock &&
    maxQuantity > 0 &&
    !disabled &&
    !isAdding

  const handleAddToCart = async () => {
    if (!selectedVariant?.id || !isValidVariant || !inStock || addingRef.current) {
      return
    }

    const qtyToAdd = clampQuantity(rawQuantity, maxQuantity)
    addingRef.current = true
    setIsAdding(true)
    setErrorMessage(null)
    setAddedFeedback(null)

    try {
      await addToCart({
        variantId: selectedVariant.id,
        quantity: qtyToAdd,
        countryCode,
      })
      notifyCartUpdated()
      setAddedFeedback(
        qtyToAdd === 1 ? "Added to bag." : `Added ${qtyToAdd} items to bag.`
      )
    } catch (error) {
      setErrorMessage(
        error instanceof Error && error.message
          ? error.message
          : "Could not add this item to your bag. Please try again."
      )
    } finally {
      addingRef.current = false
      setIsAdding(false)
    }
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void handleAddToCart()
  }

  const showLowStockHint =
    selectedVariant &&
    isValidVariant &&
    inStock &&
    selectedVariant.manage_inventory &&
    !selectedVariant.allow_backorder &&
    typeof selectedVariant.inventory_quantity === "number" &&
    selectedVariant.inventory_quantity <= 5

  const ctaLabel = !selectedVariant
    ? "Unavailable combination"
    : !inStock || maxQuantity === 0
    ? "Out of stock"
    : quantity > 1
    ? `Add ${quantity} to bag`
    : "Add to bag"

  return (
    <div className="flex flex-col gap-5" ref={actionsRef}>
      <ProductPrice product={product} variant={selectedVariant} />

      <form
        method="post"
        action={`/${countryCode}/cart/add`}
        onSubmit={handleSubmit}
        className="flex flex-col gap-5"
        {...{
          toolname: "add_to_cart",
          tooldescription:
            "Add the selected product variant to the shopping cart",
        }}
      >
        <input type="hidden" name="product_id" value={product.id} />
        <input
          type="hidden"
          name="variant_id"
          value={isValidVariant ? (selectedVariant?.id ?? "") : ""}
        />

        {(product.variants?.length ?? 0) > 1 && (
          <div className="flex flex-col gap-4 border-t border-line pt-5">
            {(product.options || []).map((option) => (
              <OptionSelect
                key={option.id}
                option={option}
                current={options[option.id]}
                updateOption={setOptionValue}
                isValueAvailable={(val) => isValueAvailable(option.id, val)}
                title={option.title ?? ""}
                name={`options[${option.id}]`}
                data-testid="product-options"
                disabled={Boolean(disabled) || isAdding}
              />
            ))}
          </div>
        )}

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-4">
            <label
              htmlFor={quantityInputId}
              className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-muted"
            >
              Quantity
            </label>
            {selectedVariant && isValidVariant ? (
              <p
                className={
                  inStock
                    ? "text-xs font-medium text-status-success-fg"
                    : "text-xs font-medium text-status-error-fg"
                }
                data-testid="product-availability"
              >
                {!inStock
                  ? "Out of stock"
                  : showLowStockHint
                  ? `Only ${selectedVariant.inventory_quantity} left`
                  : "In stock"}
              </p>
            ) : (
              <p
                className="text-xs font-medium text-status-error-fg"
                data-testid="product-availability"
              >
                Unavailable combination
              </p>
            )}
          </div>

          <div className="flex items-center gap-3">
            <div
              className="inline-flex h-11 items-center rounded-md border border-line-strong/70 bg-canvas"
              data-testid="quantity-stepper"
            >
              <button
                type="button"
                onClick={() =>
                  setRawQuantity((prev) =>
                    clampQuantity(prev - 1, maxQuantity)
                  )
                }
                disabled={!canPurchase || quantity <= 1}
                aria-label="Decrease quantity"
                className="inline-flex h-11 w-11 items-center justify-center text-ink-secondary transition-colors hover:bg-surface hover:text-ink disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent"
                data-testid="quantity-decrease"
              >
                <MinusMini aria-hidden="true" />
              </button>
              <input
                id={quantityInputId}
                name="quantity"
                type="number"
                inputMode="numeric"
                min={1}
                max={Math.max(1, maxQuantity)}
                value={quantity}
                disabled={!canPurchase}
                onChange={(event) => {
                  const parsed = Number.parseInt(event.target.value, 10)
                  setRawQuantity(clampQuantity(parsed, maxQuantity))
                }}
                aria-label="Quantity"
                className="h-11 w-12 bg-transparent text-center text-base font-medium text-ink tabular-nums outline-none disabled:opacity-50 sm:text-sm [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                data-testid="quantity-input"
              />
              <button
                type="button"
                onClick={() =>
                  setRawQuantity((prev) =>
                    clampQuantity(prev + 1, maxQuantity)
                  )
                }
                disabled={!canPurchase || quantity >= maxQuantity}
                aria-label="Increase quantity"
                className="inline-flex h-11 w-11 items-center justify-center text-ink-secondary transition-colors hover:bg-surface hover:text-ink disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent"
                data-testid="quantity-increase"
              >
                <PlusMini aria-hidden="true" />
              </button>
            </div>

            <Button
              type="submit"
              disabled={!canPurchase}
              variant="accent"
              size="large"
              className="flex-1"
              isLoading={isAdding}
              data-testid="add-product-button"
            >
              {ctaLabel}
            </Button>
          </div>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="rounded-md border border-status-error-border bg-status-error-bg px-3.5 py-2.5 text-sm text-status-error-fg"
            data-testid="add-to-cart-error"
          >
            {errorMessage}
          </div>
        )}

        {addedFeedback && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center justify-between gap-3 rounded-md border border-status-success-border bg-status-success-bg px-3.5 py-2.5 text-sm text-status-success-fg"
            data-testid="add-to-cart-success"
          >
            <span>{addedFeedback}</span>
            <LocalizedClientLink
              href="/cart"
              className="shrink-0 font-medium underline underline-offset-4 hover:opacity-80"
            >
              View bag
            </LocalizedClientLink>
          </div>
        )}
      </form>

      <MobileActions
        product={product}
        variant={selectedVariant}
        options={options}
        updateOptions={setOptionValue}
        isValueAvailable={isValueAvailable}
        inStock={inStock}
        isValidVariant={isValidVariant}
        quantity={quantity}
        handleAddToCart={() => void handleAddToCart()}
        isAdding={isAdding}
        show={showMobileBar}
        optionsDisabled={Boolean(disabled) || isAdding}
      />
    </div>
  )
}
