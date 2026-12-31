"use client"

import { Radio, RadioGroup } from "@headlessui/react"
import { CheckCircleSolid, Loader } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useEffect, useMemo, useState } from "react"

import { setShippingMethod } from "@lib/data/cart"
import { calculatePriceForShippingOption } from "@lib/data/fulfillment"
import { resolveCheckoutStep } from "@lib/util/checkout"
import { convertToLocale } from "@lib/util/money"
import ErrorMessage from "@modules/checkout/components/error-message"
import MedusaRadio from "@modules/common/components/radio"
import { Button, clx } from "@modules/common/components/ui"

const PICKUP_OPTION_ON = "__PICKUP_ON"
const PICKUP_OPTION_OFF = "__PICKUP_OFF"

type ShippingProps = {
  cart: HttpTypes.StoreCart
  availableShippingMethods: HttpTypes.StoreCartShippingOption[] | null
}

function formatAddress(address: HttpTypes.StoreCartAddress) {
  if (!address) {
    return ""
  }

  let ret = ""
  if (address.address_1) ret += ` ${address.address_1}`
  if (address.address_2) ret += `, ${address.address_2}`
  if (address.postal_code) ret += `, ${address.postal_code} ${address.city}`
  if (address.country_code) ret += `, ${address.country_code.toUpperCase()}`
  return ret
}

const Shipping: React.FC<ShippingProps> = ({
  cart,
  availableShippingMethods,
}) => {
  const [isLoading, setIsLoading] = useState(false)
  const [calculatedPricesMap, setCalculatedPricesMap] = useState<
    Record<string, number>
  >({})
  const [error, setError] = useState<string | null>(null)
  const [shippingMethodId, setShippingMethodId] = useState<string | null>(
    cart.shipping_methods?.at(-1)?.shipping_option_id || null
  )

  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  const isOpen =
    resolveCheckoutStep(searchParams.get("step"), cart) === "delivery"

  const _shippingMethods = useMemo(
    () =>
      availableShippingMethods?.filter(
        (sm) =>
          (
            sm as unknown as {
              service_zone?: {
                fulfillment_set?: {
                  type?: string
                  location?: { address: HttpTypes.StoreCartAddress }
                }
              }
            }
          ).service_zone?.fulfillment_set?.type !== "pickup"
      ),
    [availableShippingMethods]
  )

  const _pickupMethods = useMemo(
    () =>
      availableShippingMethods?.filter(
        (sm) =>
          (
            sm as unknown as {
              service_zone?: {
                fulfillment_set?: {
                  type?: string
                  location?: { address: HttpTypes.StoreCartAddress }
                }
              }
            }
          ).service_zone?.fulfillment_set?.type === "pickup"
      ),
    [availableShippingMethods]
  )

  const hasPickupOptions = !!_pickupMethods?.length

  const [showPickupOptions, setShowPickupOptions] = useState<string>(() =>
    availableShippingMethods?.some(
      (m) =>
        m.id === cart.shipping_methods?.at(-1)?.shipping_option_id &&
        (
          m as unknown as {
            service_zone?: { fulfillment_set?: { type?: string } }
          }
        ).service_zone?.fulfillment_set?.type === "pickup"
    )
      ? PICKUP_OPTION_ON
      : PICKUP_OPTION_OFF
  )

  const calculatedMethods = useMemo(
    () => _shippingMethods?.filter((sm) => sm.price_type === "calculated") ?? [],
    [_shippingMethods]
  )
  const [settledPricesForKey, setSettledPricesForKey] = useState<string | null>(
    null
  )
  const calculatedKey = `${cart.id}:${calculatedMethods.map((m) => m.id).join(",")}`
  const isLoadingPrices =
    calculatedMethods.length > 0 && settledPricesForKey !== calculatedKey

  useEffect(() => {
    if (!calculatedMethods.length) {
      return
    }

    let cancelled = false
    Promise.allSettled(
      calculatedMethods.map((sm) =>
        calculatePriceForShippingOption(sm.id, cart.id)
      )
    ).then((res) => {
      if (cancelled) {
        return
      }
      const pricesMap: Record<string, number> = {}
      res
        .filter((r) => r.status === "fulfilled")
        .forEach((p) => {
          if (p.value?.id) {
            pricesMap[p.value.id] = p.value.amount ?? 0
          }
        })

      setCalculatedPricesMap(pricesMap)
      setSettledPricesForKey(calculatedKey)
    })

    return () => {
      cancelled = true
    }
  }, [calculatedMethods, calculatedKey, cart.id])

  const handleEdit = () => {
    setError(null)
    router.push(pathname + "?step=delivery", { scroll: false })
  }

  const handleSubmit = () => {
    setError(null)
    router.push(pathname + "?step=payment", { scroll: false })
  }

  const handleSetShippingMethod = async (
    id: string,
    variant: "shipping" | "pickup"
  ) => {
    setError(null)
    setShowPickupOptions(
      variant === "pickup" ? PICKUP_OPTION_ON : PICKUP_OPTION_OFF
    )

    let currentId: string | null = null
    setIsLoading(true)
    setShippingMethodId((prev) => {
      currentId = prev
      return id
    })

    await setShippingMethod({ cartId: cart.id, shippingMethodId: id })
      .catch((err) => {
        setShippingMethodId(currentId)
        setError(err instanceof Error ? err.message : String(err))
      })
      .finally(() => {
        setIsLoading(false)
      })
  }

  const stepComplete = !isOpen && (cart.shipping_methods?.length ?? 0) > 0

  return (
    <section
      aria-labelledby="checkout-delivery-heading"
      className="border-b border-line pb-8"
    >
      <div className="mb-5 flex items-center justify-between gap-4">
        <h2
          id="checkout-delivery-heading"
          className={clx(
            "flex items-center gap-2 font-display text-xl font-semibold tracking-[-0.01em]",
            !isOpen && !stepComplete ? "text-ink-muted" : "text-ink"
          )}
        >
          <span>2. Delivery</span>
          {stepComplete && (
            <CheckCircleSolid
              aria-hidden="true"
              className="h-5 w-5 text-status-success-fg"
            />
          )}
        </h2>
        {!isOpen &&
          cart.shipping_address &&
          cart.billing_address &&
          cart.email && (
            <button
              type="button"
              onClick={handleEdit}
              className="inline-flex min-h-[44px] items-center px-2 text-sm font-medium text-accent hover:text-accent-hover underline-offset-4 hover:underline"
              data-testid="edit-delivery-button"
            >
              Edit
            </button>
          )}
      </div>

      {isOpen ? (
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-1">
            <p className="text-sm font-medium text-ink">Shipping method</p>
            <p className="text-sm text-ink-secondary">
              Select a delivery option for this order.
            </p>
          </div>

          <div
            className="flex flex-col gap-2.5"
            data-testid="delivery-options-container"
          >
            {hasPickupOptions && (
              <RadioGroup
                value={showPickupOptions}
                onChange={() => {
                  const id = _pickupMethods?.find(
                    (option) => !option.insufficient_inventory
                  )?.id
                  if (id) {
                    void handleSetShippingMethod(id, "pickup")
                  }
                }}
              >
                <Radio
                  value={PICKUP_OPTION_ON}
                  data-testid="delivery-option-radio"
                  className={clx(
                    "flex min-h-[56px] cursor-pointer items-center justify-between gap-4 rounded-lg border px-4 py-3 text-sm transition-colors",
                    showPickupOptions === PICKUP_OPTION_ON
                      ? "border-accent bg-accent-tint/50"
                      : "border-line bg-canvas hover:border-line-strong"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <MedusaRadio
                      checked={showPickupOptions === PICKUP_OPTION_ON}
                    />
                    <span className="font-medium text-ink">
                      Pick up your order
                    </span>
                  </div>
                  <span className="text-ink-muted">—</span>
                </Radio>
              </RadioGroup>
            )}

            <RadioGroup
              value={shippingMethodId}
              onChange={(v) => {
                if (v) {
                  void handleSetShippingMethod(v, "shipping")
                }
              }}
              className="flex flex-col gap-2.5"
            >
              {_shippingMethods?.map((option) => {
                const isDisabled =
                  option.price_type === "calculated" &&
                  !isLoadingPrices &&
                  typeof calculatedPricesMap[option.id] !== "number"
                const isSelected = option.id === shippingMethodId

                return (
                  <Radio
                    key={option.id}
                    value={option.id}
                    data-testid="delivery-option-radio"
                    disabled={isDisabled}
                    className={clx(
                      "flex min-h-[56px] cursor-pointer items-center justify-between gap-4 rounded-lg border px-4 py-3 text-sm transition-colors",
                      isSelected
                        ? "border-accent bg-accent-tint/50"
                        : "border-line bg-canvas hover:border-line-strong",
                      isDisabled && "cursor-not-allowed opacity-50"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <MedusaRadio checked={isSelected} />
                      <span className="font-medium text-ink">{option.name}</span>
                    </div>
                    <span className="shrink-0 font-medium text-ink tabular-nums">
                      {option.price_type === "flat" ? (
                        convertToLocale({
                          amount: option.amount ?? 0,
                          currency_code: cart.currency_code,
                        })
                      ) : typeof calculatedPricesMap[option.id] ===
                        "number" ? (
                        convertToLocale({
                          amount: calculatedPricesMap[option.id],
                          currency_code: cart.currency_code,
                        })
                      ) : isLoadingPrices ? (
                        <Loader className="animate-spin" aria-label="Loading price" />
                      ) : (
                        "—"
                      )}
                    </span>
                  </Radio>
                )
              })}
            </RadioGroup>
          </div>

          {showPickupOptions === PICKUP_OPTION_ON && (
            <div className="flex flex-col gap-3">
              <p className="text-sm font-medium text-ink">Pickup location</p>
              <RadioGroup
                value={shippingMethodId}
                onChange={(v) => {
                  if (v) {
                    void handleSetShippingMethod(v, "pickup")
                  }
                }}
                className="flex flex-col gap-2.5"
              >
                {_pickupMethods?.map((option) => {
                  const isSelected = option.id === shippingMethodId
                  return (
                    <Radio
                      key={option.id}
                      value={option.id}
                      disabled={option.insufficient_inventory}
                      data-testid="delivery-option-radio"
                      className={clx(
                        "flex min-h-[56px] cursor-pointer items-center justify-between gap-4 rounded-lg border px-4 py-3 text-sm transition-colors",
                        isSelected
                          ? "border-accent bg-accent-tint/50"
                          : "border-line bg-canvas hover:border-line-strong",
                        option.insufficient_inventory &&
                          "cursor-not-allowed opacity-50"
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <MedusaRadio checked={isSelected} />
                        <div className="flex flex-col gap-0.5">
                          <span className="font-medium text-ink">
                            {option.name}
                          </span>
                          <span className="text-xs text-ink-secondary">
                            {formatAddress(
                              (
                                option as unknown as {
                                  service_zone?: {
                                    fulfillment_set?: {
                                      location?: {
                                        address: HttpTypes.StoreCartAddress
                                      }
                                    }
                                  }
                                }
                              ).service_zone?.fulfillment_set?.location
                                ?.address as HttpTypes.StoreCartAddress
                            )}
                          </span>
                        </div>
                      </div>
                      <span className="shrink-0 font-medium text-ink tabular-nums">
                        {convertToLocale({
                          amount: option.amount ?? 0,
                          currency_code: cart.currency_code,
                        })}
                      </span>
                    </Radio>
                  )
                })}
              </RadioGroup>
            </div>
          )}

          <ErrorMessage
            error={error}
            data-testid="delivery-option-error-message"
          />

          <div>
            <Button
              type="button"
              variant="accent"
              size="large"
              className="w-full sm:w-auto"
              onClick={handleSubmit}
              isLoading={isLoading}
              disabled={!cart.shipping_methods?.[0]}
              data-testid="submit-delivery-option-button"
            >
              Continue to payment
            </Button>
          </div>
        </div>
      ) : (cart.shipping_methods?.length ?? 0) > 0 ? (
        <div className="flex flex-col gap-0.5 text-sm">
          <p className="mb-1 font-medium text-ink">Method</p>
          <p className="text-ink-secondary tabular-nums">
            {cart.shipping_methods!.at(-1)!.name}{" "}
            {convertToLocale({
              amount: cart.shipping_methods!.at(-1)!.amount ?? 0,
              currency_code: cart.currency_code,
            })}
          </p>
        </div>
      ) : null}
    </section>
  )
}

export default Shipping
