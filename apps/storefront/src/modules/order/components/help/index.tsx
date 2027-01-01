import LocalizedClientLink from "@modules/common/components/localized-client-link"
import React from "react"

const Help = () => {
  return (
    <section
      aria-labelledby="order-help-heading"
      className="border-t border-line pt-6"
    >
      <h2
        id="order-help-heading"
        className="mb-3 font-display text-base font-semibold text-ink"
      >
        Need help?
      </h2>
      <ul className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
        <li>
          <LocalizedClientLink
            href="/contact"
            className="inline-flex min-h-[36px] items-center font-medium text-accent hover:text-accent-hover underline underline-offset-4"
          >
            Contact support
          </LocalizedClientLink>
        </li>
        <li>
          <LocalizedClientLink
            href="/returns"
            className="inline-flex min-h-[36px] items-center font-medium text-accent hover:text-accent-hover underline underline-offset-4"
          >
            Return policy
          </LocalizedClientLink>
        </li>
        <li>
          <LocalizedClientLink
            href="/terms"
            className="inline-flex min-h-[36px] items-center font-medium text-accent hover:text-accent-hover underline underline-offset-4"
          >
            Terms of service
          </LocalizedClientLink>
        </li>
        <li>
          <LocalizedClientLink
            href="/privacy"
            className="inline-flex min-h-[36px] items-center font-medium text-accent hover:text-accent-hover underline underline-offset-4"
          >
            Privacy policy
          </LocalizedClientLink>
        </li>
      </ul>
    </section>
  )
}

export default Help
