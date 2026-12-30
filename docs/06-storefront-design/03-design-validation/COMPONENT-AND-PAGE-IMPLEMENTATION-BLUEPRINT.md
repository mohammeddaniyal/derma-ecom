# Component & Page Implementation Blueprint (Gate C)

**Project:** Single-Brand D2C Skincare & Beauty E-Commerce Store (`brother-store` / `derma-ecom`)
**Branch:** `feature/phase-6-gate-c-validation`
**Date:** 2026-12-30
**Status:** Actionable Blueprint — **No code implemented yet.** Grounded strictly in verified files inside `apps/storefront/src/`.

> **Placeholder & Tax Rule:** Brand text uses neutral placeholder constants from a new client-safe `src/lib/util/brand.ts` until `D-11` assets arrive. Tax/MRP copy stays neutral until `D-08` is confirmed. Payment UI renders only active Medusa providers until `D-02` is approved.

---

## 1. Foundational Shared Primitives (`apps/storefront/src/`)

| Element | Action | Exact File(s) | Key Change & Data/A11y Contract |
| --- | --- | --- | --- |
| **Brand Placeholders** | **New (tiny)** | `src/lib/util/brand.ts` *(re-exported by `src/lib/util/site.ts`)* | Client-safe module (NO `import "server-only"`) exporting `BRAND_NAME` (neutral placeholder e.g. `"Store"`), `BRAND_TAGLINE`, `SUPPORT_EMAIL` (`null` until `D-11`). Eliminates 16 hardcoded starter strings across 11 server & client files. |
| **Design Tokens & Breakpoints** | **Modify** | `src/styles/globals.css`, `tailwind.config.js`, `src/app/layout.tsx` | Add `:root` CSS vars (`--ds-*` with `#1F4E4A` accent & warm neutrals), `next/font/google` (`Plus Jakarta Sans` + `Inter`), standard `sm/md/lg/xl/2xl` breakpoints (keeping `small`/`medium` aliases temporarily during migration!), audit/scope `globals.css:20–27` floating-label rules, add `motion-reduce` hygiene, retire `10px` body copy. |
| **UI Primitives & `buttonClassName()`** | **Modify** | `src/modules/common/components/ui/index.tsx` | Extract `buttonClassName({ variant, size })` helper so `<Link>`/`<a>` renders directly as a CTA (**fixes 8+ `<a><Button>` violations** without adding any library!). Add `accent` variant (`#1F4E4A`), `min-h-[44px]`/`48px` sizes, global `focus-visible:ring-2 focus-visible:ring-[#1F4E4A] focus-visible:ring-offset-2`, and `aria-busy` spinner state. Fix `ui/Input` `label` `htmlFor` binding using `useId()`. |
| **Form Input** | **Modify** | `src/modules/common/components/input/index.tsx` | Bind `id={id ?? useId()}` (or `id ?? name` fallback) to `<input>` & `<label htmlFor>`, bind `topLabel` `htmlFor`, bump mobile input `text-base` (`16px`, prevents iOS zoom) & `h-12` (`48px`), add `aria-label="Show password"` / `"Hide password"` + `min-h-[44px] min-w-[44px]` on eye toggle, remove transparent/hidden focus traps. |
| **Accessible Sort Radios** | **Modify** | `src/modules/common/components/filter-radio-group/index.tsx` | Replace `className="hidden peer"` with `sr-only peer` (or native visible `accent-[#1F4E4A]` radio), pass `name={title}` to all radios in group, wrap inside `<fieldset><legend>`, give labels `min-h-[44px]`, remove `-23px` negative margin hack. |
| **Full-Row Accordion** | **Modify** | `src/modules/products/components/product-tabs/accordion.tsx` | Wrap entire title + subtitle + morphing icon inside `<AccordionPrimitive.Trigger className="flex w-full min-h-[52px] items-center justify-between text-left ...">`. Accept `headingLevel?: "h2" | "h3"` (`default "h2"`) using `<AccordionPrimitive.Header asChild>`. |
| **1:1 Thumbnail & Skeleton** | **Modify** | `src/modules/products/components/thumbnail/index.tsx`, `src/modules/skeletons/components/skeleton-product-preview/index.tsx`, `src/modules/skeletons/templates/skeleton-product-grid/index.tsx` | Standardize **`aspect-square` (`1:1`)** across all variants (`isFeatured` included!), `bg-[#EFECE7]`, `rounded-lg`, **`quality={75}`** (kills Next 16 warnings), optional `priority` prop (`fetchPriority="high"` for first 2–4 visible cards!), descriptive `alt`, `object-contain` or configurable `fit` (`object-cover` default vs `object-contain` for tall packshots). Match skeleton grid cols (`grid-cols-2 md:grid-cols-3 xl:grid-cols-4`) + exact 3 text rows to lock CLS down. |
| **Reusable Filter Drawer** | **New (small)** | `src/modules/store/components/mobile-filter-drawer/index.tsx` | Uses already-installed `@headlessui/react` `Dialog` + `Transition` (matching `search/drawer.tsx` pattern!) to wrap existing `StoreRefinements` or `RefinementList` on `< 1024px`. Sticky bottom `"Show results"` / `"Clear all"` footer with `safe-area-inset-bottom`. |

---

## 2. Page-by-Page Blueprint

### Page 1 — Global Shell (Header, SideMenu, Search Drawer, CartDropdown, Footer)
1. **Component Hierarchy:** `RootLayout` (`<html>`, fonts, metadata) -> `(main)/layout.tsx`: `SkipLink` -> `<Nav />` (`<header>`) -> optional `AnnouncementBar` *(hidden unless `D-05` rule set)* -> `CartMismatchBanner` / `FreeShippingPriceNudge` -> `<main id="main-content">{children}</main>` -> `<Footer />`.
2. **Reuse As-Is:** `middleware.ts`, `listRegions`, `listCategories`, `listCollections`, `Search` modal debouncing + InstantSearch hook (`search/index.tsx`), `useToggleState`, `useSearchSettled`, `FreeShippingPriceNudge`.
3. **Modify:**
   - `src/app/layout.tsx`: remove `<main>`, load fonts via `next/font/google` (`--font-display`, `--font-body`).
   - `src/app/[countryCode]/(main)/layout.tsx`: wrap `{props.children}` inside `<main id="main-content">`.
   - `nav/index.tsx`: `h-14 lg:h-16`, `BRAND_NAME` placeholder, show `Account` icon/link from **`md:` (`768px`)**, `3–4` concise desktop links (`Shop`, `Categories`), `44×44px` icon hit boxes.
   - `side-menu/index.tsx`: opaque `#FFFFFF` light drawer (`#141413/45` scrim), `focus-visible` ring on `Menu` trigger (`ISS-010`), `44×44px` close button, include `Account`, replace hover-only `CountrySelect` with static `"Shipping across India · INR"` indicator (`D-01` / `ISS-015`).
   - `cart-dropdown/index.tsx`: **separate** `<LocalizedClientLink href="/cart">` from chevron/toggle `<PopoverButton>` (`ISS-008`), replace `<h3>` tags (lines `141`, `172`) with `<p>`/`<span>` (`VAL-01`), replace 2 nested `<Link><Button>` calls with `buttonClassName()`, use `1:1` thumbs. Keep auto-open on desktop `totalItems` increment (`VAL-07`).
   - `search/drawer.tsx` & `search/hit.tsx`: `44×44px` close button, `id="global-search-input"`, **`h-14 w-14` (`1:1`) thumb**, add **`HitPrice`** (`VAL-04`), `"View all results"` link -> `/in/search?q=...`.
   - `footer/index.tsx`: `#161615` dark ground, `py-12 md:py-16` (down from `py-40`!), 4-col desktop / 2-col tablet / 1-col mobile, `py-1.5` hit padding, `BRAND_NAME` + legal placeholder slot, **remove `MedusaCTA` & starter GitHub/Docs links** (`ISS-012`).
4. **New Components Required:** None beyond `SkipLink` inline in layout.
5. **Responsive:** Mobile `56px` (`Menu`, wordmark, `Search`, `Bag`); Tablet `768px` adds `Account` icon; Desktop `1024px+` shows clean horizontal links + `CartDropdown`.
6. **Data Dependencies:** Existing `listRegions`, `listCategories`, `listCollections`, `retrieveCart`, `POST /store/search`.
7. **A11y / Interaction:** `Escape` closes drawers/popovers returning focus; `Tab` hits `SkipLink` first; zero nested interactive controls; zero `<h3>` inside header.
8. **States:** Search empty / debounced loading / results / no-results / error (`retry` button); Cart empty vs populated; `CartMismatchBanner` preserved.
9. **Acceptance Criteria:** `main` contains neither `header` nor `footer`; `Menu` focus ring clearly visible; `SearchHit` shows `₹` price in `1:1` frame; `0` Lighthouse `link-name` failures.

---

### Page 2 — Homepage (`/` -> `/in`)
1. **Component Hierarchy:** `Home` (`page.tsx`, ISR `revalidate: 60`) -> JSON-LD -> `Hero` -> `FeaturedProducts` (collections **OR fallback latest `listProducts`**) -> `CategoryRow` (`listCategories`) -> *optional* `SkinTagRow` *(hidden until `D-04` tags exist)* -> `StandardsStrip` *(neutral placeholder structure for `D-11`)* -> `SupportStrip` (`/shipping`, `/returns`, `/contact`).
2. **Reuse As-Is:** `getRegion`, `listRegions`, `listCollections`, `listProducts`, `listCategories`, `buildRegionsReturnPolicies`, JSON-LD `Organization` + `WebSite` schema, `ProductPreview`.
3. **Modify:**
   - `src/app/[countryCode]/(main)/page.tsx`: replace starter title/description with `BRAND_NAME`; fix empty-homepage void by fetching `listProducts({ countryCode, queryParams: { limit: 8 } })` when `collections.length === 0`; fix canonical/`hreflang` alignment (`ISS-013`).
   - `src/modules/home/components/hero/index.tsx`: 2-col `#F7F7F5` editorial hero (`min-h-[420px] md:min-h-[480px] lg:min-h-[540px]`), neutral `[Headline]` / `[Subline]` placeholder text, `buttonClassName()` primary `<Link href="/store">` + secondary link (remove GitHub link & `<a><Button>`!). Photo slot ready for `D-11` with `priority` + `sizes`.
   - `src/modules/home/components/featured-products/index.tsx`: accept optional `fallbackProducts?: HttpTypes.StoreProduct[]` so 2–4 products always render cleanly below Hero even with `0` collections.
4. **New Components Required:** Lightweight `CategoryRow` server component (or inline section inside `home/components/category-grid/index.tsx`) rendering `1:1` `#EFECE7` tiles linking to `/categories/[handle]`.
5. **Responsive:** Hero stacks on `< 768px`, 2-col split `>= 768px`; Featured Products `2` / `3` (`md`) / `4` (`xl`) cols; Category row horizontal snap-scroll mobile / `4`-col desktop.
6. **Data Dependencies:** Existing `listCollections`, `listProducts`, `listCategories`, `getRegion`. Zero backend edits.
7. **A11y / Interaction:** Single `<h1>` in Hero; `<h2>` per section; descriptive `alt` on product/category imagery; zero fake promo timers or popups.
8. **States:** Works cleanly with `0` collections (`fallbackProducts`!), `0` categories (hides `CategoryRow`), `0` tags (hides `SkinTagRow`), missing hero photo (calm neutral frame).
9. **Acceptance Criteria:** Homepage shows products immediately below Hero even with `collections = []`; zero starter `"Ecommerce Starter Template"` / GitHub copy; `0` `<a><Button>` nesting.

---

### Page 3 — Catalog: `/in/store`, `/in/categories/[...category]`, `/in/collections/[handle]`, `/in/search`
1. **Component Hierarchy:**
   - `/store`: `StoreTemplate` (`InstantSearch`) -> Header (`<h1>`) + Mobile/Tablet Toolbar (`MobileFilterDrawer` trigger + `<select>` sort) -> Desktop `240px` sticky `StoreRefinements` + Right column (`StoreSearchBox`, `CurrentRefinements`, `StoreHits` + `SearchPagination`).
   - `/categories/*` & `/collections/*`: SSR `CategoryTemplate` / `CollectionTemplate` -> Breadcrumb + `<h1>` -> Mobile/Tablet Toolbar + Desktop `RefinementList` (`SortProducts` + `OptionsPicker`) + `<Suspense>` `PaginatedProducts`.
   - `/search`: SSR `SearchPage` -> `<h1>` + `SearchForm` + result count + `ProductPreview` grid.
2. **Reuse As-Is:** `InstantSearch` adapter + `searchClient`, `PriceRange` (`onValueCommit`, `min >= max` hide, thumb `aria-label`), `CurrentRefinements`, `OptionRefinements` (Radix group logic), `OptionsPicker` (`/store/product-options`), `PaginatedProducts`, `SearchPagination`, `Pagination`.
3. **Modify:**
   - `store/templates/index.tsx`: add responsive toolbar (`lg:hidden`) + sticky rail (`hidden lg:flex lg:w-[240px]`). Reserve grid space cleanly.
   - `store-refinements/refinement-group.tsx` & `on-sale-toggle.tsx`: add unique `useId()` `id` + `name` to `<input type="checkbox">` (**fixes Chrome `inputsMissingIdOrName`!**), `min-h-[44px]` label rows; optional prefix grouping (`Skin Type:` / `Concern:`) on `labels` attribute (`VAL-03`).
   - `store-refinements/option-refinements.tsx` & `refinement-list/options-picker/index.tsx`: `<Accordion.Header asChild><h2>...</h2></Accordion.Header>` (**fixes `ISS-011`!**), `min-h-[44px]` trigger.
   - `store-search-box/index.tsx`: add `id="store-search-input"` + `name="q"` (`VAL` / `ISS-012`), `44×44px` clear button.
   - `store-hits/index.tsx`: pass `alt={hit.title ?? ""}` to `Thumbnail`, **`priority={index < 4}`**, `aspect-square`, `grid-cols-2 md:grid-cols-3 xl:grid-cols-4`, lean card layout (`title` + `HitPrice` — **`VAL-02`!**), clear `"No matching products"` empty state with `"Clear all filters"` button, error state with retry guidance.
   - `store-hits/price.tsx`: `tabular-nums`, swap sale red to `#9E2626` (`6.79:1`).
   - `categories/[...category]/page.tsx`: absolute canonical `${origin}/${countryCode}/categories/${params.category.join("/")}` (`ISS-013`).
   - `collections/[handle]/page.tsx`: replace literal `"Medusa Store"` with `BRAND_NAME` (`ISS-018`).
4. **New Components Required:** `MobileFilterDrawer` (shared across `/store`, `/categories/*`, `/collections/*`).
5. **Responsive:** Mobile `2`-col grid + toolbar (`firstProductTop < 260px`!); Tablet `768px` **`3`-col grid** + toolbar; Desktop `1024px` `240px` rail + `3`-col (`lg`) / `4`-col (`xl`).
6. **Data Dependencies:** Existing `POST /store/search`, `/store/products`, `/store/product-options`. Zero backend edits.
7. **A11y / Interaction:** Every checkbox/search input has `id` + `name` + label; `Sort by` uses `sr-only` radios (desktop) / native `<select>` (mobile); `aria-live="polite"` count; zero `h1 -> h3` skips.
8. **States:** Matching `1:1` skeleton loader (with 3 text lines), empty/no-filter-matches recovery CTA, API error banner (`role="alert"`).
9. **Acceptance Criteria:** `0` `inputsMissingIdOrName` issues; `0` `heading-order` skips; first product visible above fold on `375×812` & `768×1024`; `0` `quality="50"` warnings.

---

### Page 4 — Product Detail Page (`/in/products/[handle]`)
1. **Component Hierarchy:** Breadcrumb -> **2-col desktop (`58%` left / `42%` right)** `[VariantImageGallery]` | `[ProductInfo + KeyActivesSlot* + SkinTagChips* + ProductActions (OptionSelect + ProductPrice + Stock + Qty + Add to Bag + Mobile feedback) + PolicySummary + ProductTabs (Accordion h2)]` -> Full-width `RelatedProducts` (`4`-col grid).
2. **Reuse As-Is:** `generateMetadata`, JSON-LD `ProductGroup`, `.md` alternate route, `VariantImageGallery` (`?v_id=`), `isVariantInStock`, progressive `<form action="/cart/add">` fallback, `useIntersection`, `MobileActions` bar, `RelatedProducts`, `RegionStorePolicies` helper.
3. **Modify:**
   - `products/templates/index.tsx`: replace 3-col `[300, 792, 300]` squeeze with clean 2-col `grid grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.9fr)] gap-8 lg:gap-14`; add `pb-28 lg:pb-0` mobile sticky-bar clearance.
   - `image-gallery/index.tsx`: accept `productTitle` prop (`alt="${productTitle} — image ${index + 1}"`), **`aspect-square` (`1:1`)**, **`priority={index === 0}`** (not `index <= 2`!), mobile horizontal snap-scroll carousel (`1 / N` pill) + desktop 1-large / 2-up grid, accurate `sizes="(max-width: 1023px) 100vw, (max-width: 1320px) 54vw, 720px"`.
   - `product-actions/index.tsx`: fix `setOptionValue` with **functional state updater** (`VAL-08`), add **`try/catch` inline `role="alert"` error** + **mobile `"Added to bag"` inline link confirmation** (`VAL-07`), add `44×44px` quantity stepper (`min(inventory, 10)`), button `h-12` (`48px`), clean `"Add to bag"` label. Hide `ProductOnboardingCta` nested `<a><Button>` (`buttonClassName()`).
   - `product-actions/option-select.tsx`: upgrade to accessible `role="radiogroup"` `<button type="button" role="radio" aria-checked>` (`min-h-[44px]`, `#1F4E4A` selected state, optional `unitPrice` slot when `variant.metadata.net_quantity` exists); avoid `1×1 sr-only` radio interception (`ISS-014`).
   - `product-price/index.tsx`: `tabular-nums`, optional `D-08` tax note slot (hidden until confirmed!), sale color `#9E2626`.
   - `product-tabs/index.tsx`: replace hardcoded apparel labels with **conditional metadata-driven skincare accordions** (`Key Ingredients & Actives`, `Full Ingredients (INCI)`, `How to Use`, `Warnings & Precautions`, `Product Details` — only rendered when populated in `product.metadata`, falling back cleanly to populated core fields like `description`/`origin_country`/`weight` on starter items!) + `Shipping & Returns` backed by `RegionStorePolicies` (never hardcoded `"Simple exchanges"`!).
4. **New Components Required:** None (or tiny `QuantityStepper` reused by Cart if preferred).
5. **Responsive:** Mobile snap-scroll `1:1` gallery -> Buy Box -> Accordions -> `109px` `MobileActions` bar (safe-area padded); Tablet `max-w-[680px]` single col or 50/50; Desktop 2-col sticky buy box (`top-24`).
6. **Data Dependencies:** Existing `listProducts` (already requests `+metadata,+tags,*variants.images,*variants.options,*variants.calculated_price,+variants.inventory_quantity`!), `RegionStorePolicies`. Zero backend edits.
7. **A11y / Interaction:** Full-row accordion buttons (`>= 52px`, `aria-expanded`, `<h2>`); rapid dual-option selection produces valid `?v_id=`; `Add to bag` works with JS disabled (`/cart/add`).
8. **States:** Variant unavailable / OOS disabled button; Add-to-bag loading / success (desktop `CartDropdown`, mobile inline) / error (`role="alert"`); empty metadata panels hidden cleanly.
9. **Acceptance Criteria:** Zero unnamed `32×32` buttons; zero `h1 -> h3` skips; only 1 eager hero gallery image; dual-option clicks resolve cleanly without race.

---

### Page 5 — Cart (`/in/cart`)
1. **Component Hierarchy:** `<h1>Your bag</h1>` -> Desktop `2`-col (`1fr` items / `380px` sticky summary) | Mobile single col -> `SignInPrompt` (guest) -> `ItemsTemplate` (`Item` rows) -> `FreeShippingPriceNudge` (`inline`, reused!) -> `DiscountCode` -> `CartTotals` -> `<Link className={buttonClassName()}>Proceed to checkout</Link>`.
2. **Reuse As-Is:** `retrieveCart`, `updateLineItem`, `deleteLineItem`, `applyPromotions`, `FreeShippingPriceNudge`, `getCheckoutStep`.
3. **Modify:** `cart/templates/index.tsx` (`gap-12 lg:gap-16`, `bg-surface` summary card); `cart/templates/summary.tsx` & `sign-in-prompt/index.tsx` (replace `<Link><Button>` with `buttonClassName()`, `h-12`); `cart/components/item/index.tsx` (`88×88` `1:1` thumb, `aria-label="Remove [title]"`, row-level busy lock + inline error on failure); `common/components/cart-totals/index.tsx` (`tabular-nums`, neutralize hardcoded `"Subtotal (excl. shipping and taxes)"` & `"Taxes ₹0.00"` until `D-08` decided — **`VAL-12`**!).
4. **New Components Required:** None.
5. **Responsive:** Mobile single col (`80×80` thumbs, full-width `h-12` CTA); Desktop `1fr / 380px` sticky card.
6. **Data Dependencies:** Existing cart Server Actions. Zero backend edits.
7. **States:** Empty cart state (`EmptyCartMessage`), row update busy/error, invalid discount code inline error.
8. **Acceptance Criteria:** `0` nested `<a><Button>`; `tabular-nums` alignment; accurate neutral tax line until `D-08`.

---

### Page 6 — Checkout (`/in/checkout`)
1. **Component Hierarchy:** `(checkout)/layout.tsx` (minimal distraction-free bar) -> Desktop `1fr / 380px` sticky `CheckoutSummary` | Mobile collapsible `OrderSummary` bar at top -> `CheckoutForm` (`Addresses` -> `Shipping` -> `Payment` -> `Review`).
2. **Reuse As-Is:** `resolveCheckoutStep`, `PaymentWrapper`, `Payment`, `PaymentContainer`, `PaymentButton`, `Shipping`, `DiscountCode`, `AddressSelect`.
3. **Modify:**
   - **`app/[countryCode]/(checkout)/checkout/page.tsx` (`ISS-007` LOCKED):** Read `params: Promise<{ countryCode: string }>`, replace `return notFound()` with **`redirect("/" + countryCode + "/cart")`**!
   - `(checkout)/layout.tsx`: replace `"Medusa Store"` with `BRAND_NAME`; remove `MedusaCTA`.
   - `shipping-address/index.tsx` + `src/lib/data/cart.ts:300`: add **`address_2`** input & parse it in `readFormAddress` (`VAL-05`), switch `grid-cols-2` -> `grid-cols-1 sm:grid-cols-2`, submit `country_code="in"` via hidden input (`VAL-06` — **never `disabled` `<select>`!**), add `+91` phone hint & `6-digit PIN code` helper.
   - `review/index.tsx`: replace `"Medusa Store"` & non-existent `"Terms of Sale"` text with linked `/terms`, `/returns`, `/privacy` (`VAL-12`).
   - `checkout-summary/index.tsx`: add mobile `<details>` or Headless UI collapsible disclosure (`"Order summary · ₹X,XXX.00"`) above the form on `< 1024px`.
   - `shipping/index.tsx` & `payment/index.tsx`: apply design tokens (`#1F4E4A` selected border), keep `isLoadingPrices` clean, **zero fake PSP UI** (`D-02` deferred).
4. **New Components Required:** None.
5. **Responsive:** Mobile puts collapsible summary at top + Address form immediately above fold; Desktop sticky right summary (`380px`).
6. **Data Dependencies:** Existing cart, fulfillment, payment APIs.
7. **Acceptance Criteria:** Missing cart redirects cleanly to `/in/cart` (no `404`!); `setAddresses` preserves `address_2` and redirects to `/in/checkout?step=delivery` (never `/null/`); valid-cart checkout walkthrough passes end-to-end with `pp_system_default`.

---

### Page 7 — Account, Orders & Supporting Policy Pages
1. **Component Hierarchy:**
   - `@login`: centered card (`max-w-[440px]`) -> `Login` / `Register` (fixed `<Input>`, guest checkout note, reserved `"Forgot password?"` slot gated on `D-06`+`D-09`).
   - `@dashboard`: `AccountLayout` (`220px` left rail desktop / horizontal tabs `< 1024px`) -> `Overview`, `Profile`, `Addresses`, `Orders`, `OrderDetails`.
   - Order Confirmed (`/order/[id]/confirmed`) & Policy pages (`/shipping`, `/returns`, `/terms`, `/privacy`, `/contact`).
2. **Reuse As-Is:** `login`/`signup`/`signout` actions, `AccountNav`, `AddressBook`, `OrderOverview`, `OrderDetails`, `ShippingDetails`, `PaymentDetails`, `RegionStorePolicies`, `VerifyAccount`.
3. **Modify:**
   - `register/index.tsx`, `account/@login/page.tsx`, `account/@dashboard/profile/page.tsx`: replace `"Medusa Store"` with `BRAND_NAME` (`brand.ts`). Keep `ProfilePassword` commented out (`VAL-10`).
   - `account-layout.tsx`, `account-nav/index.tsx`, `overview/index.tsx`: normalize `<h3>` -> `<h2>` (`VAL-01`).
   - `verify-account/index.tsx`, `order-card/index.tsx`, `order-overview/index.tsx`: replace `<Link><Button>` with `buttonClassName()` (`VAL-09`).
   - `order/components/payment-details/index.tsx`: guard `new Date(payment.created_at)` validity (`ISS-019` — never render `"Invalid Date"`!).
   - Policy templates (`/shipping`, `/returns`, `/terms`, `/privacy`, `/contact`): apply `max-w-[720px]` editorial spacing + tokens; retain `<PlaceholderNotice />` and `"policy not published"` fallback until `D-08` / `D-11` supply approved legal text.
4. **Data Dependencies:** Existing customer & order endpoints. Zero backend edits.
5. **Acceptance Criteria:** Zero orphaned inputs on Login/Register/Address forms; password toggle labeled; `OrderDetails`/`PaymentDetails` never print `"Invalid Date"`; zero `<h3>` heading skips.
