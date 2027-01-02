"use client"

import {
  Dialog,
  DialogPanel,
  DialogTitle,
  Transition,
  TransitionChild,
} from "@headlessui/react"
import { BRAND_COUNTRY_LABEL, BRAND_NAME } from "@lib/util/brand"
import { BarsThree, XMark } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import BrandLogo from "@modules/common/components/brand-logo"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Locale } from "@lib/data/locales"
import { Fragment, useState } from "react"

const SideMenuItems = [
  { label: "Home", href: "/", testId: "home-link" },
  { label: "Shop", href: "/store", testId: "store-link" },
  { label: "Search", href: "/search", testId: "search-link" },
  { label: "Account", href: "/account", testId: "account-link" },
  { label: "Bag", href: "/cart", testId: "cart-link" },
]

type SideMenuProps = {
  regions?: HttpTypes.StoreRegion[] | null
  locales?: Locale[] | null
  currentLocale?: string | null
}

const SideMenu = (_props: SideMenuProps) => {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <div className="h-full flex items-center">
      <button
        type="button"
        onClick={() => setOpen(true)}
        data-testid="nav-menu-button"
        aria-label="Open menu"
        aria-expanded={open}
        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-md px-2 text-sm font-medium text-ink-secondary hover:bg-surface hover:text-ink transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <BarsThree aria-hidden="true" />
        <span className="hidden sm:inline">Menu</span>
      </button>

      <Transition appear show={open} as={Fragment}>
        <Dialog as="div" className="relative z-[75]" onClose={close}>
          <TransitionChild
            as={Fragment}
            enter="ease-out duration-200 motion-reduce:transition-none"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-150 motion-reduce:transition-none"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div
              className="fixed inset-0 bg-ink/45 backdrop-blur-[1px]"
              aria-hidden="true"
              data-testid="side-menu-backdrop"
            />
          </TransitionChild>

          <div className="fixed inset-0 overflow-hidden">
            <div className="pointer-events-none fixed inset-y-0 left-0 flex max-w-full pr-8 sm:pr-10">
              <TransitionChild
                as={Fragment}
                enter="transform transition ease-in-out duration-200 motion-reduce:transition-none"
                enterFrom="-translate-x-full"
                enterTo="translate-x-0"
                leave="transform transition ease-in-out duration-150 motion-reduce:transition-none"
                leaveFrom="translate-x-0"
                leaveTo="-translate-x-full"
              >
                <DialogPanel
                  data-testid="nav-menu-popup"
                  className="pointer-events-auto flex h-full w-screen max-w-xs flex-col justify-between border-r border-line bg-canvas p-6 text-ink shadow-xl"
                >
                  <div>
                    <div className="flex items-center justify-between border-b border-line pb-4">
                      <DialogTitle className="flex items-center">
                        <span className="sr-only">{BRAND_NAME}</span>
                        <BrandLogo tone="light" size="sm" />
                      </DialogTitle>
                      <button
                        type="button"
                        data-testid="close-menu-button"
                        onClick={close}
                        aria-label="Close menu"
                        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md text-ink-secondary hover:bg-surface hover:text-ink transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                      >
                        <XMark aria-hidden="true" />
                      </button>
                    </div>

                    <nav aria-label="Mobile" className="mt-6">
                      <ul className="flex flex-col gap-1">
                        {SideMenuItems.map((item) => (
                          <li key={item.href}>
                            <LocalizedClientLink
                              href={item.href}
                              className="flex min-h-[48px] items-center rounded-md px-2 font-display text-xl font-medium text-ink hover:bg-surface hover:text-accent transition-colors"
                              onClick={close}
                              data-testid={item.testId}
                            >
                              {item.label}
                            </LocalizedClientLink>
                          </li>
                        ))}
                      </ul>
                    </nav>
                  </div>

                  <div className="flex flex-col gap-2 border-t border-line pt-4 text-xs text-ink-muted">
                    <p className="font-medium text-ink-secondary">
                      Shipping across {BRAND_COUNTRY_LABEL}
                    </p>
                    <p>
                      © {new Date().getFullYear()} {BRAND_NAME}. All rights
                      reserved.
                    </p>
                  </div>
                </DialogPanel>
              </TransitionChild>
            </div>
          </div>
        </Dialog>
      </Transition>
    </div>
  )
}

export default SideMenu
