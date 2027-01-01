"use client"

import {
  Popover,
  PopoverButton,
  PopoverPanel,
  Transition,
} from "@headlessui/react"
import { retrieveCart } from "@lib/data/cart"
import { CART_UPDATED_EVENT } from "@lib/util/cart-events"
import { convertToLocale } from "@lib/util/money"
import { ChevronDownMini } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import FreeShippingBar from "@modules/cart/components/free-shipping-bar"
import DeleteButton from "@modules/common/components/delete-button"
import LineItemOptions from "@modules/common/components/line-item-options"
import LineItemPrice from "@modules/common/components/line-item-price"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { buttonClassName } from "@modules/common/components/ui"
import Thumbnail from "@modules/products/components/thumbnail"
import { usePathname } from "next/navigation"
import { Fragment, useEffect, useRef, useState } from "react"

const countItems = (cart?: HttpTypes.StoreCart | null) =>
  cart?.items?.reduce((acc, item) => acc + item.quantity, 0) || 0

const CartDropdown = ({
  cart: serverCart,
}: {
  cart?: HttpTypes.StoreCart | null
}) => {
  // Statically rendered pages can't read the cart cookie, so the cart is loaded in the browser.
  const [clientCart, setClientCart] = useState<HttpTypes.StoreCart | null>(null)
  const cartState = serverCart ?? clientCart
  const [activeTimer, setActiveTimer] = useState<NodeJS.Timeout | undefined>(
    undefined
  )
  const [cartDropdownOpen, setCartDropdownOpen] = useState(false)
  const openedByHoverRef = useRef(false)

  const open = () => setCartDropdownOpen(true)
  const close = () => {
    openedByHoverRef.current = false
    setCartDropdownOpen(false)
  }

  const totalItems = countItems(cartState)
  const subtotal = cartState?.subtotal ?? 0
  const itemRef = useRef<number>(totalItems || 0)

  useEffect(() => {
    if (serverCart) {
      return
    }

    let isInitialLoad = true
    const load = () =>
      retrieveCart()
        .then((cart) => {
          if (isInitialLoad) {
            itemRef.current = countItems(cart)
            isInitialLoad = false
          }
          setClientCart(cart)
        })
        .catch(() => {})

    load()
    window.addEventListener(CART_UPDATED_EVENT, load)
    return () => window.removeEventListener(CART_UPDATED_EVENT, load)
  }, [serverCart])

  const timedOpen = () => {
    open()
    const timer = setTimeout(close, 5000)
    setActiveTimer(timer)
  }

  const openAndCancel = () => {
    if (activeTimer) {
      clearTimeout(activeTimer)
    }
    if (!cartDropdownOpen) {
      openedByHoverRef.current = true
    }
    open()
  }

  const handleToggleClick = () => {
    if (activeTimer) {
      clearTimeout(activeTimer)
    }
    if (openedByHoverRef.current && cartDropdownOpen) {
      openedByHoverRef.current = false
      return
    }
    openedByHoverRef.current = false
    setCartDropdownOpen((prev) => !prev)
  }

  useEffect(() => {
    return () => {
      if (activeTimer) {
        clearTimeout(activeTimer)
      }
    }
  }, [activeTimer])

  const pathname = usePathname()

  // Open bag preview on desktop when items change outside /cart.
  useEffect(() => {
    if (itemRef.current === totalItems) {
      return
    }
    itemRef.current = totalItems
    if (!pathname.includes("/cart")) {
      const openTimer = setTimeout(() => {
        timedOpen()
      }, 0)
      return () => clearTimeout(openTimer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totalItems, pathname])

  return (
    <div
      className="h-full flex items-center z-50"
      onMouseEnter={openAndCancel}
      onMouseLeave={close}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          close()
        }
      }}
    >
      <Popover className="relative h-full flex items-center">
        <div className="flex items-center">
          <LocalizedClientLink
            className="inline-flex min-h-[44px] items-center rounded-md px-2.5 text-sm font-medium text-ink-secondary hover:bg-surface hover:text-ink transition-colors tabular-nums"
            href="/cart"
            data-testid="nav-cart-link"
          >
            {`Bag (${totalItems})`}
          </LocalizedClientLink>
          <PopoverButton
            type="button"
            onClick={handleToggleClick}
            aria-label="Toggle bag preview"
            aria-expanded={cartDropdownOpen}
            className="hidden lg:inline-flex min-h-[44px] min-w-[32px] items-center justify-center rounded-md text-ink-muted hover:bg-surface hover:text-ink transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <ChevronDownMini aria-hidden="true" />
          </PopoverButton>
        </div>
        <Transition
          show={cartDropdownOpen}
          as={Fragment}
          enter="transition ease-out duration-150 motion-reduce:transition-none"
          enterFrom="opacity-0 translate-y-1"
          enterTo="opacity-100 translate-y-0"
          leave="transition ease-in duration-100 motion-reduce:transition-none"
          leaveFrom="opacity-100 translate-y-0"
          leaveTo="opacity-0 translate-y-1"
        >
          <PopoverPanel
            static
            className="hidden lg:block absolute top-[calc(100%+1px)] right-0 w-[400px] rounded-b-lg border border-line bg-canvas text-ink shadow-xl"
            data-testid="nav-cart-dropdown"
          >
            <div className="border-b border-line px-5 py-3.5 flex items-center justify-between">
              <p className="font-display text-sm font-semibold text-ink">
                Your bag
              </p>
              <span className="text-xs text-ink-muted tabular-nums">
                {totalItems} {totalItems === 1 ? "item" : "items"}
              </span>
            </div>
            {cartState && cartState.items?.length ? (
              <>
                <div className="overflow-y-auto max-h-[360px] divide-y divide-line px-5 no-scrollbar">
                  {[...cartState.items]
                    .sort((a, b) =>
                      (a.created_at ?? "") > (b.created_at ?? "") ? -1 : 1
                    )
                    .map((item) => (
                      <div
                        className="grid grid-cols-[72px_1fr] gap-x-4 py-4"
                        key={item.id}
                        data-testid="cart-item"
                      >
                        <LocalizedClientLink
                          href={`/products/${item.product_handle}`}
                          className="w-[72px] shrink-0"
                        >
                          <Thumbnail
                            thumbnail={item.thumbnail}
                            images={item.variant?.product?.images}
                            alt={item.title ?? ""}
                            size="square"
                          />
                        </LocalizedClientLink>
                        <div className="flex flex-col justify-between min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex flex-col min-w-0">
                              <LocalizedClientLink
                                href={`/products/${item.product_handle}`}
                                className="text-sm font-medium text-ink hover:text-accent truncate"
                                data-testid="product-link"
                              >
                                {item.title}
                              </LocalizedClientLink>
                              <LineItemOptions
                                variant={item.variant}
                                data-testid="cart-item-variant"
                                data-value={item.variant}
                              />
                              <span
                                className="text-xs text-ink-muted tabular-nums"
                                data-testid="cart-item-quantity"
                                data-value={item.quantity}
                              >
                                Qty: {item.quantity}
                              </span>
                            </div>
                            <div className="shrink-0 tabular-nums">
                              <LineItemPrice
                                item={item}
                                style="tight"
                                currencyCode={cartState.currency_code}
                              />
                            </div>
                          </div>
                          <DeleteButton
                            id={item.id}
                            className="mt-2 w-fit"
                            data-testid="cart-item-remove-button"
                          >
                            Remove
                          </DeleteButton>
                        </div>
                      </div>
                    ))}
                </div>
                <div className="border-t border-line p-5 flex flex-col gap-y-4">
                  <FreeShippingBar
                    subtotal={subtotal}
                    currencyCode={cartState.currency_code}
                  />
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-ink-secondary">
                      Subtotal
                    </span>
                    <span
                      className="text-base font-semibold text-ink tabular-nums"
                      data-testid="cart-subtotal"
                      data-value={subtotal}
                    >
                      {convertToLocale({
                        amount: subtotal,
                        currency_code: cartState.currency_code,
                      })}
                    </span>
                  </div>
                  <LocalizedClientLink
                    href="/cart"
                    onClick={close}
                    className={buttonClassName({
                      variant: "primary",
                      size: "large",
                      className: "w-full",
                    })}
                    data-testid="go-to-cart-button"
                  >
                    Go to bag
                  </LocalizedClientLink>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center gap-y-4 px-6 py-12 text-center">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-surface text-xs font-medium text-ink-secondary tabular-nums">
                  0
                </span>
                <p className="text-sm text-ink-secondary">
                  Your bag is empty.
                </p>
                <LocalizedClientLink
                  href="/store"
                  onClick={close}
                  className={buttonClassName({
                    variant: "primary",
                    size: "medium",
                  })}
                >
                  Browse products
                </LocalizedClientLink>
              </div>
            )}
          </PopoverPanel>
        </Transition>
      </Popover>
    </div>
  )
}

export default CartDropdown
