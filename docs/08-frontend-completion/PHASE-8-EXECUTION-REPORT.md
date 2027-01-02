# Phase 8 Execution Report — Final Storefront Merchandising & Visual Polish

- **Branch:** `feature/phase-8-frontend-completion`
- **Base commit:** `8715601d69908e14d90234bde4cc880c5fef1dd8` (`feature/phase-7-ruh-brand-merchandising`)
- **Date:** 2027-01-01
- **Status:** Complete and verified via CLI checks (`next typegen`, `tsc --noEmit`, `eslint`, `test:unit`, `next build`).

> **Provisional Demo Content Notice:** Concern labels, routine step copy, homepage FAQs, and `BRAND_SUPPORT_EMAIL` (`care@ruhdemo.in`) remain provisional demo content centralized in `apps/storefront/src/lib/util/brand.ts` pending final owner confirmation of `D-04`, `D-05`, `D-06`, `D-08`, and `D-11`. No PSPs, fabricated clinical claims, fake reviews/ratings, GST rates, or shipping SLAs were added.

---

## 1. Scope Completed

### A. Homepage Merchandising Flow (`apps/storefront/src/app/[countryCode]/(main)/page.tsx`)
Ordered flow: `Hero` → `Marquee` → `CategoryGrid` → `FeaturedProducts` → `ConcernGrid` → `RoutineStrip` → Philosophy Quote Strip → `FaqSection` → Support Strip.

- **`ConcernGrid`** ([concern-grid/index.tsx](../../apps/storefront/src/modules/home/components/concern-grid/index.tsx)) — Typography-first 5-card grid linking directly to `/store?product[refinementList][labels][0]=concern:...` (InstantSearch default routing) for `Barrier Care`, `Oil Control`, `Blemishes`, `Dryness`, and `Sun Protection`, using `#F7F7F5` surface cards with `#1F4E4A` hover border/accent.
- **`RoutineStrip`** ([routine-strip/index.tsx](../../apps/storefront/src/modules/home/components/routine-strip/index.tsx)) — Editorial 3-step regimen strip (`01 Cleanse` → `02 Treat` → `03 Protect`) linking to `/categories/cleansers`, `/categories/serums`, and `/categories/sun-protection`.
- **`FaqSection`** ([faq-section/index.tsx](../../apps/storefront/src/modules/home/components/faq-section/index.tsx)) — Client wrapper reusing the existing accessible `Accordion` primitive (`<h2>` section heading, `headingLevel="h3"` items) with 4 neutral FAQs sourced from `BRAND_FAQS` in `brand.ts`.

### B. Product Card & Catalog Grid Polish
- **`apps/storefront/src/lib/util/label-facets.ts`** — Added pure helpers `getPrimaryConcernLabel()` (formats the first `concern:*` tag/label into title case; returns `null` when absent) and `buildLabelFilterHref()` (constructs the InstantSearch default-routing URL for label filtering).
- **`apps/storefront/src/modules/products/components/thumbnail/index.tsx`** — Added smooth `group-hover:scale-[1.03]` transition with `motion-reduce:transition-none` / `motion-reduce:group-hover:scale-100` inside the `1:1` `#EFECE7` frame.
- **`apps/storefront/src/modules/products/components/product-preview/index.tsx`** — Added optional subtle concern pill (only when a `concern:*` tag exists) and `h-full` / `mt-auto` row alignment for `tabular-nums` INR prices across `/`, `/in/categories/*`, and `/in/collections/*`.
- **`apps/storefront/src/modules/store/components/store-hits/index.tsx`** — Added `labels?: string[] | null` to `ProductHit`, rendered the matching optional concern pill, and aligned `HitPrice` evenly across rows with `h-full` / `mt-auto`.
- **`apps/storefront/src/modules/home/components/featured-products/product-rail/index.tsx`** & **`featured-products/index.tsx`** & **`page.tsx`** & **`paginated-products.tsx`** — Added `*tags` to homepage product queries and `h-full` on grid `<li>` items so card alignment and concern pills work consistently across all listing surfaces.
- **Removed legacy component:** Deleted unreferenced `apps/storefront/src/modules/layout/components/medusa-cta/index.tsx` (`0` remaining imports in `apps/storefront/src/`).

### C. Contact / Support Page (`/in/contact`)
- Updated **`apps/storefront/src/app/[countryCode]/(main)/contact/page.tsx`** using the existing `PolicyPage` (`max-w-[720px]`, `Plus Jakarta Sans` heading), displaying `BRAND_SUPPORT_EMAIL` from `brand.ts` (labelled as provisional demo contact), `BRAND_COUNTRY_LABEL`, and cards linking to `/account/orders`, `/shipping`, `/returns`, `/terms`, and `/privacy`. No fabricated phone numbers or street addresses.

### D. Footer Newsletter UI Shell (Visual Only)
- Created **`apps/storefront/src/modules/layout/components/newsletter-form/index.tsx`** and mounted it inside the `#161615` footer ([footer/index.tsx](../../apps/storefront/src/modules/layout/templates/footer/index.tsx)).
- Explicitly labelled as launch preview only (`D-06` deferred). Performs no network request and displays an accessible `role="status"` message on submit: `"Newsletter signup will be available at launch."`

---

## 2. Verification Results

Executed under Node `v22.24.0` in `apps/storefront/`:

| Check | Result |
| --- | --- |
| `npx next typegen` | **Passed** (`✓ Types generated successfully`) |
| `npx tsc --noEmit` | **Passed** (`0` errors) |
| `npm run lint` | **Passed** (`0` errors, `0` warnings) |
| `npm run test:unit` | **Passed** (`20/20` passed, `0` failed; added tests for `getPrimaryConcernLabel` and `buildLabelFilterHref`) |
| `npm run build` | **Passed** (`16/16` static routes, compiled in 23.7s, TypeScript finished in 42s) |
| Static checks | `medusa-cta` refs: `0`; `<link rel="ucp">` intact in `src/app/layout.tsx`; secret scan: clean |

Notes:
- Pre-existing Next.js 16 deprecation warning remains (`middleware` → `proxy`).
- Chrome DevTools MCP, screenshots, and Lighthouse were skipped per owner token-saving direction.
- `apps/storefront/next-env.d.ts` typegen drift is excluded from the commit.
