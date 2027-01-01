import { BRAND_COUNTRY_LABEL, BRAND_NAME } from "@lib/util/brand"
import BrandLogo from "@modules/common/components/brand-logo"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ChevronDown from "@modules/common/icons/chevron-down"

export default function CheckoutLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen w-full flex-col bg-canvas text-ink">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <header className="h-14 lg:h-16 bg-canvas border-b border-line">
        <nav
          aria-label="Checkout"
          className="flex h-full items-center content-container justify-between gap-4"
        >
          <LocalizedClientLink
            href="/cart"
            className="inline-flex min-h-[44px] items-center gap-x-1.5 text-sm font-medium text-ink-secondary hover:text-ink transition-colors flex-1 basis-0"
            data-testid="back-to-cart-link"
          >
            <ChevronDown className="rotate-90 shrink-0" size={16} aria-hidden="true" />
            <span className="hidden md:inline">Back to bag</span>
            <span className="md:hidden">Back</span>
          </LocalizedClientLink>
          <LocalizedClientLink
            href="/"
            aria-label={BRAND_NAME}
            className="inline-flex min-h-[44px] items-center hover:opacity-80 transition-opacity"
            data-testid="store-link"
          >
            <BrandLogo tone="light" size="sm" />
          </LocalizedClientLink>
          <div className="flex flex-1 basis-0 justify-end">
            <span className="hidden sm:inline text-xs text-ink-muted">
              {BRAND_COUNTRY_LABEL}
            </span>
          </div>
        </nav>
      </header>
      <main
        id="main-content"
        tabIndex={-1}
        className="relative flex-1 focus:outline-none"
        data-testid="checkout-container"
      >
        {children}
      </main>
      <footer className="border-t border-line py-5">
        <div className="content-container flex items-center justify-center text-xs text-ink-muted">
          © {new Date().getFullYear()} {BRAND_NAME}. All rights reserved.
        </div>
      </footer>
    </div>
  )
}
