"use client"

import { extractProductDetails } from "@lib/util/product-details"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Accordion from "./accordion"

type ProductTabsProps = {
  product: HttpTypes.StoreProduct
}

type AccordionSection = {
  value: string
  title: string
  content: React.ReactNode
}

const TagChips = ({ items }: { items: string[] }) => (
  <ul className="flex flex-wrap gap-2">
    {items.map((item) => (
      <li
        key={item}
        className="inline-flex items-center rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-ink"
      >
        {item}
      </li>
    ))}
  </ul>
)

const ProductTabs = ({ product }: ProductTabsProps) => {
  const details = extractProductDetails(product)
  const sections: AccordionSection[] = []

  if (details.skinTypes.length > 0 || details.skinConcerns.length > 0) {
    sections.push({
      value: "skin-profile",
      title: "Skin type & concerns",
      content: (
        <div className="flex flex-col gap-4">
          {details.skinTypes.length > 0 && (
            <div className="flex flex-col gap-2">
              <p className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-muted">
                Skin type
              </p>
              <TagChips items={details.skinTypes} />
            </div>
          )}
          {details.skinConcerns.length > 0 && (
            <div className="flex flex-col gap-2">
              <p className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-muted">
                Skin concerns
              </p>
              <TagChips items={details.skinConcerns} />
            </div>
          )}
        </div>
      ),
    })
  }

  if (details.benefits.length > 0) {
    sections.push({
      value: "benefits",
      title: "Benefits",
      content:
        details.benefits.length === 1 ? (
          <p className="leading-6 whitespace-pre-line">{details.benefits[0]}</p>
        ) : (
          <ul className="list-disc space-y-1.5 pl-5 leading-6">
            {details.benefits.map((benefit) => (
              <li key={benefit}>{benefit}</li>
            ))}
          </ul>
        ),
    })
  }

  if (details.ingredients) {
    sections.push({
      value: "ingredients",
      title: "Ingredients (INCI)",
      content: (
        <p className="leading-6 whitespace-pre-line">{details.ingredients}</p>
      ),
    })
  }

  if (details.howToUse) {
    sections.push({
      value: "how-to-use",
      title: "How to use",
      content: (
        <p className="leading-6 whitespace-pre-line">{details.howToUse}</p>
      ),
    })
  }

  if (details.warnings) {
    sections.push({
      value: "warnings",
      title: "Warnings & precautions",
      content: (
        <p className="leading-6 whitespace-pre-line">{details.warnings}</p>
      ),
    })
  }

  if (details.specifications.length > 0) {
    sections.push({
      value: "specifications",
      title: "Product details",
      content: (
        <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
          {details.specifications.map((spec) => (
            <div key={spec.label} className="flex flex-col gap-0.5">
              <dt className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-muted">
                {spec.label}
              </dt>
              <dd className="text-sm text-ink">{spec.value}</dd>
            </div>
          ))}
        </dl>
      ),
    })
  }

  sections.push({
    value: "shipping-returns",
    title: "Shipping & returns",
    content: (
      <div className="flex flex-col gap-3 leading-6">
        <p>
          Review current shipping coverage, dispatch information, and return
          guidelines before ordering.
        </p>
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          <LocalizedClientLink
            href="/shipping"
            className="inline-flex min-h-[36px] items-center font-medium text-accent hover:text-accent-hover underline underline-offset-4"
          >
            Shipping information
          </LocalizedClientLink>
          <LocalizedClientLink
            href="/returns"
            className="inline-flex min-h-[36px] items-center font-medium text-accent hover:text-accent-hover underline underline-offset-4"
          >
            Return policy
          </LocalizedClientLink>
        </div>
      </div>
    ),
  })

  return (
    <div className="w-full" data-testid="product-tabs">
      <Accordion type="multiple" defaultValue={[]}>
        {sections.map((section) => (
          <Accordion.Item
            key={section.value}
            title={section.title}
            headingLevel="h2"
            value={section.value}
          >
            {section.content}
          </Accordion.Item>
        ))}
      </Accordion>
    </div>
  )
}

export default ProductTabs
