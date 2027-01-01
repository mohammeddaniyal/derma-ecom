# Phase 10 Execution Report — Bucket A Conversion & Merchandising Parity

- **Branch:** `feature/phase-10-reference-parity`
- **Base commit:** `3704bf50135593a36514d8228600e23d022c4a4e` (`feature/phase-9-launch-readiness`)
- **Audit reference:** [REFERENCE-GAP-AUDIT.md](./REFERENCE-GAP-AUDIT.md)
- **Date:** 2027-01-01
- **Status:** Complete and verified via CLI checks (`next typegen`, `tsc --noEmit`, `eslint`, `test:unit`, `next build`) and live `/store/search` API verification after re-seeding.

> **Constraint Compliance:** All Quiet Clinical Everyday design tokens and `Ruh` / `روح` placeholders remain intact. Zero fake ratings, reviews, clinical percentages, countdown timers, or unapproved shipping/GST promises were added. `<link rel="ucp">` remains untouched.

---

## 1. Scope Completed (All 4 Bucket A Items)

### 1) Product Cards: Spec Line + Quick `Add to bag`
- **Backend search index (`apps/backend/src/search/product.ts`)** — Extended `product` search schema and `toDocument()` to index `subtitle`, `net_quantity` (from `metadata.net_quantity` or single non-default variant title), `default_variant_id`, and `variant_count`.
- **Reusable Quick-Add button** ([quick-add-button/index.tsx](../../apps/storefront/src/modules/products/components/quick-add-button/index.tsx)) — Client button reusing `addToCart()` with `addingRef` double-click guard, `"Adding..."` loading state, transient `"Added to bag"` confirmation, inline `role="alert"` error handling, accessible `aria-label`, and live header `Bag (N)` sync via `notifyCartUpdated()`.
- **Valid-HTML card structure** ([product-preview/index.tsx](../../apps/storefront/src/modules/products/components/product-preview/index.tsx), [store-hits/index.tsx](../../apps/storefront/src/modules/store/components/store-hits/index.tsx)) — Rendered `QuickAddButton` as a **sibling** outside `<LocalizedClientLink>` (never nested `<button>` inside `<a>`). Displays `subtitle`, `net_quantity`, optional `concern:*` pill, `tabular-nums` INR price, and `"Add to bag"` (single in-stock/orderable variant), `"Out of stock"`, or `"View options"` link.
- Updated homepage queries ([page.tsx](../../apps/storefront/src/app/[countryCode]/(main)/page.tsx), [product-rail/index.tsx](../../apps/storefront/src/modules/home/components/featured-products/product-rail/index.tsx)) to include `+variants.inventory_quantity`.

### 2) PDP Above-the-Fold Clarity + Unit Price + Complementary `RelatedProducts`
- **Pure helpers (`apps/storefront/src/lib/util/product-details.ts`)** — Added `getProductNetQuantity()` and `formatUnitPrice(amountInr, netQuantity)` (returns e.g. `₹2.99 / ml`, `₹24.90 / g` only when `ml` / `g` parses cleanly, otherwise `null`). Added slug title-casing for tag chips (`All Skin Types`, `Barrier Care`).
- **`ProductInfo` ([product-info/index.tsx](../../apps/storefront/src/modules/products/templates/product-info/index.tsx))** — Surfaces `product.subtitle` and subtle scannable `skinConcerns` + `skinTypes` chips above the fold.
- **`ProductPrice` ([product-price/index.tsx](../../apps/storefront/src/modules/products/components/product-price/index.tsx))** — Renders computed unit price (`(₹2.99 / ml)`) alongside INR price and displays `"Pack size: <net_quantity>"` even for single-variant products.
- **`RelatedProducts` ([related-products/index.tsx](../../apps/storefront/src/modules/products/components/related-products/index.tsx))** — Renamed heading to `"Complete the routine"` and added `COMPLEMENTARY_CATEGORY_ORDER` sorting so complementary categories (e.g., Cleanser → Serum / Moisturizer / Sunscreen) appear first, falling back to existing collection/tag logic.

### 3) `Skin Type` Facets + Clickable `Key Actives` Discovery
- **Seed update (`apps/backend/src/scripts/seed-ruh-demo.ts`)** — Added `toSkinTypeTags()` deriving `skin type:*` tags from each SKU's `metadata.skin_type` and idempotently updating existing Ruh products. Re-ran against local dev DB: created **8** tags, updated all **6** existing Ruh SKUs, and synced search index (**10** total products; **6** published hits).
- **Facet label formatting (`apps/storefront/src/lib/util/label-facets.ts`)** — Title-cased hyphenated slug values inside `groupLabelFacets()` and added `buildSearchQueryHref(query)` for InstantSearch default query routing.
- **Clickable `KeyActives` strip ([key-actives/index.tsx](../../apps/storefront/src/modules/home/components/key-actives/index.tsx))** — Added compact 5-up `"Shop by key active"` strip (`Niacinamide`, `Salicylic Acid`, `Ceramides`, `SPF 50`, `Gentle Cleansers`) sourced from `BRAND_KEY_ACTIVES` in [brand.ts](../../apps/storefront/src/lib/util/brand.ts), linking to `/store?product[query]=...`. Kept `Marquee` `aria-hidden` duplicated track free of focusable elements for WCAG compliance.

### 4) Grid Symmetry, Header Navigation & Cart Routine Cross-Sell
- **`CategoryGrid` ([category-grid/index.tsx](../../apps/storefront/src/modules/home/components/category-grid/index.tsx))** — Switched desktop layout to `md:grid-cols-3 lg:grid-cols-5` so all 5 categories sit evenly on 1 row with zero orphan card.
- **`RoutineStrip` ([routine-strip/index.tsx](../../apps/storefront/src/modules/home/components/routine-strip/index.tsx))** — Upgraded to **4 balanced steps** (`01 Cleanse` → `02 Treat` → `03 Moisturize` → `04 Protect`) linking to `/categories/cleansers`, `/categories/serums`, `/categories/moisturizers`, and `/categories/sun-protection`, displaying matching category product thumbnails when present.
- **Desktop `Nav` ([nav/index.tsx](../../apps/storefront/src/modules/layout/templates/nav/index.tsx))** — Added lightweight `Categories` (`/#categories`) and `Concerns` (`/#concerns`) links alongside `Shop` (`/store`), `Search`, `Account`, and `Bag (N)`.
- **Cart routine cross-sell ([cart/page.tsx](../../apps/storefront/src/app/[countryCode]/(main)/cart/page.tsx), [cart/templates/index.tsx](../../apps/storefront/src/modules/cart/templates/index.tsx))** — Added a subtle 2-item `"Complete your routine"` cross-sell below the cart items, excluding products already in the bag.

---

## 2. Verification Results

### Local Backend Seed & `/store/search` Verification
- `npx medusa exec ./src/scripts/seed-ruh-demo.ts` → **Passed** (`Created 8 concern/skin-type tag(s)`, `Updated tags on 6 existing Ruh product(s)`, `Search index synced for 10 product(s)`).
- `POST http://localhost:9000/store/search` (`{"queries":[{"entity":"product"}]}`) → **6** published hits verified with `subtitle`, `net_quantity`, `default_variant_id`, `variant_count: 1`, and both `concern:*` and `skin type:*` labels populated:
  - `Everyday Lip Balm`: `10 g`, `concern:dryness`, `skin type:all-skin-types`, `skin type:dry-lips`
  - `Ceramide Barrier Moisturizer`: `50 ml`, `concern:dryness`, `skin type:sensitive`, `skin type:normal`, `skin type:dry`
  - `Lightweight Fluid Sunscreen SPF 50`: `50 ml`, `concern:sun-protection`, `skin type:all-skin-types`
  - `Salicylic Acid 2% Serum`: `30 ml`, `concern:blemishes`, `skin type:oily`, `skin type:combination`, `skin type:blemish-prone`
  - `Gentle Gel Cleanser`: `100 ml`, `concern:barrier-care`, `skin type:all-skin-types`, `skin type:sensitive`
  - `Niacinamide 5% Daily Serum`: `30 ml`, `concern:oil-control`, `skin type:oily`, `skin type:combination`, `skin type:normal`

### Storefront Automated Checks (Node `v22.24.0`, `apps/storefront/`)
| Check | Result |
| --- | --- |
| `npx next typegen` | **Passed** (`✓ Types generated successfully`) |
| `npx tsc --noEmit` | **Passed** (`0` errors) |
| `npm run lint` | **Passed** (`0` errors, `0` warnings) |
| `npm run test:unit` | **Passed** (`27/27` passed, `0` failed; added tests for `formatUnitPrice`, `getProductNetQuantity`, `buildSearchQueryHref`, `groupLabelFacets` slug title-casing) |
| `npm run build` | **Passed** (`16/16` static routes, compiled in 23.1s, TypeScript finished in 55s) |

Notes:
- Pre-existing Next.js 16 deprecation warning remains (`middleware` → `proxy`).
- Chrome DevTools MCP, screenshots, and Lighthouse were skipped per owner token-saving direction.
- `apps/storefront/next-env.d.ts` typegen drift is excluded from the commit.
