import { Suspense } from "react"

import { listLocales } from "@lib/data/locales"
import { getLocale } from "@lib/data/locale-actions"
import { listRegions } from "@lib/data/regions"
import { BRAND_NAME } from "@lib/util/brand"
import { getDefaultCountryCode } from "@lib/util/site"
import { StoreRegion } from "@medusajs/types"
import BrandLogo from "@modules/common/components/brand-logo"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import CartButton from "@modules/layout/components/cart-button"
import Search from "@modules/layout/components/search"
import SideMenu from "@modules/layout/components/side-menu"

export default async function Nav() {
  const [regions, locales, currentLocale] = await Promise.all([
    listRegions().then((regions: StoreRegion[]) => regions),
    listLocales(),
    getLocale(),
  ])

  const defaultCountry = getDefaultCountryCode(regions)
  const activeRegion =
    regions.find((region) =>
      region.countries?.some(
        (country) => country.iso_2?.toLowerCase() === defaultCountry
      )
    ) ?? regions[0]
  const currencyCode = activeRegion?.currency_code ?? "inr"

  return (
    <header className="sticky top-0 inset-x-0 z-50 h-14 lg:h-16 border-b border-line bg-canvas">
      <nav
        aria-label="Primary"
        className="content-container flex h-full items-center justify-between gap-3 text-sm text-ink-secondary"
      >
        <div className="flex items-center gap-5 lg:flex-none flex-1 basis-0 lg:basis-auto h-full">
          <div className="flex items-center h-full lg:hidden">
            <SideMenu
              regions={regions}
              locales={locales}
              currentLocale={currentLocale}
            />
          </div>

          <LocalizedClientLink
            href="/"
            aria-label={BRAND_NAME}
            className="hidden lg:inline-flex min-h-[44px] shrink-0 items-center hover:opacity-80 transition-opacity"
            data-testid="nav-store-link"
          >
            <BrandLogo tone="light" />
          </LocalizedClientLink>

          <div className="hidden lg:flex items-center gap-1 h-full">
            <LocalizedClientLink
              href="/store"
              className="inline-flex min-h-[44px] shrink-0 items-center rounded-md px-3 text-sm font-medium whitespace-nowrap text-ink-secondary hover:bg-surface hover:text-ink transition-colors"
              data-testid="nav-shop-link"
            >
              Shop
            </LocalizedClientLink>
            <LocalizedClientLink
              href="/#categories"
              className="inline-flex min-h-[44px] shrink-0 items-center rounded-md px-3 text-sm font-medium whitespace-nowrap text-ink-secondary hover:bg-surface hover:text-ink transition-colors"
              data-testid="nav-categories-link"
            >
              Categories
            </LocalizedClientLink>
            <LocalizedClientLink
              href="/#concerns"
              className="inline-flex min-h-[44px] shrink-0 items-center rounded-md px-3 text-sm font-medium whitespace-nowrap text-ink-secondary hover:bg-surface hover:text-ink transition-colors"
              data-testid="nav-concerns-link"
            >
              Concerns
            </LocalizedClientLink>
          </div>
        </div>

        <div className="flex items-center justify-center lg:hidden">
          <LocalizedClientLink
            href="/"
            aria-label={BRAND_NAME}
            className="inline-flex min-h-[44px] items-center hover:opacity-80 transition-opacity"
          >
            <BrandLogo tone="light" size="sm" />
          </LocalizedClientLink>
        </div>

        <div className="flex flex-1 basis-0 items-center justify-end gap-1 sm:gap-2 h-full">
          <Search currencyCode={currencyCode} />

          <LocalizedClientLink
            className="hidden md:inline-flex min-h-[44px] items-center rounded-md px-3 text-sm font-medium text-ink-secondary hover:bg-surface hover:text-ink transition-colors"
            href="/account"
            data-testid="nav-account-link"
          >
            Account
          </LocalizedClientLink>

          <Suspense
            fallback={
              <LocalizedClientLink
                className="inline-flex min-h-[44px] items-center gap-1 rounded-md px-2.5 text-sm font-medium text-ink-secondary hover:bg-surface hover:text-ink transition-colors tabular-nums"
                href="/cart"
                data-testid="nav-cart-link"
              >
                Bag (0)
              </LocalizedClientLink>
            }
          >
            <CartButton />
          </Suspense>
        </div>
      </nav>
    </header>
  )
}
