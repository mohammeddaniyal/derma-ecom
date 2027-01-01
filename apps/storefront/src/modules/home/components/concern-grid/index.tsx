import { ArrowRightMini } from "@medusajs/icons"

import { BRAND_CONCERNS } from "@lib/util/brand"
import { buildLabelFilterHref } from "@lib/util/label-facets"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

/**
 * Typography-first concern discovery grid linked directly to `/store`
 * InstantSearch label refinements (`concern:*` tags).
 */
const ConcernGrid = () => {
  return (
    <section
      id="concerns"
      aria-labelledby="concerns-heading"
      className="w-full border-t border-line bg-canvas"
    >
      <div className="content-container py-12 md:py-16 lg:py-20">
        <div className="mb-6 flex items-end justify-between gap-4 md:mb-8">
          <div className="flex flex-col gap-1">
            <h2
              id="concerns-heading"
              className="font-display text-2xl font-semibold tracking-[-0.01em] text-ink md:text-[28px]"
            >
              Shop by concern
            </h2>
            <p className="text-sm text-ink-secondary">
              Filter everyday essentials by the focus that fits your routine.
            </p>
          </div>
          <LocalizedClientLink
            href="/store"
            className="hidden sm:inline-flex min-h-[44px] shrink-0 items-center text-sm font-medium text-accent hover:text-accent-hover underline-offset-4 hover:underline"
          >
            View all
          </LocalizedClientLink>
        </div>

        <ul
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5 lg:gap-4"
          data-testid="home-concerns-grid"
        >
          {BRAND_CONCERNS.map((concern) => (
            <li key={concern.tagValue}>
              <LocalizedClientLink
                href={buildLabelFilterHref(concern.tagValue)}
                className="group flex h-full flex-col justify-between gap-4 rounded-lg border border-line bg-surface p-5 transition-colors duration-150 motion-reduce:transition-none hover:border-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                data-testid="home-concern-card"
              >
                <div className="flex flex-col gap-1.5">
                  <h3 className="font-display text-base font-semibold text-ink transition-colors group-hover:text-accent">
                    {concern.label}
                  </h3>
                  <p className="text-xs leading-5 text-ink-secondary">
                    {concern.description}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-accent-ink group-hover:text-accent">
                  Explore
                  <ArrowRightMini
                    aria-hidden="true"
                    className="transition-transform duration-150 motion-reduce:transition-none group-hover:translate-x-0.5"
                  />
                </span>
              </LocalizedClientLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default ConcernGrid
