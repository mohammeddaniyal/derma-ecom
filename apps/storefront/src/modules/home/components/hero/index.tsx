import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { buttonClassName } from "@modules/common/components/ui"
import { BRAND_COUNTRY_LABEL, BRAND_TAGLINE } from "@lib/util/brand"

type HeroProps = {
  hasCategories?: boolean
}

const Hero = ({ hasCategories = false }: HeroProps) => {
  return (
    <section
      aria-labelledby="hero-heading"
      className="w-full border-b border-line bg-surface"
    >
      <div className="content-container grid min-h-[420px] grid-cols-1 items-center gap-8 py-12 md:min-h-[480px] md:grid-cols-12 md:gap-10 md:py-16 lg:min-h-[520px] lg:py-20">
        <div className="flex flex-col items-start gap-5 md:col-span-6 lg:col-span-6">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent-ink">
            {BRAND_COUNTRY_LABEL}
          </p>
          <h1
            id="hero-heading"
            className="font-display text-[32px] font-semibold leading-[1.15] tracking-[-0.02em] text-ink sm:text-[40px] lg:text-[48px]"
          >
            Everyday skincare essentials
          </h1>
          <p className="max-w-lg text-base leading-6 text-ink-secondary md:text-[17px] md:leading-7">
            {BRAND_TAGLINE ||
              "Explore the current catalogue with clear product details and straightforward pricing in INR."}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <LocalizedClientLink
              href="/store"
              className={buttonClassName({
                variant: "accent",
                size: "large",
              })}
              data-testid="hero-shop-cta"
            >
              Shop all products
            </LocalizedClientLink>
            {hasCategories && (
              <a
                href="#categories"
                className={buttonClassName({
                  variant: "secondary",
                  size: "large",
                })}
                data-testid="hero-categories-cta"
              >
                Browse categories
              </a>
            )}
          </div>
        </div>

        <div className="md:col-span-6 lg:col-span-6 flex justify-center md:justify-end">
          <div
            className="relative aspect-square w-full max-w-[440px] overflow-hidden rounded-2xl border border-line-strong/25 bg-frame"
            aria-hidden="true"
          >
            <div className="absolute inset-0 flex items-center justify-center p-10">
              <div className="relative flex h-full w-full items-center justify-center">
                <div className="h-[78%] w-[78%] rounded-full border border-line-strong/30 bg-surface/70" />
                <div className="absolute h-[50%] w-[50%] rounded-full border border-accent/25 bg-accent-tint/80" />
                <div className="absolute h-[20%] w-[20%] rounded-full bg-accent/10" />
                <div className="absolute h-px w-[92%] bg-line-strong/25" />
                <div className="absolute h-[92%] w-px bg-line-strong/25" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero
