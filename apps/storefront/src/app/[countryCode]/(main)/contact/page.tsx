import { ArrowRightMini } from "@medusajs/icons"
import { Metadata } from "next"

import { BRAND_COUNTRY_LABEL, BRAND_SUPPORT_EMAIL } from "@lib/util/brand"
import { STORE_NAME } from "@lib/util/site"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { PlaceholderNotice, PolicyPage } from "@modules/policies/templates"

export const dynamic = "force-static"
export const revalidate = 60

export const metadata: Metadata = {
  title: "Contact",
  description: `How to contact ${STORE_NAME}.`,
}

const SUPPORT_LINKS = [
  {
    href: "/account/orders",
    label: "Order history",
    description: "Review your past orders and current fulfilment status.",
  },
  {
    href: "/shipping",
    label: "Shipping information",
    description: "Read delivery coverage and region notes.",
  },
  {
    href: "/returns",
    label: "Return policy",
    description: "Draft return and refund template pending launch review.",
  },
  {
    href: "/terms",
    label: "Terms of service",
    description: "Draft terms governing orders on this storefront.",
  },
  {
    href: "/privacy",
    label: "Privacy policy",
    description: "Draft overview of how customer details are handled.",
  },
] as const

export default function ContactPage() {
  return (
    <PolicyPage title="Contact & Support">
      <PlaceholderNotice />

      <p>
        Questions about an order, product details, or store policies? Reach out
        to {STORE_NAME} support and include your order number when relevant.
      </p>

      <section
        aria-labelledby="contact-email-heading"
        className="rounded-lg border border-line bg-surface p-6"
      >
        <h2
          id="contact-email-heading"
          className="font-display text-base font-semibold text-ink"
        >
          Email support
        </h2>
        <p className="mt-1 text-sm text-ink-secondary">
          Region: {BRAND_COUNTRY_LABEL}
        </p>
        {BRAND_SUPPORT_EMAIL ? (
          <a
            href={`mailto:${BRAND_SUPPORT_EMAIL}`}
            className="mt-3 inline-flex min-h-[44px] items-center font-medium text-accent underline-offset-4 hover:text-accent-hover hover:underline"
          >
            {BRAND_SUPPORT_EMAIL}
          </a>
        ) : (
          <p className="mt-3 text-sm text-ink-muted">
            Support email will be published before launch.
          </p>
        )}
        <p className="mt-2 text-xs leading-5 text-ink-muted">
          Provisional demo contact address — replace prior to production launch.
        </p>
      </section>

      <section aria-labelledby="helpful-links-heading" className="pt-2">
        <h2
          id="helpful-links-heading"
          className="mb-4 font-display text-lg font-semibold text-ink"
        >
          Helpful links
        </h2>
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {SUPPORT_LINKS.map((item) => (
            <li key={item.href}>
              <LocalizedClientLink
                href={item.href}
                className="group flex h-full flex-col justify-between gap-2 rounded-lg border border-line bg-canvas p-4 transition-colors hover:border-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <div>
                  <span className="inline-flex items-center gap-1 font-display text-sm font-semibold text-ink group-hover:text-accent">
                    {item.label}
                    <ArrowRightMini aria-hidden="true" />
                  </span>
                  <p className="mt-1 text-xs leading-5 text-ink-secondary">
                    {item.description}
                  </p>
                </div>
              </LocalizedClientLink>
            </li>
          ))}
        </ul>
      </section>
    </PolicyPage>
  )
}
