import { ArrowRightMini } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import Image from "next/image"

import { BRAND_ROUTINE_STEPS } from "@lib/util/brand"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

type RoutineStripProps = {
  categories?: HttpTypes.StoreProductCategory[]
}

/**
 * Editorial 4-step regimen strip linking directly to core categories with
 * matching product thumbnails when available.
 */
const RoutineStrip = ({ categories = [] }: RoutineStripProps) => {
  const thumbByHandle = new Map<string, string>()
  for (const category of categories) {
    if (!category.handle) {
      continue
    }
    const thumb = category.products?.find((p) => p?.thumbnail)?.thumbnail
    if (thumb) {
      thumbByHandle.set(category.handle, thumb)
    }
  }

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
            Four steps for everyday care
          </h2>
        </div>

        <ol
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5"
          data-testid="home-routine-strip"
        >
          {BRAND_ROUTINE_STEPS.map((item) => {
            const thumb = thumbByHandle.get(item.categoryHandle)

            return (
              <li
                key={item.step}
                className="flex flex-col justify-between gap-5 rounded-lg border border-line/80 bg-canvas p-5"
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <span className="font-display text-2xl font-semibold tracking-[-0.02em] text-accent tabular-nums">
                      {item.step}
                    </span>
                    {thumb && (
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-md border border-line/60 bg-frame">
                        <Image
                          src={thumb}
                          alt=""
                          fill
                          sizes="64px"
                          className="object-contain p-1 mix-blend-multiply"
                        />
                      </div>
                    )}
                  </div>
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
            )
          })}
        </ol>
      </div>
    </section>
  )
}

export default RoutineStrip
