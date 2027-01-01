import { BRAND_MARQUEE_ITEMS } from "@lib/util/brand"

const TRACK_REPEATS = [0, 1] as const

/**
 * Accessible pure-CSS horizontal marquee positioned between Hero and CategoryGrid.
 * Respects `prefers-reduced-motion`, pauses on hover/focus, and exposes a single
 * static summary to assistive technologies while hiding the animated track.
 */
const Marquee = () => {
  const summary = BRAND_MARQUEE_ITEMS.join(", ")

  return (
    <section
      aria-label="Formulation highlights"
      className="ruh-marquee w-full overflow-hidden border-b border-line bg-surface py-3.5 text-accent-ink"
      data-testid="home-marquee"
    >
      <p className="sr-only">{summary}</p>
      <div
        aria-hidden="true"
        className="ruh-marquee-track flex items-center motion-reduce:animate-none"
      >
        {TRACK_REPEATS.map((repeatIndex) => (
          <div
            key={repeatIndex}
            className="flex shrink-0 items-center"
          >
            {BRAND_MARQUEE_ITEMS.map((item) => (
              <span
                key={`${repeatIndex}-${item}`}
                className="inline-flex items-center whitespace-nowrap font-display text-xs font-semibold uppercase tracking-[0.14em]"
              >
                <span className="px-6">{item}</span>
                <span className="text-accent/60">•</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </section>
  )
}

export default Marquee
