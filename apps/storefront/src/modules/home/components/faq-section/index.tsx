"use client"

import { BRAND_FAQS } from "@lib/util/brand"
import Accordion from "@modules/products/components/product-tabs/accordion"

/**
 * Editorial homepage FAQ reusing the accessible Accordion primitive with a
 * semantic `h2` section heading and `h3` item triggers.
 */
const FaqSection = () => {
  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="w-full border-b border-line bg-canvas"
      data-testid="home-faq-section"
    >
      <div className="content-container grid grid-cols-1 gap-8 py-12 md:grid-cols-12 md:gap-12 md:py-16 lg:py-20">
        <div className="md:col-span-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.08em] text-accent-ink">
            Common questions
          </p>
          <h2
            id="faq-heading"
            className="font-display text-2xl font-semibold tracking-[-0.01em] text-ink md:text-[28px]"
          >
            Good to know
          </h2>
          <p className="mt-2 text-sm leading-6 text-ink-secondary">
            Straightforward answers about browsing, ordering, and draft store
            policies.
          </p>
        </div>

        <div className="md:col-span-8">
          <Accordion type="single" collapsible>
            {BRAND_FAQS.map((faq) => (
              <Accordion.Item
                key={faq.id}
                value={faq.id}
                title={faq.question}
                headingLevel="h3"
              >
                <p className="leading-6 text-ink-secondary">{faq.answer}</p>
              </Accordion.Item>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  )
}

export default FaqSection
