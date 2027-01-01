import { ArrowRightMini } from "@medusajs/icons"

import { BRAND_ROUTINE_STEPS } from "@lib/util/brand"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

/**
 * Editorial 3-step regimen strip linking directly to matching core categories.
 */
const RoutineStrip = () => {
  return (
    <section
      id="routine"
      aria-labelledby="routine-heading"
      className="w-full border-t border-line bg-frame"
    >
      <div className="content-container py-12 md:py-16 lg:py-20">
        <div className="mb-8 max-w-xl">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.08em] text-accent-ink">
            Simple regimen
          </p>
          <h2
            id="routine-heading"
            className="font-display text-2xl font-semibold tracking-[-0.01em] text-ink md:text-[28px]"
          >
            Three steps for everyday care
          </h2>
        </div>

        <ol
          className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6"
          data-testid="home-routine-strip"
        >
          {BRAND_ROUTINE_STEPS.map((item) => (
            <li
              key={item.step}
              className="flex flex-col justify-between gap-6 rounded-lg border border-line/80 bg-canvas p-6"
            >
              <div className="flex flex-col gap-3">
                <span className="font-display text-2xl font-semibold tracking-[-0.02em] text-accent tabular-nums">
                  {item.step}
                </span>
                <div className="flex flex-col gap-1.5">
                  <h3 className="font-display text-lg font-semibold text-ink">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-6 text-ink-secondary">
                    {item.description}
                  </p>
                </div>
              </div>
              <LocalizedClientLink
                href={item.href}
                className="inline-flex min-h-[44px] w-fit items-center gap-1.5 text-sm font-medium text-accent hover:text-accent-hover underline-offset-4 hover:underline"
              >
                {item.ctaLabel}
                <ArrowRightMini aria-hidden="true" />
              </LocalizedClientLink>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export default RoutineStrip
