import { Metadata } from "next"
import { ArrowRightMini } from "@medusajs/icons"

import { listCategories } from "@lib/data/categories"
import { listCollections } from "@lib/data/collections"
import { listProducts } from "@lib/data/products"
import { getRegion, listRegions } from "@lib/data/regions"
import {
  BRAND_COUNTRY_LABEL,
  BRAND_NAME,
  BRAND_NAME_ARABIC,
  BRAND_QUOTE,
  BRAND_TAGLINE,
} from "@lib/util/brand"
import { toJsonLd } from "@lib/util/product-structured-data"
import { getSiteOrigin, listCountryCodes, STORE_NAME } from "@lib/util/site"
import { buildRegionsReturnPolicies } from "@lib/util/store-policies"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import CategoryGrid from "@modules/home/components/category-grid"
import ConcernGrid from "@modules/home/components/concern-grid"
import FaqSection from "@modules/home/components/faq-section"
import FeaturedProducts from "@modules/home/components/featured-products"
import Hero from "@modules/home/components/hero"
import KeyActives from "@modules/home/components/key-actives"
import Marquee from "@modules/home/components/marquee"
import RoutineStrip from "@modules/home/components/routine-strip"

export const dynamic = "force-static"
export const revalidate = 60

export async function generateMetadata(props: {
  params: Promise<{ countryCode: string }>
}): Promise<Metadata> {
  const { countryCode } = await props.params
  const [origin, regions] = await Promise.all([getSiteOrigin(), listRegions()])
  const defaultCode = listCountryCodes(regions).includes(countryCode)
    ? countryCode
    : listCountryCodes(regions)[0]

  return {
    title: STORE_NAME,
    description:
      BRAND_TAGLINE ||
      "Browse everyday skincare essentials priced in INR for delivery across India.",
    alternates: {
      canonical: `${origin}/${countryCode}`,
      languages: {
        ...Object.fromEntries(
          listCountryCodes(regions).map((code) => [
            `en-${code.toUpperCase()}`,
            `${origin}/${code}`,
          ])
        ),
        "x-default": defaultCode ? `${origin}/${defaultCode}` : origin,
      },
    },
  }
}

const SUPPORT_ITEMS = [
  {
    title: "Shipping information",
    description: "Review delivery coverage and order dispatch details.",
    href: "/shipping",
    label: "View shipping details",
  },
  {
    title: "Returns & refunds",
    description: "Read our return eligibility and refund guidelines.",
    href: "/returns",
    label: "View return policy",
  },
  {
    title: "Customer support",
    description: "Find help with orders, products, or general questions.",
    href: "/contact",
    label: "Contact support",
  },
] as const

export default async function Home(props: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params

  const [region, { collections }, categories, origin, regions] =
    await Promise.all([
      getRegion(countryCode),
      listCollections({ fields: "id, handle, title" }),
      listCategories({
        fields: "id, name, handle, parent_category_id, *products",
      }).catch(() => []),
      getSiteOrigin(),
      listRegions(),
    ])

  if (!region) {
    return null
  }

  const safeCollections = collections ?? []
  const fallbackProducts = !safeCollections.length
    ? await listProducts({
        regionId: region.id,
        queryParams: {
          limit: 8,
          fields: "*variants.calculated_price,+variants.inventory_quantity,*tags",
        },
      })
        .then(({ response }) =>
          (response.products ?? []).filter(
            (product) =>
              (product as { status?: string }).status === undefined ||
              (product as { status?: string }).status === "published"
          )
        )
        .catch(() => [])
    : []

  const hasCategories = categories.some(
    (category) =>
      !category.parent_category_id &&
      category.handle &&
      (category as { is_active?: boolean }).is_active !== false
  )

  const homeUrl = `${origin}/${countryCode}`
  const returnPolicies = buildRegionsReturnPolicies(regions)
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: STORE_NAME,
      url: origin,
      ...(returnPolicies.length
        ? { hasMerchantReturnPolicy: returnPolicies }
        : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: STORE_NAME,
      url: homeUrl,
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: `${homeUrl}/search?q={search_term_string}`,
        },
        "query-input": "required name=search_term_string",
      },
    },
  ]

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(structuredData) }}
      />
      <Hero hasCategories={hasCategories} />

      <Marquee />

      <CategoryGrid categories={categories} />

      <FeaturedProducts
        collections={safeCollections}
        region={region}
        fallbackProducts={fallbackProducts}
      />

      <ConcernGrid />

      <KeyActives />

      <RoutineStrip categories={categories} />

      <section
        aria-labelledby="about-heading"
        className="w-full border-y border-line bg-surface"
      >
        <div className="content-container flex flex-col items-start gap-6 py-16 md:items-center md:py-24 md:text-center">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-accent-ink">
            <span>{BRAND_NAME.toUpperCase()}</span>
            <span aria-hidden="true" className="text-accent/60">
              ·
            </span>
            <span lang="ar" dir="rtl" aria-hidden="true" className="text-sm">
              {BRAND_NAME_ARABIC}
            </span>
          </p>
          <h2 id="about-heading" className="sr-only">
            About {BRAND_NAME}
          </h2>
          <blockquote className="max-w-3xl font-display text-2xl font-medium leading-[1.35] tracking-[-0.015em] text-ink sm:text-[28px] md:text-[32px]">
            &ldquo;{BRAND_QUOTE}&rdquo;
          </blockquote>
          <p className="text-sm text-ink-muted">{BRAND_COUNTRY_LABEL}</p>
          <LocalizedClientLink
            href="/store"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-accent hover:text-accent-hover underline-offset-4 hover:underline"
          >
            Explore the catalogue
            <ArrowRightMini aria-hidden="true" />
          </LocalizedClientLink>
        </div>
      </section>

      <FaqSection />

      <section
        aria-labelledby="shopping-info-heading"
        className="content-container py-12 md:py-16"
      >
        <h2
          id="shopping-info-heading"
          className="sr-only"
        >
          Shopping information
        </h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-8">
          {SUPPORT_ITEMS.map((item) => (
            <div
              key={item.href}
              className="flex flex-col justify-between gap-3 rounded-lg border border-line bg-canvas p-6"
            >
              <div className="flex flex-col gap-1.5">
                <h3 className="font-display text-base font-semibold text-ink">
                  {item.title}
                </h3>
                <p className="text-sm leading-6 text-ink-secondary">
                  {item.description}
                </p>
              </div>
              <LocalizedClientLink
                href={item.href}
                className="inline-flex min-h-[44px] w-fit items-center gap-1 text-sm font-medium text-accent hover:text-accent-hover underline-offset-4 hover:underline"
              >
                {item.label}
                <ArrowRightMini aria-hidden="true" />
              </LocalizedClientLink>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
