import { listCategories } from "@lib/data/categories"
import { listCollections } from "@lib/data/collections"
import {
  BRAND_COUNTRY_LABEL,
  BRAND_NAME,
  BRAND_QUOTE,
  BRAND_SUPPORT_EMAIL,
  BRAND_TAGLINE,
} from "@lib/util/brand"
import BrandLogo from "@modules/common/components/brand-logo"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import NewsletterForm from "@modules/layout/components/newsletter-form"

export default async function Footer() {
  const [{ collections }, productCategories] = await Promise.all([
    listCollections({ fields: "id,handle,title" }),
    listCategories({
      fields:
        "id,name,handle,parent_category_id,category_children.id,category_children.name,category_children.handle",
    }),
  ])

  const topCategories = (productCategories ?? []).filter(
    (category) =>
      !category.parent_category_id &&
      (category as { is_active?: boolean }).is_active !== false
  )

  return (
    <footer className="w-full bg-footer text-on-dark">
      <div className="content-container py-12 md:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-12">
          <div className="flex flex-col gap-3">
            <LocalizedClientLink
              href="/"
              aria-label={BRAND_NAME}
              className="inline-flex min-h-[44px] w-fit items-center hover:opacity-85 transition-opacity"
            >
              <BrandLogo tone="dark" />
            </LocalizedClientLink>
            <p className="max-w-xs text-sm font-medium leading-6 text-on-dark">
              {BRAND_TAGLINE || BRAND_COUNTRY_LABEL}
            </p>
            {BRAND_QUOTE && (
              <p className="max-w-xs text-xs leading-5 text-on-dark-muted">
                {BRAND_QUOTE}
              </p>
            )}
          </div>

          <nav aria-label="Shop" className="flex flex-col gap-3">
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-on-dark-muted">
              Shop
            </p>
            <ul
              className="flex flex-col gap-1 text-sm text-on-dark"
              data-testid="footer-categories"
            >
              <li>
                <LocalizedClientLink
                  href="/store"
                  className="inline-flex min-h-[36px] items-center py-1 hover:text-white transition-colors"
                >
                  All products
                </LocalizedClientLink>
              </li>
              {topCategories.slice(0, 6).map((category) => (
                <li key={category.id}>
                  <LocalizedClientLink
                    className="inline-flex min-h-[36px] items-center py-1 hover:text-white transition-colors"
                    href={`/categories/${category.handle}`}
                    data-testid="category-link"
                  >
                    {category.name}
                  </LocalizedClientLink>
                </li>
              ))}
              {collections?.slice(0, 4).map((collection) => (
                <li key={collection.id}>
                  <LocalizedClientLink
                    className="inline-flex min-h-[36px] items-center py-1 hover:text-white transition-colors"
                    href={`/collections/${collection.handle}`}
                  >
                    {collection.title}
                  </LocalizedClientLink>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Customer support" className="flex flex-col gap-3">
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-on-dark-muted">
              Customer support
            </p>
            <ul className="flex flex-col gap-1 text-sm text-on-dark">
              <li>
                <LocalizedClientLink
                  className="inline-flex min-h-[36px] items-center py-1 hover:text-white transition-colors"
                  href="/shipping"
                >
                  Shipping information
                </LocalizedClientLink>
              </li>
              <li>
                <LocalizedClientLink
                  className="inline-flex min-h-[36px] items-center py-1 hover:text-white transition-colors"
                  href="/returns"
                >
                  Return policy
                </LocalizedClientLink>
              </li>
              <li>
                <LocalizedClientLink
                  className="inline-flex min-h-[36px] items-center py-1 hover:text-white transition-colors"
                  href="/terms"
                >
                  Terms of service
                </LocalizedClientLink>
              </li>
              <li>
                <LocalizedClientLink
                  className="inline-flex min-h-[36px] items-center py-1 hover:text-white transition-colors"
                  href="/privacy"
                >
                  Privacy policy
                </LocalizedClientLink>
              </li>
              <li>
                <LocalizedClientLink
                  className="inline-flex min-h-[36px] items-center py-1 hover:text-white transition-colors"
                  href="/contact"
                >
                  Contact
                </LocalizedClientLink>
              </li>
              <li>
                <LocalizedClientLink
                  className="inline-flex min-h-[36px] items-center py-1 hover:text-white transition-colors"
                  href="/search"
                >
                  Search
                </LocalizedClientLink>
              </li>
            </ul>
          </nav>

          <div className="flex flex-col gap-3">
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-on-dark-muted">
              Region &amp; contact
            </p>
            <div className="flex flex-col gap-2 text-sm text-on-dark-muted">
              <p>Shipping across {BRAND_COUNTRY_LABEL}</p>
              {BRAND_SUPPORT_EMAIL ? (
                <a
                  href={`mailto:${BRAND_SUPPORT_EMAIL}`}
                  className="inline-flex min-h-[36px] w-fit items-center text-on-dark hover:text-white transition-colors"
                >
                  {BRAND_SUPPORT_EMAIL}
                </a>
              ) : (
                <LocalizedClientLink
                  href="/contact"
                  className="inline-flex min-h-[36px] w-fit items-center text-on-dark hover:text-white transition-colors"
                >
                  Support details
                </LocalizedClientLink>
              )}
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-white/15 pt-8 lg:max-w-md">
          <NewsletterForm />
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-white/15 pt-6 text-xs text-on-dark-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {BRAND_NAME}. All rights reserved.
          </p>
          <p>{BRAND_COUNTRY_LABEL}</p>
        </div>
      </div>
    </footer>
  )
}
