import { ArrowRightMini } from "@medusajs/icons"

import { BRAND_KEY_ACTIVES } from "@lib/util/brand"
import { buildSearchQueryHref } from "@lib/util/label-facets"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

/**
 * Compact clickable active-ingredient discovery strip linked to pre-filled
 * InstantSearch queries on `/store`.
 */
const KeyActives = () => {
  return (
    <section
      id="actives"
      aria-labelledby="actives-heading"
      className="w-full border-t border-line bg-surface"
    >
      <div className="content-container py-10 md:py-14">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2
              id="actives-heading"
              className="font-display text-xl font-semibold tracking-[-0.01em] text-ink md:text-2xl"
            >
              Shop by key active
            </h2>
            <p className="text-sm text-ink-secondary">
              Jump directly to products featuring everyday formulation staples.
            </p>
          </div>
          <LocalizedClientLink
            href="/store"
            className="hidden sm:inline-flex min-h-[40px] shrink-0 items-center text-sm font-medium text-accent hover:text-accent-hover underline-offset-4 hover:underline"
          >
            Browse all
          </LocalizedClientLink>
        </div>

        <ul
          className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"
          data-testid="home-key-actives-grid"
        >
          {BRAND_KEY_ACTIVES.map((active) => (
            <li key={active.label}>
              <LocalizedClientLink
                href={buildSearchQueryHref(active.query)}
                className="group flex h-full flex-col justify-between gap-2 rounded-lg border border-line bg-canvas px-4 py-3.5 transition-colors duration-150 motion-reduce:transition-none hover:border-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <div>
                  <p className="font-display text-sm font-semibold text-ink transition-colors group-hover:text-accent">
                    {active.label}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    {active.focus}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-accent-ink">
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

export default KeyActives
