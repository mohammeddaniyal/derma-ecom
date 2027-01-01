import Image from "next/image"

import {
  BRAND_NAME,
  BRAND_NAME_ARABIC,
  BRAND_TAGLINE,
} from "@lib/util/brand"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { buttonClassName } from "@modules/common/components/ui"

type HeroProps = {
  hasCategories?: boolean
}

const Hero = ({ hasCategories = false }: HeroProps) => {
  return (
    <section
      aria-labelledby="hero-heading"
      className="w-full border-b border-line bg-frame"
    >
      <div className="content-container grid grid-cols-1 items-center gap-8 py-12 md:grid-cols-12 md:gap-10 md:py-16 lg:gap-12 lg:py-20">
        <div className="flex flex-col items-start gap-5 md:col-span-5 lg:col-span-5">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-accent-ink">
            <span>{BRAND_NAME.toUpperCase()}</span>
            <span aria-hidden="true" className="text-accent/60">
              ·
            </span>
            <span lang="ar" dir="rtl" aria-hidden="true" className="text-sm font-semibold">
              {BRAND_NAME_ARABIC}
            </span>
          </p>
          <h1
            id="hero-heading"
            className="font-display text-[34px] font-bold leading-[1.12] tracking-[-0.025em] text-ink sm:text-[42px] lg:text-[50px]"
          >
            {BRAND_TAGLINE || "Essential care, every day."}
          </h1>
          <p className="max-w-md text-base leading-6 text-ink-secondary md:text-[17px] md:leading-7">
            Thoughtfully pared-back daily skincare essentials with clear
            formulations and straightforward pricing in INR.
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
              Shop All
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

        <div className="md:col-span-7 lg:col-span-7">
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-line/80 bg-frame sm:aspect-[16/10] md:aspect-[16/10] lg:aspect-[16/9]">
            <Image
              src="/demo-products/hero-ruh.svg"
              alt={`${BRAND_NAME} everyday skincare collection`}
              fill
              priority
              sizes="(max-width: 767px) 100vw, (max-width: 1320px) 58vw, 760px"
              className="object-cover object-center"
            />
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero
