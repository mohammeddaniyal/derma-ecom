# Phase 6 — Batch 2 Execution Report (WP-04 + WP-05)

## 1. Baseline & Git

- **Starting commit:** `ebc5482819ff6dd612c333745fe8f0de22c60f15` (`feature/phase-6-batch-1-foundation`)
- **Branch:** `feature/phase-6-batch-2-home-catalog`
- **Scope:** WP-04 (Homepage) and WP-05 (Product Catalogue & Discovery) only. No PDP (`WP-06`), cart, checkout, account, backend, or DB migration changes.

## 2. Template & Component Reuse Assessment

- **Decision:** Reuse and upgrade existing Medusa starter components and already-installed libraries (`@headlessui/react`, `@radix-ui/react-accordion`, `@radix-ui/react-slider`, `@medusajs/icons`, `react-instantsearch`). No new templates or dependencies were introduced.
- **Rationale:** Introducing a third-party storefront template would duplicate routing, region/INR middleware, and InstantSearch integration already working cleanly in the repository. Extending the Batch 1 tokens (`globals.css`, `tailwind.config.js`), `buttonClassName()`, `FilterRadioGroup`, `Thumbnail`, and `brand.ts` achieved the Quiet Clinical Everyday design with minimal risk.

## 3. WP-04 — Homepage Implementation

- Replaced starter hero (`Ecommerce Starter Template`, GitHub link, nested `<a><button>`) with a 2-column **Quiet Clinical Everyday** editorial hero using neutral placeholder copy, `BRAND_COUNTRY_LABEL`, `BRAND_TAGLINE`, slate-teal accent CTA (`Shop all products` → `/store`), conditional `Browse categories` anchor, and a symmetrical `aspect-square` neutral placeholder frame ready for D-11 photography.
- Added `CategoryGrid` server component (`Shop by category`) using `listCategories({ fields: "id, name, handle, parent_category_id, *products" })` with horizontal snap-scroll on mobile and 4-column desktop grid, displaying real category product thumbnails with `mix-blend-multiply` over `#EFECE7`.
- Updated `FeaturedProducts` to accept `fallbackProducts` when `collections.length === 0` so the homepage never renders blank below the hero, and upgraded `ProductRail` to semantic `<h2>` headings and `grid-cols-2 md:grid-cols-3 xl:grid-cols-4`.
- Updated `ProductPreview` and `PreviewPrice` to `1:1` square thumbnails with optional `priority`, stacked title/price layout for narrow mobile cards, `tabular-nums`, and `#9E2626` semantic sale color (`text-status-error-fg`).
- Replaced starter homepage metadata (`Medusa Next.js Starter Template`) with `STORE_NAME`, neutral description, and aligned canonical/`hreflang="x-default"` URLs.
- Added neutral **About** section and 3-column **Shopping information** strip linking strictly to existing routes (`/shipping`, `/returns`, `/contact`). Zero invented brand name, claims, testimonials, certifications, or discounts.

## 4. WP-05 — Product Catalogue & Discovery

- Added `MobileFilterDrawer` using a portaled Headless UI `Dialog` bottom sheet (`unmount={false}`) with sticky footer (`Clear all` + `Show N results`), `44×44px` close button, `Escape`/backdrop close, and safe-area inset padding. Keeping `unmount={false}` ensures active InstantSearch refinements remain mounted and preserved across drawer open/close cycles.
- Updated `StoreTemplate` (`/in/store`) to use `useSyncExternalStore` over `matchMedia("(min-width: 1024px)")` so only a **single** active `<StoreRefinements>` tree mounts at any viewport width (resolving `RSK-01`).
- Added `src/lib/util/label-facets.ts` (`groupLabelFacets`) to group `labels[]` tags by optional `Group:Value` prefixes (`Skin Type:*`, `Concern:*`, etc.) once real D-04 product tags exist. Returns `[]` when no tags exist so zero empty or misleading filter groups render.
- Fixed accessibility issues:
  - `<Accordion.Header asChild><h2>` in `OptionRefinements` and `OptionsPicker` (eliminated `h1 → h3` skips).
  - Unique `useId()` `id` and `name` attributes on all category checkboxes, `OnSaleToggle`, `StoreSearchBox` (`id="store-search-input"`, `name="q"`), and mobile sort `<select>`.
  - `44×44px` minimum touch targets and `aria-current="page"` on both InstantSearch and SSR pagination components.
  - `alt={hit.title ?? ""}` and `priority={index < 4}` on `StoreHits` cards.
  - Empty-state recovery in `StoreHits` via `useClearRefinements({ excludedAttributes: [] })` (`Clear search & filters`).
  - Replaced ASCII `->` with `→` in sort option labels.
- Upgraded `CategoryTemplate`, `CollectionTemplate`, `PaginatedProducts`, `SearchPage`, and `SearchForm` with consistent spacing, `<nav aria-label="Breadcrumb">`, `1:1` grids, `48px` search input, and empty states.
- Fixed category metadata canonical URL to absolute `${origin}/${countryCode}/categories/...` and replaced hardcoded `"Medusa Store"` in collection metadata with `STORE_NAME`.

## 5. Verification Results

- `npx next typegen`: Passed.
- `npx tsc --noEmit`: Passed (0 errors).
- `npm run lint`: Passed (0 errors, 0 warnings).
- `npm run test:unit`: **13/13 passed** (including 2 new `groupLabelFacets` tests).
- `npm run build`: Passed (only pre-existing Next.js 16 `middleware` deprecation warning).

## 6. Live Production Browser QA (`next start -p 8000`)

| Viewport | Route | Overflow | Console Errors | Result |
| --- | --- | --- | --- | --- |
| `1440×900` | `/in` | `false` (`1440/1440`) | `0` | H1→H2→H3 hierarchy clean, 4 featured products + 4 category cards with real images (`8/8` loaded), `₹1,000.00` INR, `canonical`/`x-default` consistent, zero starter leaks |
| `1440×900` | `/in/store` | `false` (`1440/1440`) | `0` | `H1 → H2 (Color/Size)`, `0/11` missing input ID/name, `Shirts` filter → `1 product` + chip, `Clear all` → `4`, `Title: Z → A` sort verified, `"Sweat"` search → `2 products`, zero-match `"zzzznonexistent"` → `"Clear search & filters"` restored `4 products` |
| `1440×900` | `/in/categories/shirts` | `false` | `0` | Absolute canonical `http://localhost:8000/in/categories/shirts`, breadcrumb clean, `1 product` (`₹1,000.00`) |
| `1440×900` | `/in/search?q=shirt` | `false` | `0` | `2 products` (`₹1,000.00`), valid `/in/products/t-shirt` link |
| `768×1024` | `/in/store` | `false` (`768/768`) | `0` | Mobile filter bar + sort select shown, desktop rail hidden, 3-column grid (`226px`), `0` missing ID/name |
| `390×844` | `/in` | `false` (`390/390`) | `0` | `8/8` images loaded, 2-col featured grid, horizontal category snap-scroll |
| `390×844` | `/in/store` | `false` (`390/390`) | `0` | Drawer opens, `Pants` selected (`Show 1 result`), closing drawer preserves **`Filters 1`**, `1 product` (`Medusa Sweatpants`), and URL query param |

## 7. Screenshots

- [home-desktop-1440.png](./home-desktop-1440.png)
- [home-mobile-390.png](./home-mobile-390.png)
- [store-desktop-1440.png](./store-desktop-1440.png)
- [store-tablet-768.png](./store-tablet-768.png)
- [store-mobile-drawer-390.png](./store-mobile-drawer-390.png)
- [store-mobile-filtered-390.png](./store-mobile-filtered-390.png)

## 8. Known Limitations & Pending Decisions

- Local dev DB still holds the 4 starter apparel products (`₹1,000.00` each), 0 collections, and 0 tags (`D-04` pending). Skin-type and concern facet UI activates automatically once real prefixed product tags are indexed.
- Brand name, tagline, hero photography, and copy remain neutral placeholders pending `D-11`.
- Product studio thumbnails have pure-white JPEG backgrounds; `mix-blend-multiply` integrates them cleanly into `#EFECE7`, and final skincare photography should use transparent or tone-matched studio backdrops.
- Pre-existing Next.js 16 `middleware` → `proxy` deprecation warning remains intentionally deferred.
